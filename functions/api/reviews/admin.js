// /api/reviews/admin  (requires header x-admin-key = ADMIN_KEY secret)
//   GET  → { pending: [...], approved: [...] }
//   POST { action: 'approve' | 'reject', id }   moderate a pending review
//   POST { action: 'delete', id }               remove a published review
import { json, getApproved, MAX_APPROVED } from '../../../lib/reviews.js';

function authorised(request, env) {
  const given = (request.headers.get('x-admin-key') || '').trim();
  // Trim: a secret piped in from a shell can carry a trailing newline.
  const want = (env.ADMIN_KEY || '').trim();
  if (!want || given.length !== want.length) return false;
  let diff = 0;
  for (let i = 0; i < want.length; i++) diff |= given.charCodeAt(i) ^ want.charCodeAt(i);
  return diff === 0;
}

async function listPending(env) {
  const out = [];
  let cursor;
  do {
    const page = await env.REVIEWS.list({ prefix: 'pending:', cursor });
    for (const k of page.keys) {
      const r = await env.REVIEWS.get(k.name, 'json');
      if (r) out.push(r);
    }
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return out.sort((a, b) => b.date.localeCompare(a.date));
}

export async function onRequest({ request, env }) {
  if (!env.REVIEWS) return json({ error: 'Storage not configured.' }, 503);
  if (!authorised(request, env)) return json({ error: 'Wrong admin key.' }, 401);

  if (request.method === 'GET') {
    return json({ pending: await listPending(env), approved: await getApproved(env) });
  }
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);

  const { action, id } = await request.json().catch(() => ({}));
  if (!id || typeof id !== 'string') return json({ error: 'Missing id.' }, 400);

  if (action === 'approve' || action === 'reject') {
    const review = await env.REVIEWS.get('pending:' + id, 'json');
    if (!review) return json({ error: 'Review not found.' }, 404);
    if (action === 'approve') {
      const approved = (await getApproved(env)).filter(r => r.id !== id);
      approved.unshift({ ...review, approvedAt: new Date().toISOString() });
      approved.sort((a, b) => b.date.localeCompare(a.date));
      await env.REVIEWS.put('approved', JSON.stringify(approved.slice(0, MAX_APPROVED)));
    }
    await env.REVIEWS.delete('pending:' + id);
    return json({ ok: true });
  }

  if (action === 'delete') {
    const approved = await getApproved(env);
    await env.REVIEWS.put('approved', JSON.stringify(approved.filter(r => r.id !== id)));
    return json({ ok: true });
  }

  return json({ error: 'Unknown action.' }, 400);
}
