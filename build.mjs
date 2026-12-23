/**
 * build.mjs – Zero-dependency build script for Riddhi Siddhi Packers & Movers
 * Node 18+. Uses only fs, path and URL (all built-in).
 *
 * What it does:
 *  1. Reads site.json, services.json and locations.json
 *  2. For each page in src/pages/** (and generated service/location pages):
 *     - Parses page-meta JSON from the HTML comment at the top
 *     - Replaces {{> partial-name}} with the partial's HTML
 *     - Replaces {{site.key}}, {{page.key}} tokens
 *     - Strips TODO:* fields from JSON-LD and fails if XXXXX remains in schema
 *     - Writes to dist/ at the correct folder path
 *  3. Generates dist/sitemap.xml (excludes noindex pages)
 *  4. Copies src/assets/ → dist/assets/ and public/ → dist/
 */

import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, copyFileSync, existsSync } from 'fs';
import { join, dirname, relative, extname } from 'path';
import { fileURLToPath } from 'url';
import { createHash } from 'crypto';

const __dir = dirname(fileURLToPath(import.meta.url));
const src   = join(__dir, 'src');
const dist  = join(__dir, 'dist');
const pub   = join(__dir, 'public');

// ─── Helpers ────────────────────────────────────────────────────────────────

function read(p) { return readFileSync(p, 'utf8'); }

function write(p, content) {
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, content, 'utf8');
}

function copyDir(from, to) {
  if (!existsSync(from)) return;
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from)) {
    const s = join(from, entry), d = join(to, entry);
    if (statSync(s).isDirectory()) copyDir(s, d);
    else copyFileSync(s, d);
  }
}

/** Walk a directory and return all file paths */
function walk(dir, files = []) {
  if (!existsSync(dir)) return files;
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) walk(p, files);
    else files.push(p);
  }
  return files;
}

/** Escape text for use inside a URL query string token */
function urlEncode(s) { return encodeURIComponent(s); }

/** Apply a pipe filter: {{token|filter}} */
function applyFilter(value, filter) {
  if (!filter) return value;
  if (filter === 'lowercase') return String(value).toLowerCase();
  if (filter === 'url') return urlEncode(String(value));
  return value;
}

/** Replace {{key}} and {{key|filter}} tokens in text given a data object */
function replaceTokens(text, data) {
  return text.replace(/\{\{([^}|]+?)(?:\|([^}]+))?\}\}/g, (match, key, filter) => {
    // Navigate dot-notation keys: site.phone → data.site.phone
    const parts = key.trim().split('.');
    let val = data;
    for (const p of parts) {
      if (val == null) return match;
      val = val[p];
    }
    if (val == null || val === undefined) return match;
    return applyFilter(String(val), filter ? filter.trim() : null);
  });
}

/** Parse page-meta from HTML comment at top of file */
function parsePageMeta(html) {
  const m = html.match(/<!--\s*page-meta\s*([\s\S]*?)\s*-->/);
  if (!m) return {};
  try { return JSON.parse(m[1]); }
  catch (e) { throw new Error(`Invalid page-meta JSON: ${e.message}`); }
}

/** Render breadcrumb HTML from an array of {name, url} objects */
function renderBreadcrumbs(crumbs) {
  if (!crumbs || !crumbs.length) return '';
  const items = crumbs.map((c, i) => {
    const isLast = i === crumbs.length - 1;
    const pos = i + 1;
    if (isLast) {
      return `<li class="bc-item bc-current" itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem">
        <span itemprop="name">${c.name}</span>
        <meta itemprop="position" content="${pos}">
      </li>`;
    }
    return `<li class="bc-item" itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem">
      <a href="${c.url}" itemprop="item"><span itemprop="name">${c.name}</span></a>
      <meta itemprop="position" content="${pos}">
      <span class="bc-sep" aria-hidden="true">›</span>
    </li>`;
  });
  return items.join('\n');
}

// ─── Load data ───────────────────────────────────────────────────────────────

const site      = JSON.parse(read(join(src, 'data', 'site.json')));
const services  = JSON.parse(read(join(src, 'data', 'services.json')));
const locations = JSON.parse(read(join(src, 'data', 'locations.json')));

// ─── Load partials ───────────────────────────────────────────────────────────

const partialDir = join(src, 'partials');
const partials = {};
for (const f of readdirSync(partialDir)) {
  if (f.endsWith('.html')) {
    const name = f.replace('.html', '');
    partials[name] = read(join(partialDir, f));
  }
}

// ─── SVG sprite ──────────────────────────────────────────────────────────────

const spritePath = join(src, 'assets', 'icons', 'sprite.svg');
const svgSprite = existsSync(spritePath) ? read(spritePath) : '';

// ─── JSON-LD builders ────────────────────────────────────────────────────────

const BASE = site.canonical;

/** Strip fields whose value starts with 'TODO' or equals 'TODO' or contains 'XXXXX' */
const isPlaceholder = v => typeof v === 'string' && (v.startsWith('TODO') || v.includes('XXXXX'));

function cleanJsonLd(obj) {
  if (Array.isArray(obj)) {
    const arr = obj.filter(v => !isPlaceholder(v)).map(cleanJsonLd).filter(v => v !== null && v !== undefined);
    return arr.length ? arr : null;
  }
  if (obj && typeof obj === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(obj)) {
      if (isPlaceholder(v)) continue;
      const cleaned = cleanJsonLd(v);
      if (cleaned !== null && cleaned !== undefined) out[k] = cleaned;
    }
    const keys = Object.keys(out);
    // A typed node with no remaining properties (e.g. GeoCoordinates with TODO lat/lng) is invalid schema
    if (!keys.length || (keys.length === 1 && keys[0] === '@type')) return null;
    // Opening hours are meaningless without both times
    if (out['@type'] === 'OpeningHoursSpecification' && !(out.opens && out.closes)) return null;
    return out;
  }
  return obj;
}

/** Business entity (used on Home and Contact pages in full; @id reference elsewhere) */
function buildBusinessEntity(full = false) {
  const base = {
    '@type': 'MovingCompany',
    '@id': `${BASE}/#business`,
    'name': site.name,
    'slogan': site.slogan,
    'url': `${BASE}/`,
    'logo': {
      '@type': 'ImageObject',
      '@id': `${BASE}/#logo`,
      'url': `${BASE}${site.logo_schema}`,
      'width': 512,
      'height': 512
    },
    'description': 'Packers and movers in Aslali, Ahmedabad offering household shifting, office relocation, car and bike transport, packing, loading and storage across Gujarat.',
    'address': {
      '@type': 'PostalAddress',
      'streetAddress': site.address_street,
      'addressLocality': site.address_city,
      'addressRegion': site.address_region,
      'postalCode': site.address_postal,
      'addressCountry': site.address_country
    }
  };

  if (full) {
    Object.assign(base, {
      'telephone': site.phone,
      'email': site.email,
      'geo': {
        '@type': 'GeoCoordinates',
        'latitude': site.geo_lat,
        'longitude': site.geo_lng
      },
      'hasMap': site.google_maps_url,
      'openingHoursSpecification': [{
        '@type': 'OpeningHoursSpecification',
        'dayOfWeek': site.hours_days,
        'opens': site.hours_open,
        'closes': site.hours_close
      }],
      'areaServed': [
        { '@type': 'City', 'name': 'Ahmedabad' },
        { '@type': 'Place', 'name': 'Aslali, Ahmedabad' },
        { '@type': 'City', 'name': 'Sanand' },
        { '@type': 'City', 'name': 'Gandhinagar' },
        { '@type': 'City', 'name': 'Vadodara' },
        { '@type': 'City', 'name': 'Surat' },
        { '@type': 'State', 'name': 'Gujarat' }
      ],
      'knowsAbout': ['Household shifting', 'Office relocation', 'Car transportation', 'Bike transportation', 'Packing and unpacking', 'Warehousing and storage'],
      'hasOfferCatalog': {
        '@type': 'OfferCatalog',
        'name': 'Packing and Moving Services',
        'itemListElement': services.map(s => ({
          '@type': 'Offer',
          'itemOffered': { '@id': `${BASE}/services/${s.slug}/#service` }
        }))
      },
      'sameAs': [site.google_business_url, site.facebook_url, site.instagram_url].filter(Boolean)
    });
  }

  return base;
}

function buildWebSite() {
  return {
    '@type': 'WebSite',
    '@id': `${BASE}/#website`,
    'url': `${BASE}/`,
    'name': site.name,
    'inLanguage': 'en-IN',
    'publisher': { '@id': `${BASE}/#business` }
  };
}

function buildWebPage(pageMeta, type = 'WebPage') {
  const url = `${BASE}${pageMeta.path}`;
  return {
    '@type': type,
    '@id': `${url}#webpage`,
    'url': url,
    'name': pageMeta.title,
    'isPartOf': { '@id': `${BASE}/#website` },
    'inLanguage': 'en-IN'
  };
}

function buildBreadcrumbList(pageMeta) {
  if (!pageMeta.breadcrumbs) return null;
  return {
    '@type': 'BreadcrumbList',
    '@id': `${BASE}${pageMeta.path}#breadcrumb`,
    'itemListElement': pageMeta.breadcrumbs.map((c, i) => ({
      '@type': 'ListItem',
      'position': i + 1,
      'name': c.name,
      ...(c.url ? { 'item': `${BASE}${c.url}` } : {})
    }))
  };
}

function buildFaqPage(faqs, pageUrl) {
  if (!faqs || !faqs.length) return null;
  const validFaqs = faqs.filter(f => f.q && !f.q.startsWith('TODO') && f.a && !f.a.startsWith('TODO'));
  if (!validFaqs.length) return null;
  return {
    '@type': 'FAQPage',
    '@id': `${BASE}${pageUrl}#faq`,
    'mainEntity': validFaqs.map(f => ({
      '@type': 'Question',
      'name': f.q,
      'acceptedAnswer': { '@type': 'Answer', 'text': f.a }
    }))
  };
}

/** Build the JSON-LD @graph for a given page and return a <script> tag string */
function buildJsonLd(pageMeta, extraEntities = []) {
  const graph = [];

  switch (pageMeta.schema_type) {
    case 'home':
      graph.push(buildBusinessEntity(true), buildWebSite(), buildWebPage(pageMeta));
      break;
    case 'contact':
      graph.push(buildBusinessEntity(true), buildWebPage(pageMeta, 'ContactPage'));
      break;
    case 'about':
      graph.push({ '@id': `${BASE}/#business` }, buildWebPage(pageMeta, 'AboutPage'));
      break;
    case 'service': {
      const svc = extraEntities[0];
      if (svc) {
        graph.push({
          '@type': 'Service',
          '@id': `${BASE}/services/${svc.slug}/#service`,
          'name': svc.name,
          'serviceType': svc.schema_type,
          'description': svc.schema_desc,
          'provider': { '@id': `${BASE}/#business` },
          'areaServed': [
            { '@type': 'City', 'name': 'Ahmedabad' },
            { '@type': 'State', 'name': 'Gujarat' }
          ],
          'url': `${BASE}/services/${svc.slug}/`
        });
        const wp = buildWebPage(pageMeta);
        wp.about = { '@id': `${BASE}/services/${svc.slug}/#service` };
        graph.push(wp);
        const faq = buildFaqPage(svc.faqs, pageMeta.path);
        if (faq) graph.push(faq);
      }
      break;
    }
    case 'location': {
      const loc = extraEntities[0];
      if (loc) {
        const url = `${BASE}/locations/${loc.slug}/`;
        const place = loc.type === 'city'
          ? { '@type': 'City', 'name': loc.name, 'containedInPlace': { '@type': 'State', 'name': 'Gujarat' } }
          : { '@type': 'Place', 'name': `${loc.name}, Ahmedabad`, 'containedInPlace': { '@type': 'City', 'name': 'Ahmedabad' } };
        graph.push({
          '@type': 'Service',
          '@id': `${url}#service`,
          'name': `Packers and Movers in ${place.name}`,
          'serviceType': 'Packers and movers',
          'description': loc.intro,
          'provider': { '@id': `${BASE}/#business` },
          'areaServed': place,
          'url': url
        });
        const wp = buildWebPage(pageMeta);
        wp.about = { '@id': `${url}#service` };
        graph.push(wp);
        const faq = buildFaqPage(loc.faqs, pageMeta.path);
        if (faq) graph.push(faq);
      }
      break;
    }
    case 'services-index': {
      const wp = buildWebPage(pageMeta, 'CollectionPage');
      wp.hasPart = services.map(s => ({ '@id': `${BASE}/services/${s.slug}/#service` }));
      graph.push(wp);
      break;
    }
    case 'locations-index': {
      const wp = buildWebPage(pageMeta, 'CollectionPage');
      wp.hasPart = locations.map(l => ({ '@id': `${BASE}/locations/${l.slug}/#webpage` }));
      graph.push(wp);
      break;
    }
    case 'webpage':
      graph.push(buildWebPage(pageMeta));
      break;
    case 'gallery':
      graph.push(buildWebPage(pageMeta, 'ImageGallery'));
      break;
    case 'none':
    default:
      return '';
  }

  const bc = buildBreadcrumbList(pageMeta);
  if (bc) graph.push(bc);

  // Clean TODO fields before serialising
  const cleaned = graph.map(e => cleanJsonLd(e)).filter(Boolean);

  return `<script type="application/ld+json">\n${JSON.stringify({ '@context': 'https://schema.org', '@graph': cleaned }, null, 2)}\n</script>`;
}

// ─── Page processing ─────────────────────────────────────────────────────────

const sitemapEntries = [];

function processPage(htmlIn, pageMeta, extraEntities = []) {
  // 1. Build JSON-LD
  pageMeta.jsonld = buildJsonLd(pageMeta, extraEntities);

  // 2. Inject noindex if needed
  if (pageMeta.noindex) {
    pageMeta.extra_head = '<meta name="robots" content="noindex,nofollow">';
  }

  // 3. Render breadcrumbs HTML
  pageMeta.breadcrumbs_html = renderBreadcrumbs(pageMeta.breadcrumbs);

  // 4. Build combined data for token replacement
  const data = {
    site,
    page: {
      ...pageMeta,
      breadcrumbs: pageMeta.breadcrumbs_html
    }
  };
  if (extraEntities[0]) {
    if (pageMeta.schema_type === 'service')    data.service  = extraEntities[0];
    if (pageMeta.schema_type === 'location')   data.location = extraEntities[0];
  }

  // 5. Inject partials (handle nested partial injection)
  let html = htmlIn;
  // Remove page-meta comment
  html = html.replace(/<!--\s*page-meta[\s\S]*?-->/, '');

  // Fix: head partial content goes inside <head>, not replacing the tag
  // Replace {{> partial}} tokens
  let iterations = 0;
  while (html.includes('{{>') && iterations < 10) {
    html = html.replace(/\{\{>\s*([\w-]+)\s*\}\}/g, (match, name) => {
      return partials[name] || `<!-- partial '${name}' not found -->`;
    });
    iterations++;
  }

  // 6. Inject SVG sprite right after opening <body> tag
  if (svgSprite) {
    html = html.replace(/<body([^>]*)>/, (m) => m + '\n' + svgSprite);
  }

  // 7. Replace tokens
  html = replaceTokens(html, data);

  // 8. Remove leftover {{...}} tokens (unreplaced = missing data)
  html = html.replace(/\{\{[^}]+\}\}/g, '');

  return html;
}

function distPath(pagePath) {
  // pagePath like "/" → dist/index.html, "/about-us/" → dist/about-us/index.html
  if (pagePath === '/') return join(dist, 'index.html');
  return join(dist, pagePath.replace(/^\//, '').replace(/\/$/, ''), 'index.html');
}

function processAndWrite(htmlIn, pageMeta, extraEntities = []) {
  // Check for XXXXX in schema output (build fails)
  const jsonld = buildJsonLd(pageMeta, extraEntities);
  if (jsonld.includes('XXXXX')) {
    throw new Error(`XXXXX found in JSON-LD for page ${pageMeta.path} – do not output placeholder values in schema`);
  }

  const html = processPage(htmlIn, pageMeta, extraEntities);
  const outPath = distPath(pageMeta.path);
  write(outPath, html);

  if (!pageMeta.noindex) {
    sitemapEntries.push({ path: pageMeta.path, lastmod: new Date().toISOString().split('T')[0] });
  }

  console.log(`  ✓ ${pageMeta.path}`);
}

// ─── Computed HTML helpers for service / location templates ──────────────────

/** Build HTML for a service's includes list (why-item entries) */
function buildIncludesHtml(includes) {
  if (!includes || !includes.length) return '';
  return includes.map(item => `<div class="why-item">
  <div class="why-icon"><svg class="ico" aria-hidden="true"><use href="#i-check"/></svg></div>
  <div><p style="margin:0;font-weight:500;color:var(--navy)">${item}</p></div>
</div>`).join('\n');
}

/** Build HTML for FAQ items (details/summary pattern) */
function buildFaqsHtml(faqs) {
  if (!faqs || !faqs.length) return '';
  return faqs.map(faq => `<details class="faq-item" itemscope itemprop="mainEntity" itemtype="https://schema.org/Question">
  <summary itemprop="name">
    ${faq.q}
    <span class="faq-toggle"><svg class="ico" aria-hidden="true"><use href="#i-plus"/></svg></span>
  </summary>
  <div class="faq-answer" itemscope itemprop="acceptedAnswer" itemtype="https://schema.org/Answer">
    <p itemprop="text">${faq.a}</p>
  </div>
</details>`).join('\n');
}

/** Augment a service object with computed HTML fields */
function withServiceHtml(svc) {
  return {
    ...svc,
    includes_html: buildIncludesHtml(svc.includes),
    faqs_html:     buildFaqsHtml(svc.faqs)
  };
}

/** Augment a location object with computed HTML fields */
function withLocationHtml(loc) {
  return {
    ...loc,
    faqs_html: buildFaqsHtml(loc.faqs)
  };
}

// ─── Build all pages ─────────────────────────────────────────────────────────

console.log('Building Riddhi Siddhi Packers & Movers website...\n');

// 1. Static pages (src/pages/*.html, src/pages/services/index.html, src/pages/locations/index.html)
const pageFiles = walk(join(src, 'pages'))
  .filter(f => extname(f) === '.html' && !f.includes('_template'));

for (const f of pageFiles) {
  const html = read(f);
  const pageMeta = parsePageMeta(html);
  if (!pageMeta.path) continue; // skip template files
  processAndWrite(html, pageMeta);
}

// 2. Generated service pages (from _template + services.json)
const svcTemplate = read(join(src, 'pages', 'services', '_template.html'));
for (const svc of services) {
  const pageMeta = parsePageMeta(svcTemplate);
  // Replace template tokens in meta
  pageMeta.title       = pageMeta.title.replace('{{service.name}}', svc.name);
  pageMeta.description = pageMeta.description.replace('{{service.name|lowercase}}', svc.name.toLowerCase()).replace('{{service.name}}', svc.name);
  pageMeta.path        = `/services/${svc.slug}/`;
  pageMeta.breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Our Services', url: '/services/' },
    { name: svc.name, url: null }
  ];
  processAndWrite(svcTemplate, pageMeta, [withServiceHtml(svc)]);
}

// 3. Generated location pages (from _template + locations.json)
const locTemplate = read(join(src, 'pages', 'locations', '_template.html'));
for (const loc of locations) {
  // Skip area pages with TODO intro (don't publish doorway pages)
  // For Phase A we still generate them as placeholders
  const pageMeta = parsePageMeta(locTemplate);
  const displayName = loc.type === 'area' ? `${loc.name}, Ahmedabad` : loc.name;
  pageMeta.title       = `Packers and Movers in ${displayName} | Riddhi Siddhi`;
  pageMeta.description = `Looking for packers and movers near you in ${displayName}? House shifting, office relocation, car and bike transport with safe packing. Free quote.`;
  pageMeta.path        = `/locations/${loc.slug}/`;

  if (loc.type === 'area') {
    pageMeta.breadcrumbs = [
      { name: 'Home', url: '/' },
      { name: 'Our Locations', url: '/locations/' },
      { name: loc.type === 'area' ? 'Ahmedabad' : loc.name, url: `/locations/packers-movers-ahmedabad/` },
      { name: loc.name, url: null }
    ];
  } else {
    pageMeta.breadcrumbs = [
      { name: 'Home', url: '/' },
      { name: 'Our Locations', url: '/locations/' },
      { name: loc.name, url: null }
    ];
  }

  processAndWrite(locTemplate, pageMeta, [withLocationHtml(loc)]);
}

// ─── Sitemap ─────────────────────────────────────────────────────────────────

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries.map(e => `  <url>
    <loc>${site.canonical}${e.path}</loc>
    <lastmod>${e.lastmod}</lastmod>
    <changefreq>${e.path === '/' ? 'weekly' : 'monthly'}</changefreq>
    <priority>${e.path === '/' ? '1.0' : e.path.startsWith('/services/') || e.path.startsWith('/locations/') ? '0.8' : '0.6'}</priority>
  </url>`).join('\n')}
</urlset>
`;
write(join(dist, 'sitemap.xml'), sitemapXml);
console.log('\n  ✓ sitemap.xml');

// ─── llms.txt (summary for AI search engines; only confirmed facts) ──────────

const cities = locations.filter(l => l.type === 'city');
const areas  = locations.filter(l => l.type === 'area');
const llms = `# ${site.name}

> Packers and movers based at ${site.address_full}. Household shifting, office relocation, car and bike transport, packing, loading and storage across Ahmedabad and Gujarat.

- Phone / WhatsApp: ${site.phone_display}
- Office: ${site.address_full}
- Service areas are covered from this one office; locations listed below are service areas, not branches.
- Free survey and written quote before every move: ${BASE}/get-free-quote/

## Services
${services.map(s => `- [${s.name}](${BASE}/services/${s.slug}/): ${s.short}`).join('\n')}

## Cities served
${cities.map(l => `- [Packers and movers in ${l.name}](${BASE}/locations/${l.slug}/)`).join('\n')}

## Ahmedabad areas served
${areas.map(l => `- [Packers and movers in ${l.name}, Ahmedabad](${BASE}/locations/${l.slug}/)`).join('\n')}

## Guides
- [What decides packers and movers charges in Ahmedabad](${BASE}/packers-and-movers-charges-ahmedabad/)

## Company
- [About us](${BASE}/about-us/)
- [Photo gallery of real moves](${BASE}/gallery/)
- [Contact](${BASE}/contact-us/)
`;
write(join(dist, 'llms.txt'), llms);
console.log('  ✓ llms.txt');

// ─── Copy assets and public ───────────────────────────────────────────────────

copyDir(join(src, 'assets'), join(dist, 'assets'));
console.log('  ✓ assets/');

// Copy public/ files (robots.txt, _headers, _redirects, favicon.ico)
if (existsSync(pub)) {
  for (const f of readdirSync(pub)) {
    const s = join(pub, f), d = join(dist, f);
    if (statSync(s).isFile()) {
      copyFileSync(s, d);
      console.log(`  ✓ ${f}`);
    }
  }
}

// ─── 404 page ─────────────────────────────────────────────────────────────────
// Cloudflare Pages serves dist/404.html (with a real 404 status) for unknown URLs.
// Without it, Pages falls back to the homepage with 200 (a "soft 404").
copyFileSync(join(dist, '404', 'index.html'), join(dist, '404.html'));
console.log('  ✓ 404.html');

// ─── Cache-busting ────────────────────────────────────────────────────────────
// /assets/* is cached for a year (immutable) by browsers and Cloudflare, so the
// CSS/JS links carry a content hash: any change gets a new URL and is fetched fresh.
{
  const versioned = ['/assets/css/main.css', '/assets/js/main.js'].map(url => {
    const body = readFileSync(join(dist, url));
    return { url, v: createHash('sha256').update(body).digest('hex').slice(0, 10) };
  });
  let n = 0;
  for (const file of walk(dist)) {
    if (extname(file) !== '.html') continue;
    let html = readFileSync(file, 'utf8');
    const before = html;
    for (const { url, v } of versioned) html = html.split(`"${url}"`).join(`"${url}?v=${v}"`);
    if (html !== before) { writeFileSync(file, html); n++; }
  }
  console.log(`  ✓ cache-busted CSS/JS links in ${n} pages`);
}

console.log('\nBuild complete. Output in dist/');
