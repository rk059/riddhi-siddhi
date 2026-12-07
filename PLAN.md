# PLAN.md – Riddhi Siddhi Packers & Movers Website (Phase 2: Production Build)

> Source of truth for building the production website. Read this file and `DESIGN.md` fully before writing code.
> Approved design: **Design 02 – Modern Conversion** (from Phase 1 previews, folder `concept-2/`).

---

## 0. Rules for the AI / developer working on this project

1. Follow `DESIGN.md` for every visual decision. Do not invent new colours, fonts or component styles.
2. **Never invent business facts.** No years of experience, number of moves, awards, certifications, insurance claims, GST number, ratings, review counts or customer names. If a value is unknown, use a clearly marked `TODO:` placeholder and list it in `TODO.md`.
3. **Testimonials:** only genuine reviews supplied by the client, with the customer's permission. Until then, hide the testimonials section or keep the "Placeholder review" label. Never output `aggregateRating` or `Review` schema for placeholder reviews.
4. **Schema.org must match visible page content.** Do not mark up anything that is not shown on the page.
5. Use the client's original logo unchanged – ready-made sizes in `src/assets/logo/` (see DESIGN.md §1.1). Do not recolour, crop the artwork or redraw it.
6. Keep it static: HTML + CSS + vanilla JS. No framework, no jQuery, no CSS framework. The only allowed build step is the zero-dependency Node script described in §4.
7. Work phase by phase (§10). At the end of each phase, run the checks in §9 and update `TODO.md`.
8. Locations are **service areas**, not branches. Only one physical address exists (see §2).

---

## 1. Project summary

| Item | Value |
|---|---|
| Business | Riddhi Siddhi Packers & Movers |
| Tagline (from logo) | Safe • Fast • Reliable |
| Type | Packers & movers (household, office, vehicle transport, storage) |
| Address | Bijal Business Centre, Aslali Circle, Near Sardar Patel Ring Road, Ahmedabad, Gujarat, India |
| Domain | `riddhisiddhipackersmovers.com` – **TODO: confirm with client** (brief also mentioned `riddhisiddhipackers.com`) |
| Canonical host | `https://www.riddhisiddhipackersmovers.com` – TODO: decide www vs non-www and redirect the other |
| Phone / WhatsApp | TODO (placeholder `+91 XXXXX XXXXX`) |
| Email | TODO |
| Opening hours | TODO |
| PIN code | TODO (Aslali area – confirm exact PIN with client) |
| Geo coordinates | TODO (take from the client's Google Business Profile pin) |
| Google Business Profile URL | TODO |
| Social profiles | TODO (Facebook / Instagram / JustDial etc., only if they exist) |
| Primary goal | Phone calls, WhatsApp chats and quote-form leads |
| Hosting | Cloudflare Pages (free), code in a GitHub repo |
| Domain registrar | BigRock (3 years); nameservers pointed to Cloudflare |
| Forms | Web3Forms (free, no backend) – TODO: create access key with the client's email |

All business constants live in **one file**: `src/data/site.json` (see §4). Pages never hard-code phone, email or address.

---

## 2. Sitemap and URL structure

Use lowercase, hyphenated, trailing-slash folder URLs (`/services/household-shifting/` → `services/household-shifting/index.html`).

```
/                                   Home
/about-us/                          About Us
/services/                          Services overview
/services/household-shifting/
/services/office-relocation/
/services/local-shifting/
/services/domestic-relocation/
/services/car-transportation/
/services/bike-transportation/
/services/packing-unpacking/
/services/loading-unloading/
/services/warehousing-storage/
/locations/                         Service areas overview
/locations/packers-movers-ahmedabad/
/locations/packers-movers-aslali/
/locations/packers-movers-sanand/
/locations/packers-movers-gandhinagar/
/locations/packers-movers-vadodara/
/locations/packers-movers-surat/
/locations/packers-movers-<area>/   12 Ahmedabad areas – see §2.1
/contact-us/                        Contact + full quote form + map
/get-free-quote/                    Dedicated quote page (ads / CTA landing)
/thank-you/                         After form submit (noindex)
/privacy-policy/
/terms-and-conditions/
/404.html
/sitemap.xml
/robots.txt
```

"Other Gujarat locations" appears as text on `/locations/` only. Do not create a page until there is real content for a city.

### 2.1 Local service-area pages (Ahmedabad areas – list confirmed by client)

The client confirmed these 12 Ahmedabad areas (5 Dec 2026). All are children of the Ahmedabad city page.

| # | Area | Slug / URL | Zone (for grouping) | Suggested nearby links (confirm) |
|---|---|---|---|---|
| 1 | Narol | `/locations/packers-movers-narol/` | South | Vatva, Aslali, Maninagar |
| 2 | Vatva | `/locations/packers-movers-vatva/` | South | Narol, Maninagar, Vastral |
| 3 | Maninagar | `/locations/packers-movers-maninagar/` | South | Narol, Vatva, Paldi |
| 4 | Paldi | `/locations/packers-movers-paldi/` | West | Maninagar, Satellite, Sarkhej |
| 5 | Satellite | `/locations/packers-movers-satellite/` | West | Paldi, South Bopal, Sarkhej |
| 6 | South Bopal | `/locations/packers-movers-south-bopal/` | West | Shela, Satellite, Sarkhej |
| 7 | Shela | `/locations/packers-movers-shela/` | West | South Bopal, Sarkhej, Sanand |
| 8 | Sarkhej | `/locations/packers-movers-sarkhej/` | West | Shela, South Bopal, Satellite |
| 9 | Gota | `/locations/packers-movers-gota/` | North | Chandkheda, Gandhinagar, Satellite |
| 10 | Chandkheda | `/locations/packers-movers-chandkheda/` | North | Gota, Gandhinagar, Nikol |
| 11 | Nikol | `/locations/packers-movers-nikol/` | East | Vastral, Chandkheda, Vatva |
| 12 | Vastral | `/locations/packers-movers-vastral/` | East | Nikol, Vatva, Narol |

- Display names use title case (Narol, South Bopal), never all caps.
- Zones are only for grouping links on `/locations/` and `/locations/packers-movers-ahmedabad/`. Don't show zones as official boundaries.
- The "nearby" links are suggestions for internal linking. Confirm them with the client before publishing.
- Total locations: 6 cities (Ahmedabad, Aslali, Sanand, Gandhinagar, Vadodara, Surat) + 12 areas = **18**, within Google Business Profile's 20 service-area limit.
- Area page H1: "Packers and Movers in {Area}, Ahmedabad". Title: `Packers and Movers in {Area}, Ahmedabad | Riddhi Siddhi`. Primary keyword: "packers and movers in {area}"; secondary: "{area} home shifting", "movers {area} ahmedabad".
- Breadcrumb: Home › Our Locations › Ahmedabad › {Area}.
- Release order (batches of 4): ① Narol, Vatva, Maninagar, Vastral (closest to the Aslali office) → ② Nikol, Paldi, Satellite, Sarkhej → ③ South Bopal, Shela, Gota, Chandkheda.

**Data entry example** (`src/data/locations.json`):
```json
{
  "slug": "packers-movers-narol",
  "name": "Narol",
  "type": "area",
  "parent": "packers-movers-ahmedabad",
  "zone": "South",
  "nearby": ["packers-movers-vatva", "packers-movers-aslali", "packers-movers-maninagar"],
  "intro": "TODO: unique 2–3 sentence intro for Narol",
  "body": "TODO: unique ≥ 450 words – typical moves, how we reach Narol from Aslali, local notes confirmed by the client",
  "faqs": [ { "q": "TODO", "a": "TODO" } ]
}
```

### 2.1.1 Rules for adding more areas later
When the client adds more areas:
1. Add each area to `src/data/locations.json` with: `slug`, `name`, `type` (`city` or `area`), `parent` (e.g. Ahmedabad), `nearby` (2–4 related areas for internal links), a unique `intro`, and 2–3 FAQs specific to that area.
2. URL pattern: `/locations/packers-movers-<area-slug>/` (e.g. `/locations/packers-movers-vatva/`). Keep everything flat under `/locations/`.
3. Generate pages from `locations/_template.html`. Each page needs **unique** copy (≥ 500 words): how we reach that area from Aslali, typical move types there, nearby areas and landmarks the client confirms. **No doorway pages:** don't publish near-identical pages with only the area name swapped. If an area can't get unique content, list it on its parent city page instead of giving it its own page.
4. On `/locations/`, group the areas by parent city with links. Each city page links to its areas, and each area page links back to its city and to 2–4 nearby areas.
5. Schema: `WebPage` + `BreadcrumbList` (Home › Our Locations › {City} › {Area}) + `FAQPage` if FAQs are shown. Add each area as a `Place` in the business `areaServed`. Never give the business an address in that area.
6. Add the new areas to the Google Business Profile service areas (GBP allows up to 20).
7. Release in batches (e.g. 5–10 pages at a time) and check Search Console indexing before adding more.

### Navigation
- Header: Home · About Us · Our Services (dropdown: 9 services) · Our Locations (mega-dropdown: 6 cities + the 12 Ahmedabad areas grouped by zone) · Contact Us · **[Get a Free Quote]** button · phone block.
- Mobile: hamburger menu + fixed bottom action bar (Call · WhatsApp · Free Quote).
- Footer: logo + short text · Quick Links · Services · Locations · Contact · Privacy Policy · Terms & Conditions.
- Breadcrumbs on every page except Home.

---

## 3. Page content blueprint

Each page has **one H1**, then a logical H2/H3 order. Write unique, original copy for every page. Indian English. Service and city pages need at least 500 words of genuinely useful text: no copy-paste with only the city name swapped.

### 3.1 Home `/`
1. Header
2. Hero – H1: "Packers and Movers in Ahmedabad" (keep the Design 02 style: highlighted word in red). Intro, CTAs (Get a Free Quote, Call Now, WhatsApp), ticks, hero photo, **quote form card** with Home/Office/Vehicle tabs.
3. Quick contact band (Call / WhatsApp / Visit office)
4. Services grid (9 cards → service pages)
5. About + Why Choose Us (5 points)
6. Moving process (5 steps)
7. CTA banner
8. Service areas (chips → location pages)
9. Testimonials (only when real reviews exist)
10. FAQ (6–8 questions; client to confirm answers)
11. Contact section (address, phone, email, map, form)
12. Footer, floating WhatsApp button, mobile action bar

### 3.2 Service page template `/services/<slug>/`
- Breadcrumb: Home › Our Services › {Service}
- H1: "{Service} in Ahmedabad"
- Short intro + CTA row + compact quote form (service preselected)
- H2: What's included (checklist)
- H2: How we do it (process steps, specific to this service)
- H2: Packing materials we use (only if the client confirms)
- H2: Areas we serve (links to location pages)
- H2: FAQs (3–5, specific to the service)
- Related services (3 cards) · CTA banner

### 3.3 Location page template `/locations/packers-movers-<city>/`
- Breadcrumb: Home › Our Locations › {City}
- H1: "Packers and Movers in {City}"
- Intro written for that city (how we serve it from our Aslali office, typical moves, nearby areas). **Never claim an office in that city.**
- Services available in {City} (links to service pages)
- Moving process · FAQs specific to the city · CTA + form
- Short "Our office" block with the single real address

### 3.3.1 Area page template (Ahmedabad areas, §2.1)
Same as §3.3 plus:
- H1 "Packers and Movers in {Area}, Ahmedabad", breadcrumb with the Ahmedabad level
- "Nearby areas we serve" block: links to the 3 nearby area pages + Ahmedabad city page
- The Ahmedabad city page lists all 12 areas grouped by zone (South / West / North / East)

### 3.4 Other pages
- **About Us:** story, values, how we work, why choose us. Only facts the client confirms.
- **Contact Us:** NAP block (name, address, phone), opening hours, Google Map embed, full enquiry form, WhatsApp button.
- **Get Free Quote:** form-first page with a minimal header (still crawlable). Fields: name, mobile, email (optional), from, to, moving date, service, property size, message.
- **Thank You:** confirmation, WhatsApp link, back to home. `noindex`.
- **Privacy Policy / Terms:** plain templates, marked `TODO: client/legal review`.
- **404:** friendly message, search links to the main pages, CTA.

---

## 4. Tech stack and project structure

- HTML5, CSS (custom properties, no framework), vanilla JS (ES2018, deferred).
- **Zero-dependency build** (`build.mjs`, Node 18+, uses only `fs` and `path`) that:
  1. reads page files from `src/pages/**` (HTML with `{{> header}}`-style partial includes and `{{site.phone}}`-style tokens),
  2. injects partials (`head`, `header`, `footer`, `mobile-bar`, `quote-form`, `breadcrumb`),
  3. injects per-page JSON-LD built from `src/data/site.json` + page front-matter,
  4. writes `dist/`, and generates `sitemap.xml` automatically from the page list.
- No npm packages are needed to build. Optional dev tools (not shipped): Lighthouse, html-validate.

```
riddhi-siddhi-website/
├─ PLAN.md  DESIGN.md  TODO.md  README.md
├─ build.mjs
├─ src/
│  ├─ data/site.json            # NAP, phone, email, hours, geo, socials, domain
│  ├─ data/services.json        # slug, name, short, icon, faqs[], includes[]
│  ├─ data/locations.json       # slug, city, intro, faqs[]
│  ├─ partials/  head.html header.html footer.html mobile-bar.html quote-form.html breadcrumb.html cta-banner.html
│  ├─ pages/     index.html about-us.html contact-us.html get-free-quote.html thank-you.html
│  │             privacy-policy.html terms-and-conditions.html 404.html
│  │             services/index.html  services/_template.html
│  │             locations/index.html locations/_template.html
│  └─ assets/
│     ├─ css/main.css           # tokens + components (see DESIGN.md)
│     ├─ js/main.js             # nav, reveal, forms, WhatsApp links, tabs
│     ├─ logo/                  # logo set (web/, favicon/, app-icons/, social/, print/) – see DESIGN.md §1.1
│     ├─ images/client/         # client's photos (originals/ kept out of dist)
│     ├─ img/                   # optimised photos used on pages (webp + jpg)
│     └─ icons/sprite.svg       # inline SVG sprite (from concept-2 icons)
├─ public/  robots.txt  _headers  _redirects  favicon.ico (copied from assets/logo/favicon/)
└─ dist/                        # build output – deploy this folder
```

Service and location pages are generated from the `_template.html` file + the JSON data, so all 15 pages stay consistent.

---

## 5. SEO requirements (on-page)

| Item | Rule |
|---|---|
| `<title>` | 50–60 characters, unique. Pattern: `{Primary keyword} | Riddhi Siddhi Packers & Movers` |
| Meta description | 140–160 characters, unique, includes the area + a CTA |
| H1 | Exactly one per page, contains the primary keyword |
| Canonical | Absolute URL with trailing slash on every page |
| Open Graph | `og:title`, `og:description`, `og:url`, `og:type`, `og:image` (1200×630), `og:locale=en_IN`, `og:site_name` |
| Twitter | `summary_large_image` |
| Language | `<html lang="en-IN">` |
| Images | Descriptive `alt`, explicit `width`/`height`, `loading="lazy"` except the hero, WebP with JPG fallback, under 150 KB each, hero under 200 KB |
| Internal links | Services ↔ locations cross-linked; breadcrumbs; footer links; related services |
| URLs | Lowercase, hyphens, no dates, no query strings |
| robots.txt | Allow all, disallow `/thank-you/`, point to the sitemap |
| sitemap.xml | Auto-generated, includes `lastmod`, excludes noindex pages |
| Indexing | Submit the sitemap in Google Search Console + Bing Webmaster Tools |
| NAP consistency | Name, address and phone written exactly the same on the site, Google Business Profile, JustDial etc. |

### Keyword map (starting point – check with Google Search Console data later)
| Page | Primary keyword | Secondary |
|---|---|---|
| Home | packers and movers in ahmedabad | packers movers aslali, home shifting ahmedabad |
| Household shifting | household shifting ahmedabad | home shifting services, house shifting |
| Office relocation | office shifting ahmedabad | office relocation services |
| Local shifting | local shifting ahmedabad | local packers movers |
| Domestic relocation | intercity movers ahmedabad | domestic relocation, ahmedabad to {city} |
| Car transportation | car transport ahmedabad | car carrier service |
| Bike transportation | bike transport ahmedabad | two wheeler shifting |
| Packing & unpacking | packing services ahmedabad | packing and unpacking |
| Loading & unloading | loading unloading services ahmedabad | labour for shifting |
| Warehousing | warehouse storage ahmedabad | household goods storage |
| City pages | packers and movers in {city} | movers {city}, shifting services {city} |

---

## 6. Schema.org structured data (JSON-LD)

### 6.1 Principles
- Use **JSON-LD** in `<script type="application/ld+json">` in `<head>`.
- Build one `@graph` per page with stable `@id`s so entities link together:
  - `https://www.riddhisiddhipackersmovers.com/#organization`
  - `https://www.riddhisiddhipackersmovers.com/#business`
  - `https://www.riddhisiddhipackersmovers.com/#website`
  - `{pageUrl}#webpage`, `{pageUrl}#breadcrumb`, `{pageUrl}#service`, `{pageUrl}#faq`
- **Main type: `MovingCompany`** (schema.org path: Thing › Organization/Place › LocalBusiness › HomeAndConstructionBusiness › MovingCompany). It inherits all `LocalBusiness` properties.
- Only include a property when the real value is known. **Leave out** `telephone`, `email`, `geo`, `openingHoursSpecification`, `postalCode` and `sameAs` until the client confirms them. Never output placeholder values like `XXXXX` in schema.
- **Do not add** `aggregateRating`, `review`, `award`, `foundingDate`, `numberOfEmployees`, `priceRange` amounts or `hasCredential` unless they are real and shown on the page.
- `areaServed` lists cities as `City` objects. This is how we say "we serve these areas" without claiming branches. **Do not** create extra `LocalBusiness`/`MovingCompany` entities for the service-area cities.
- The build script must remove empty or `TODO` fields before writing JSON-LD, and fail the build if any `XXXXX` or `TODO` string remains in the output schema.

### 6.2 Entities and where they appear

| Entity | Type | Pages |
|---|---|---|
| Business | `MovingCompany` | All pages (full on Home + Contact, `@id` reference elsewhere) |
| Website | `WebSite` | All pages |
| Web page | `WebPage` / `AboutPage` / `ContactPage` / `CollectionPage` | Each page |
| Breadcrumbs | `BreadcrumbList` | Every page except Home |
| Service | `Service` | Each service page; also as an `OfferCatalog` in the business entity |
| FAQs | `FAQPage` | Pages that show a visible FAQ section |
| Logo | `ImageObject` | Inside the business entity |

> Note: Google currently shows FAQ rich results mainly for government/health sites. `FAQPage` markup is still valid and helps search engines understand the page, but don't expect FAQ snippets in Google results.

### 6.3 Home page `@graph` (template – remove any line whose value is unknown)

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "MovingCompany",
      "@id": "https://www.riddhisiddhipackersmovers.com/#business",
      "name": "Riddhi Siddhi Packers & Movers",
      "slogan": "Safe • Fast • Reliable",
      "url": "https://www.riddhisiddhipackersmovers.com/",
      "logo": {
        "@type": "ImageObject",
        "@id": "https://www.riddhisiddhipackersmovers.com/#logo",
        "url": "https://www.riddhisiddhipackersmovers.com/assets/logo/web/logo-512.png",
        "width": 512,
        "height": 512
      },
      "image": "https://www.riddhisiddhipackersmovers.com/assets/logo/social/og-image-1200x630.jpg",
      "description": "Packers and movers in Aslali, Ahmedabad offering household shifting, office relocation, car and bike transport, packing, loading and storage across Gujarat.",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Bijal Business Centre, Aslali Circle, Near Sardar Patel Ring Road",
        "addressLocality": "Ahmedabad",
        "addressRegion": "Gujarat",
        "postalCode": "TODO",
        "addressCountry": "IN"
      },
      "telephone": "TODO",
      "email": "TODO",
      "geo": { "@type": "GeoCoordinates", "latitude": "TODO", "longitude": "TODO" },
      "hasMap": "TODO: Google Maps place URL",
      "openingHoursSpecification": [
        {
          "@type": "OpeningHoursSpecification",
          "dayOfWeek": ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],
          "opens": "TODO",
          "closes": "TODO"
        }
      ],
      "areaServed": [
        { "@type": "City", "name": "Ahmedabad" },
        { "@type": "Place", "name": "Aslali, Ahmedabad" },
        { "@type": "City", "name": "Sanand" },
        { "@type": "City", "name": "Gandhinagar" },
        { "@type": "City", "name": "Vadodara" },
        { "@type": "City", "name": "Surat" },
        { "@type": "State", "name": "Gujarat" }
      ],
      "knowsAbout": ["Household shifting","Office relocation","Car transportation","Bike transportation","Packing and unpacking","Warehousing and storage"],
      "hasOfferCatalog": {
        "@type": "OfferCatalog",
        "name": "Packing and Moving Services",
        "itemListElement": [
          { "@type": "Offer", "itemOffered": { "@id": "https://www.riddhisiddhipackersmovers.com/services/household-shifting/#service" } },
          { "@type": "Offer", "itemOffered": { "@id": "https://www.riddhisiddhipackersmovers.com/services/office-relocation/#service" } }
          /* …one Offer per service (9 total) */
        ]
      },
      "sameAs": ["TODO: Google Business Profile URL", "TODO: social URLs that exist"]
    },
    {
      "@type": "WebSite",
      "@id": "https://www.riddhisiddhipackersmovers.com/#website",
      "url": "https://www.riddhisiddhipackersmovers.com/",
      "name": "Riddhi Siddhi Packers & Movers",
      "inLanguage": "en-IN",
      "publisher": { "@id": "https://www.riddhisiddhipackersmovers.com/#business" }
    },
    {
      "@type": "WebPage",
      "@id": "https://www.riddhisiddhipackersmovers.com/#webpage",
      "url": "https://www.riddhisiddhipackersmovers.com/",
      "name": "Packers and Movers in Ahmedabad | Riddhi Siddhi Packers & Movers",
      "isPartOf": { "@id": "https://www.riddhisiddhipackersmovers.com/#website" },
      "about": { "@id": "https://www.riddhisiddhipackersmovers.com/#business" },
      "primaryImageOfPage": { "@id": "https://www.riddhisiddhipackersmovers.com/#logo" },
      "inLanguage": "en-IN"
    }
  ]
}
```
(Comments `/* */` are for this document only. JSON must not contain comments.)

### 6.4 Service page `@graph` (example: Household Shifting)

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "@id": "https://www.riddhisiddhipackersmovers.com/services/household-shifting/#service",
      "name": "Household Shifting",
      "serviceType": "Household goods moving",
      "description": "Careful packing and moving of complete homes – furniture, kitchen items, electronics and fragile goods.",
      "provider": { "@id": "https://www.riddhisiddhipackersmovers.com/#business" },
      "areaServed": [
        { "@type": "City", "name": "Ahmedabad" },
        { "@type": "State", "name": "Gujarat" }
      ],
      "url": "https://www.riddhisiddhipackersmovers.com/services/household-shifting/"
    },
    {
      "@type": "WebPage",
      "@id": "https://www.riddhisiddhipackersmovers.com/services/household-shifting/#webpage",
      "url": "https://www.riddhisiddhipackersmovers.com/services/household-shifting/",
      "name": "Household Shifting in Ahmedabad | Riddhi Siddhi Packers & Movers",
      "isPartOf": { "@id": "https://www.riddhisiddhipackersmovers.com/#website" },
      "about": { "@id": "https://www.riddhisiddhipackersmovers.com/services/household-shifting/#service" },
      "breadcrumb": { "@id": "https://www.riddhisiddhipackersmovers.com/services/household-shifting/#breadcrumb" }
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://www.riddhisiddhipackersmovers.com/services/household-shifting/#breadcrumb",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.riddhisiddhipackersmovers.com/" },
        { "@type": "ListItem", "position": 2, "name": "Our Services", "item": "https://www.riddhisiddhipackersmovers.com/services/" },
        { "@type": "ListItem", "position": 3, "name": "Household Shifting" }
      ]
    },
    {
      "@type": "FAQPage",
      "@id": "https://www.riddhisiddhipackersmovers.com/services/household-shifting/#faq",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "How do you pack fragile items?",
          "acceptedAnswer": { "@type": "Answer", "text": "TODO: answer confirmed by client – must match the visible FAQ text exactly." }
        }
      ]
    }
  ]
}
```

Do **not** add `offers.price` unless the client publishes real prices on the page.

### 6.5 Location page `@graph` (example: Gandhinagar)
- `WebPage` with `about` → `#business`, plus `spatialCoverage` / `mentions`: `{ "@type": "City", "name": "Gandhinagar" }`
- `BreadcrumbList`: Home › Our Locations › Gandhinagar
- `FAQPage` only if the FAQs are visible on the page
- Reference the business by `@id`. **Never** give it a Gandhinagar address.

### 6.6 Other pages
| Page | Types |
|---|---|
| About Us | `AboutPage` + `BreadcrumbList` + business `@id` |
| Contact Us | `ContactPage` + full `MovingCompany` (same as Home) + `BreadcrumbList` |
| Services index | `CollectionPage` + `ItemList` of the 9 service URLs + `BreadcrumbList` |
| Locations index | `CollectionPage` + `ItemList` of the 6 location URLs + `BreadcrumbList` |
| Get Free Quote | `WebPage` + `BreadcrumbList` |
| Privacy / Terms | `WebPage` + `BreadcrumbList` |
| Thank You, 404 | none (noindex) |

### 6.7 Validation (required before launch)
- Google Rich Results Test – every page template
- Schema Markup Validator (validator.schema.org) – zero errors
- Check: every value in JSON-LD is visible on the page and matches `site.json`

---

## 7. Local SEO and off-site checklist (client actions)

1. **Google Business Profile:** create or claim it; category "Moving company" (secondary "Packing service" / "Storage facility" if accurate); exact NAP; service areas = the 6 cities; add real photos; link the website.
2. Make NAP identical on JustDial, Sulekha, IndiaMART, Facebook page, Bing Places, Apple Business Connect.
3. Ask real customers for Google reviews (share a review link by WhatsApp after each move).
4. Embed the Google Map (the business's own place) on Contact and Home.
5. Add the business email to the domain (Cloudflare Email Routing → Gmail, free).

---

## 8. Performance, accessibility and security

**Core Web Vitals targets (mobile):** LCP < 2.5 s · CLS < 0.1 · INP < 200 ms · Lighthouse ≥ 95 in all four categories.

- Preload the hero image and the 2 main font weights; `font-display: swap`; self-host fonts (Poppins 600/700/800, Inter 400/500/600) as WOFF2 subsets – no Google Fonts request in production.
- Inline critical CSS (above the fold) for Home; everything else in one `main.css`, minified by the build.
- One JS file, `defer`, under 15 KB. No third-party scripts except an optional Google Analytics 4 / Tag Manager (load after interaction or with `defer`).
- Lazy-load the Google Map with a static preview image + "Open map" click (facade).
- Accessibility: colour contrast AA, visible focus styles, form labels, `aria-expanded` on menus, skip link, `prefers-reduced-motion` respected, tap targets ≥ 44 px.
- `public/_headers` (Cloudflare Pages): long cache for `/assets/*` (hashed file names), `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, a basic CSP allowing Web3Forms + Google Maps.
- Forms: honeypot field + Web3Forms hCaptcha (optional); client-side validation of the Indian mobile number (10 digits, starts with 6–9).

---

## 9. Quality checks (run at the end of every phase)

- [ ] `node build.mjs` completes with no warnings
- [ ] html-validate / W3C validator: no errors
- [ ] One H1 per page; heading order correct
- [ ] Every page has a unique title, description, canonical and OG tags
- [ ] JSON-LD passes the Rich Results Test and validator.schema.org; contains no `TODO`/`XXXXX`
- [ ] No invented facts or reviews (search output for "years", "award", "certified", "insured", "rating")
- [ ] All internal links resolve (no 404s)
- [ ] Lighthouse mobile ≥ 95 on Home, one service page and one location page
- [ ] Tested at 360, 390, 768, 1024, 1366, 1920 px widths
- [ ] Forms submit to Web3Forms and redirect to `/thank-you/`
- [ ] `tel:` and `wa.me` links work on a real phone

---

## 10. Build phases

| Phase | Work | Output |
|---|---|---|
| **A. Setup** | Folder structure, `site.json`, `build.mjs` with partials + token replacement, copy logo, SVG sprite from concept-2 | Builds an empty shell |
| **B. Design system** | `main.css` tokens + all components from `DESIGN.md`; header, footer, mobile bar, buttons, forms, cards | Style guide page `/_styleguide.html` (not deployed) |
| **C. Home page** | Full Home exactly matching Design 02 | `dist/index.html` |
| **D. Templates** | Service + location templates, JSON data, generated 15 pages, services/locations index pages | 17 pages |
| **E. Remaining pages** | About, Contact, Get Free Quote, Thank You, Privacy, Terms, 404 | All pages |
| **F. SEO + schema** | Meta tags, JSON-LD graph generator, breadcrumbs, sitemap, robots, OG image | Validated schema |
| **G. Forms + integrations** | Web3Forms, WhatsApp prefilled messages, map facade, GA4 (if wanted) | Working leads |
| **H. Performance + QA** | Image optimisation, self-hosted fonts, Lighthouse, §9 checklist | Release candidate |
| **I. Deploy** | GitHub repo → Cloudflare Pages (build cmd `node build.mjs`, output `dist`); BigRock nameservers → Cloudflare; custom domain + HTTPS; www redirect; Search Console + sitemap | Live site |

**Stop after Phase H and get the client's approval before Phase I.**

WhatsApp link format: `https://wa.me/91XXXXXXXXXX?text=` + URL-encoded message, e.g. "Hi, I need a moving quote from {from} to {to}." Each page sends its own context (service or city name).

---

## 11. Content still needed from the client (copy into TODO.md)

- [ ] Final domain name and www preference
- [ ] Phone number(s) and WhatsApp number
- [ ] Business email
- [ ] Exact PIN code and Google Maps pin / coordinates
- [ ] Opening hours
- [ ] Google Business Profile link and any social profiles
- [ ] Real photos: truck, team, packing, loading, office (minimum 8–10)
- [ ] Genuine customer reviews (with permission)
- [ ] Confirm services offered (all 9?) and any to remove
- [x] Ahmedabad service areas confirmed (12 areas, §2.1)
- [ ] Confirm the suggested "nearby" links per area
- [ ] Local notes per area for unique content (landmarks, typical housing, common move types)
- [ ] Answers to the FAQs
- [ ] Packing materials used (only if they want this listed)
- [ ] Privacy Policy / Terms review
- [ ] GST number to show in the footer (optional – only if they want it displayed)
