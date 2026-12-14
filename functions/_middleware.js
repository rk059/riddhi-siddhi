// Inserts published reviews into the static HTML before it is sent, so the
// review text is part of the page Google crawls (no client-side loading).
//   <div data-reviews="6">fallback</div>   → replaced with up to 6 review cards
//   <div data-reviews-summary></div>        → replaced with the average rating line
// Only "/" , "/reviews/" and "/api/*" reach Functions (see public/_routes.json).
import { getApproved, renderCards, renderSummary } from '../lib/reviews.js';

export async function onRequest({ request, env, next }) {
  const res = await next();
  const type = res.headers.get('content-type') || '';
  if (request.method !== 'GET' || !type.includes('text/html') || !env.REVIEWS) return res;

  let reviews;
  try {
    reviews = await getApproved(env);
  } catch {
    return res; // storage hiccup: serve the page with its static fallback
  }
  if (!reviews.length) return res;

  return new HTMLRewriter()
    .on('[data-reviews]', {
      element(el) {
        const limit = parseInt(el.getAttribute('data-reviews'), 10) || 6;
        el.setInnerContent(renderCards(reviews.slice(0, limit)), { html: true });
      },
    })
    .on('[data-reviews-summary]', {
      element(el) { el.setInnerContent(renderSummary(reviews), { html: true }); },
    })
    .transform(res);
}
