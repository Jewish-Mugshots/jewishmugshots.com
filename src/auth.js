// Auth helpers — PBKDF2 passwords, KV sessions, rate limiting

const SESSION_TTL = 86400;      // 24 h
const RATE_WINDOW = 900;        // 15 min
const MAX_ATTEMPTS = 5;

// ── Crypto ────────────────────────────────────────────────────────────────────

function randomHex(bytes = 32) {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr).map(b => b.toString(16).padStart(2, '0')).join('');
}

async function pbkdf2Hash(password, salt) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: enc.encode(salt), iterations: 100_000, hash: 'SHA-256' },
    key, 256
  );
  return Array.from(new Uint8Array(bits)).map(b => b.toString(16).padStart(2, '0')).join('');
}

// ── Cookie helpers ────────────────────────────────────────────────────────────

function readSessionCookie(request) {
  const raw = request.headers.get('Cookie') || '';
  const m = raw.match(/(?:^|;\s*)session=([a-f0-9]{64})/);
  return m ? m[1] : null;
}

function setCookieHeader(token, maxAge = SESSION_TTL) {
  return `session=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${maxAge}`;
}

// ── Session ───────────────────────────────────────────────────────────────────

export async function verifySession(request, env) {
  const token = readSessionCookie(request);
  if (!token) return null;
  try {
    const data = await env.SESSIONS.get(`sess:${token}`, { type: 'json' });
    return data || null;
  } catch {
    return null;
  }
}

async function createSession(env, adminRow, ip) {
  const token = randomHex(32);
  const payload = {
    admin_id: adminRow.id,
    username: adminRow.username,
    role: adminRow.role,
    ip,
    created_at: new Date().toISOString()
  };
  await env.SESSIONS.put(`sess:${token}`, JSON.stringify(payload), { expirationTtl: SESSION_TTL });
  return token;
}

// ── Audit log ─────────────────────────────────────────────────────────────────

export async function auditLog(env, session, action, resource, resourceId, details = '') {
  try {
    await env.DB.prepare(
      `INSERT INTO audit_log (admin_id, admin_username, action, resource, resource_id, ip_address, details)
       VALUES (?,?,?,?,?,?,?)`
    ).bind(
      session?.admin_id ?? null,
      session?.username ?? 'system',
      action, resource ?? null, resourceId ?? null,
      session?.ip ?? null,
      typeof details === 'string' ? details : JSON.stringify(details)
    ).run();
  } catch { /* non-fatal */ }
}

// ── JSON response helper ──────────────────────────────────────────────────────

function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...extra }
  });
}

// ── Auth route handler ────────────────────────────────────────────────────────

export async function handleAuthAPI(request, env) {
  const { pathname } = new URL(request.url);
  const method = request.method;

  if (pathname === '/api/auth/setup' && method === 'POST') return handleSetup(request, env);
  if (pathname === '/api/auth/login' && method === 'POST') return handleLogin(request, env);
  if (pathname === '/api/auth/logout' && method === 'POST') return handleLogout(request, env);
  if (pathname === '/api/auth/check' && method === 'GET') {
    const sess = await verifySession(request, env);
    return json({ success: true, authenticated: !!sess, user: sess ? { username: sess.username, role: sess.role } : null });
  }

  return json({ success: false, error: 'Not found' }, 404);
}

async function handleSetup(request, env) {
  const { count } = await env.DB.prepare('SELECT COUNT(*) AS count FROM admin_users').first();
  if (count > 0) return json({ success: false, error: 'Setup already completed' }, 403);

  let body;
  try { body = await request.json(); } catch { return json({ success: false, error: 'Invalid JSON' }, 400); }

  const { username, password } = body ?? {};
  if (!username || !password || password.length < 10) {
    return json({ success: false, error: 'Username required; password must be ≥ 10 characters' }, 400);
  }

  const salt = randomHex(16);
  const hash = await pbkdf2Hash(password, salt);

  await env.DB.prepare(
    'INSERT INTO admin_users (username, password_hash, salt, role) VALUES (?,?,?,?)'
  ).bind(username.trim(), hash, salt, 'superadmin').run();

  return json({ success: true, message: 'Superadmin account created. You can now log in at /admin.' });
}

async function handleLogin(request, env) {
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const rlKey = `rl:login:${ip}`;

  // Rate limiting
  const attempts = parseInt(await env.SESSIONS.get(rlKey) || '0', 10);
  if (attempts >= MAX_ATTEMPTS) {
    return json({ success: false, error: 'Too many failed attempts. Try again in 15 minutes.' }, 429);
  }

  let body;
  try { body = await request.json(); } catch { return json({ success: false, error: 'Invalid JSON' }, 400); }

  const { username, password } = body ?? {};
  if (!username || !password) return json({ success: false, error: 'Username and password required' }, 400);

  const admin = await env.DB.prepare('SELECT * FROM admin_users WHERE username = ?').bind(username).first();
  const hash = admin ? await pbkdf2Hash(password, admin.salt) : null;

  if (!admin || hash !== admin.password_hash) {
    await env.SESSIONS.put(rlKey, String(attempts + 1), { expirationTtl: RATE_WINDOW });
    return json({ success: false, error: 'Invalid credentials' }, 401);
  }

  await env.SESSIONS.delete(rlKey);
  await env.DB.prepare('UPDATE admin_users SET last_login = ? WHERE id = ?')
    .bind(new Date().toISOString(), admin.id).run();

  const token = await createSession(env, admin, ip);
  await auditLog(env, { admin_id: admin.id, username: admin.username, ip }, 'LOGIN', 'admin_users', admin.id);

  return new Response(JSON.stringify({ success: true, data: { username: admin.username, role: admin.role } }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Set-Cookie': setCookieHeader(token)
    }
  });
}

async function handleLogout(request, env) {
  const sess = await verifySession(request, env);
  const token = readSessionCookie(request);
  if (token) await env.SESSIONS.delete(`sess:${token}`);
  if (sess) await auditLog(env, sess, 'LOGOUT', 'admin_users', sess.admin_id);

  return new Response(JSON.stringify({ success: true }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Set-Cookie': setCookieHeader('', 0)
    }
  });
}

export { pbkdf2Hash, randomHex };
