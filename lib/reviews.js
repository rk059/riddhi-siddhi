// Shared helpers for the customer review system.
// Storage (KV namespace bound as REVIEWS):
//   pending:<id>   one key per review waiting for approval (written by the public form)
//   approved       JSON array of published reviews, newest first (written only by the admin API)
//   rl:<ip-hash>   short-lived submission counter for basic rate limiting

export const MAX_APPROVED = 200;

export const SERVICES = [
  'House shifting', 'Office relocation', 'Car transport', 'Bike transport',
  'Local shifting', 'Intercity move', 'Packing only', 'Other',
];

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

function clean(s, max) {
  return String(s ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').replace(/[ \t]+/g, ' ').trim().slice(0, max);
}

// Validates a public submission. Returns { review } or { error }.
export function validateSubmission(body) {
  if (clean(body.website, 200)) return { error: 'spam' }; // honeypot field must stay empty
  const name = clean(body.name, 60);
  const area = clean(body.area, 60);
  const service = SERVICES.includes(body.service) ? body.service : '';
  const text = clean(body.text, 1000).replace(/\n{3,}/g, '\n\n');
  const phone = clean(body.phone, 20).replace(/[^\d+ ]/g, '');
  const rating = Number(body.rating);

  if (name.length < 2) return { error: 'Please enter your name.' };
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { error: 'Please choose a star rating.' };
  if (text.length < 15) return { error: 'Please write at least a few words about your move.' };
  if (/https?:\/\/|www\./i.test(text + name)) return { error: 'Links are not allowed in reviews.' };

  return { review: { name, area, service, rating, text, phone } };
}

export async function getApproved(env) {
  if (!env.REVIEWS) return [];
  const list = await env.REVIEWS.get('approved', 'json');
  return Array.isArray(list) ? list : [];
}

export async function hashIp(ip) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('rs-reviews:' + ip));
  return [...new Uint8Array(buf)].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');
}

export function newId() {
  const rand = [...crypto.getRandomValues(new Uint8Array(5))].map(b => b.toString(16).padStart(2, '0')).join('');
  return `${Date.now()}-${rand}`;
}

// ── Rendering (server-side, so reviews are in the HTML that Google indexes) ──

function stars(n) {
  return '★'.repeat(n) + '☆'.repeat(5 - n);
}

function monthYear(iso) {
  const d = new Date(iso);
  return isNaN(d) ? '' : d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
}

export function renderCards(reviews) {
  return reviews.map(r => {
    const meta = [r.service, r.area].filter(Boolean).map(esc).join(' · ');
    const paras = esc(r.text).split(/\n+/).map(p => `<p>${p}</p>`).join('');
    return `<article class="tst-card review-card">
  <div class="stars" role="img" aria-label="${r.rating} out of 5 stars">${stars(r.rating)}</div>
  <blockquote><div class="review-text">${paras}</div><footer><b>${esc(r.name)}</b>${meta ? `<small>${meta}</small>` : ''}<small><time datetime="${esc(r.date)}">${monthYear(r.date)}</time></small></footer></blockquote>
</article>`;
  }).join('\n');
}

export function renderSummary(reviews) {
  if (!reviews.length) return '';
  const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
  const shown = (Math.round(avg * 10) / 10).toFixed(1);
  return `<div class="review-summary"><span class="review-avg">${shown}</span><span class="stars" aria-hidden="true">${stars(Math.round(avg))}</span><span>Average of ${reviews.length} customer review${reviews.length === 1 ? '' : 's'} on this website</span></div>`;
}
