// /api/reviews
//   GET  → published reviews (public JSON)
//   POST → submit a new review; it is stored as pending until approved in /review-admin/
import { json, validateSubmission, getApproved, hashIp, newId } from '../../../lib/reviews.js';

const MAX_PER_HOUR = 3;

export async function onRequestGet({ env }) {
  const reviews = (await getApproved(env)).map(({ phone, ...pub }) => pub);
  return json({ reviews });
}

export async function onRequestPost({ request, env }) {
  if (!env.REVIEWS) return json({ ok: false, error: 'Reviews are not available right now.' }, 503);

  let body;
  try {
    const type = request.headers.get('content-type') || '';
    body = type.includes('application/json')
      ? await request.json()
      : Object.fromEntries(await request.formData());
  } catch {
    return json({ ok: false, error: 'Invalid request.' }, 400);
  }

  const { review, error } = validateSubmission(body || {});
  // Silently accept honeypot hits so bots don't learn anything.
  if (error === 'spam') return json({ ok: true });
  if (error) return json({ ok: false, error }, 400);

  const ip = request.headers.get('cf-connecting-ip') || 'unknown';
  const rlKey = 'rl:' + await hashIp(ip);
  const count = Number(await env.REVIEWS.get(rlKey)) || 0;
  if (count >= MAX_PER_HOUR) {
    return json({ ok: false, error: 'Too many reviews from this connection. Please try again later.' }, 429);
  }
  await env.REVIEWS.put(rlKey, String(count + 1), { expirationTtl: 3600 });

  const id = newId();
  await env.REVIEWS.put('pending:' + id, JSON.stringify({ id, ...review, date: new Date().toISOString() }));
  return json({ ok: true });
}
