// JewishMugshots.com — Cloudflare Worker entry point
import { checkGeo }         from './geo.js';
import { verifySession, handleAuthAPI, auditLog } from './auth.js';
import { handlePublicAPI }  from './api/public.js';
import { handleAdminAPI }   from './api/admin.js';
import { handleMedia }      from './api/media.js';
import { handleSeedImages, handleSeedUpload } from './api/seed.js';
import { getPublicHTML }    from './templates/public.js';
import { getAdminHTML }     from './templates/admin.js';

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

// Non-blocking access logger — does not slow down response
async function logAccess(request, env, url, status) {
  try {
    await env.DB.prepare(
      `INSERT INTO access_log (ip_address, country, path, method, status_code, user_agent, referer)
       VALUES (?,?,?,?,?,?,?)`
    ).bind(
      request.headers.get('CF-Connecting-IP') || null,
      request.cf?.country || null,
      url.pathname,
      request.method,
      status,
      request.headers.get('User-Agent')?.slice(0, 255) || null,
      request.headers.get('Referer')?.slice(0, 255) || null
    ).run();
  } catch { /* non-fatal */ }
}

export default {
  async fetch(request, env, ctx) {
    // ── Geo guard — US only ──────────────────────────────────────────────────
    const geo = checkGeo(request);
    if (!geo.allowed) return geo.response;

    const url    = new URL(request.url);
    const path   = url.pathname;
    let statusCode = 200;

    try {
      let response;

      // ── Static media from R2 ───────────────────────────────────────────────
      if (path.startsWith('/media/')) {
        response = await handleMedia(request, env);

      // ── Auth API ───────────────────────────────────────────────────────────
      } else if (path.startsWith('/api/auth/')) {
        response = await handleAuthAPI(request, env);

      // ── Admin API (requires session) ────────────────────────────────────────
      } else if (path.startsWith('/api/admin/')) {
        const session = await verifySession(request, env);
        if (!session) {
          response = json({ success: false, error: 'Unauthorized' }, 401);
        } else {
          response = await handleAdminAPI(request, env, session);
        }

      // ── One-shot image seed (self-disabling) ───────────────────────────────
      } else if (path === '/api/seed/images' && request.method === 'POST') {
        response = await handleSeedImages(request, env);

      // ── Bootstrap single-image upload (one upload per post) ────────────────
      } else if (path === '/api/seed/upload' && request.method === 'POST') {
        response = await handleSeedUpload(request, env);

      // ── Public API ─────────────────────────────────────────────────────────
      } else if (path.startsWith('/api/')) {
        response = await handlePublicAPI(request, env);

      // ── Health check ───────────────────────────────────────────────────────
      } else if (path === '/health') {
        const dbOk = await env.DB.prepare('SELECT 1').first().then(() => true).catch(() => false);
        response = json({ ok: true, db: dbOk, ts: Date.now() });

      // ── Admin HTML (single-page app) ──────────────────────────────────────
      } else if (path.startsWith('/admin')) {
        response = new Response(getAdminHTML(), {
          headers: { 'Content-Type': 'text/html; charset=utf-8' }
        });

      // ── Public site (catch-all — serves SPA for / and /mugshot/:id) ────────
      } else {
        response = new Response(getPublicHTML(), {
          headers: { 'Content-Type': 'text/html; charset=utf-8' }
        });
      }

      statusCode = response.status;
      ctx.waitUntil(logAccess(request, env, url, statusCode));
      return response;

    } catch (err) {
      console.error('Worker unhandled error:', err);
      statusCode = 500;
      ctx.waitUntil(logAccess(request, env, url, statusCode));
      return json({ success: false, error: 'Internal server error' }, 500);
    }
  }
};
