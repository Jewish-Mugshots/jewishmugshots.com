// Admin API — all routes require a verified session passed in from index.js
import { auditLog, randomHex } from '../auth.js';

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}
function err(msg, status = 400) { return json({ success: false, error: msg }, status); }

export async function handleAdminAPI(request, env, session) {
  const url    = new URL(request.url);
  const p      = url.pathname;
  const method = request.method;

  try {
    // Stats
    if (p === '/api/admin/stats' && method === 'GET') return adminStats(env);

    // Posts CRUD
    if (p === '/api/admin/posts' && method === 'GET')    return adminListPosts(url, env);
    if (p === '/api/admin/posts' && method === 'POST')   return adminCreatePost(request, env, session);
    if (p.match(/^\/api\/admin\/posts\/\d+$/) && method === 'GET')    return adminGetPost(p, env);
    if (p.match(/^\/api\/admin\/posts\/\d+$/) && method === 'PUT')    return adminUpdatePost(p, request, env, session);
    if (p.match(/^\/api\/admin\/posts\/\d+$/) && method === 'DELETE') return adminDeletePost(p, env, session);

    // Image upload
    if (p.match(/^\/api\/admin\/posts\/\d+\/image$/) && method === 'POST') return uploadImage(p, request, env, session);
    if (p.match(/^\/api\/admin\/images\/\d+$/) && method === 'DELETE')     return deleteImage(p, env, session);

    // Bulk import
    if (p === '/api/admin/import' && method === 'POST') return bulkImport(request, env, session);

    // Logs
    if (p === '/api/admin/logs/audit' && method === 'GET')  return auditLogs(url, env);
    if (p === '/api/admin/logs/access' && method === 'GET') return accessLogs(url, env);
    if (p === '/api/admin/logs/access' && method === 'DELETE') {
      if (session.role !== 'superadmin') return err('Forbidden', 403);
      return purgeAccessLogs(url, env, session);
    }

    // Admin user management (superadmin only)
    if (p === '/api/admin/admins' && method === 'GET')    return listAdmins(env, session);
    if (p === '/api/admin/admins' && method === 'POST')   return createAdmin(request, env, session);
    if (p.match(/^\/api\/admin\/admins\/\d+$/) && method === 'DELETE') return deleteAdmin(p, env, session);
    if (p === '/api/admin/admins/change-password' && method === 'POST') return changePassword(request, env, session);

    return err('Not found', 404);
  } catch (e) {
    console.error('Admin API error:', e);
    return err('Internal server error: ' + e.message, 500);
  }
}

// ── Stats ─────────────────────────────────────────────────────────────────────

async function adminStats(env) {
  const [total, pub, states, today, admins, auditRecent] = await Promise.all([
    env.DB.prepare('SELECT COUNT(*) AS n FROM posts').first(),
    env.DB.prepare('SELECT COUNT(*) AS n FROM posts WHERE published=1').first(),
    env.DB.prepare('SELECT COUNT(DISTINCT state) AS n FROM posts').first(),
    env.DB.prepare('SELECT COUNT(*) AS n FROM posts WHERE created_at >= datetime("now","start of day")').first(),
    env.DB.prepare('SELECT COUNT(*) AS n FROM admin_users').first(),
    env.DB.prepare('SELECT * FROM audit_log ORDER BY created_at DESC LIMIT 10').all(),
  ]);
  return json({ success: true, data: {
    total_posts: total.n, published: pub.n, states: states.n,
    added_today: today.n, admins: admins.n, recent_activity: auditRecent.results
  }});
}

// ── Posts ─────────────────────────────────────────────────────────────────────

async function adminListPosts(url, env) {
  const sp     = url.searchParams;
  const page   = Math.max(1, parseInt(sp.get('page') || '1', 10));
  const limit  = Math.min(100, Math.max(1, parseInt(sp.get('limit') || '50', 10)));
  const offset = (page - 1) * limit;
  const q      = sp.get('q') || '';
  const state  = sp.get('state') || '';
  const county = sp.get('county') || '';

  let where = ['1=1'], binds = [];
  if (q)      { where.push('name LIKE ?');   binds.push(`%${q}%`); }
  if (state)  { where.push('state = ?');     binds.push(state); }
  if (county) { where.push('county = ?');    binds.push(county); }
  const sql = where.join(' AND ');

  const [cnt, rows] = await Promise.all([
    env.DB.prepare(`SELECT COUNT(*) AS n FROM posts WHERE ${sql}`).bind(...binds).first(),
    env.DB.prepare(`SELECT * FROM posts WHERE ${sql} ORDER BY created_at DESC LIMIT ? OFFSET ?`)
      .bind(...binds, limit, offset).all()
  ]);
  return json({ success: true, data: { posts: rows.results, pagination: { page, limit, total: cnt.n, pages: Math.ceil(cnt.n / limit) } } });
}

async function adminGetPost(p, env) {
  const id   = parseInt(p.split('/').pop());
  const post = await env.DB.prepare('SELECT * FROM posts WHERE id=?').bind(id).first();
  if (!post) return err('Not found', 404);

  const bookings = await env.DB.prepare('SELECT * FROM bookings WHERE post_id=? ORDER BY sort_order').bind(id).all();
  for (const bk of bookings.results) {
    const ch = await env.DB.prepare('SELECT * FROM charges WHERE booking_id=? ORDER BY sort_order').bind(bk.id).all();
    bk.charges = ch.results;
  }
  const images = await env.DB.prepare('SELECT * FROM post_images WHERE post_id=? ORDER BY sort_order').bind(id).all();
  return json({ success: true, data: { ...post, bookings: bookings.results, images: images.results } });
}

async function adminCreatePost(request, env, session) {
  let body;
  try { body = await request.json(); } catch { return err('Invalid JSON'); }

  const { name, height, weight, state, county, city, description, notes, source_url, published = 1, bookings = [] } = body;
  if (!name?.trim() || !state?.trim() || !county?.trim()) return err('name, state, county required');

  const { meta: { last_row_id: postId } } = await env.DB.prepare(
    `INSERT INTO posts (name,height,weight,state,county,city,description,notes,source_url,published)
     VALUES (?,?,?,?,?,?,?,?,?,?)`
  ).bind(name.trim(), height||null, weight||null, state.trim(), county.trim(), city||null,
         description||null, notes||null, source_url||null, published ? 1 : 0).run();

  // Insert bookings + charges
  for (let bi = 0; bi < bookings.length; bi++) {
    const bk = bookings[bi];
    const { meta: { last_row_id: bkId } } = await env.DB.prepare(
      'INSERT INTO bookings (post_id,booking_ref,booking_date,age_at_booking,sort_order) VALUES (?,?,?,?,?)'
    ).bind(postId, bk.booking_ref||null, bk.booking_date||null, bk.age_at_booking||null, bi).run();

    for (let ci = 0; ci < (bk.charges||[]).length; ci++) {
      const ch = bk.charges[ci];
      await env.DB.prepare(
        'INSERT INTO charges (booking_id,charge_code,charge_description,sort_order) VALUES (?,?,?,?)'
      ).bind(bkId, ch.charge_code||null, ch.charge_description, ci).run();
    }
  }

  await auditLog(env, session, 'CREATE', 'posts', postId, `Created post: ${name}`);
  return json({ success: true, data: { id: postId } }, 201);
}

async function adminUpdatePost(p, request, env, session) {
  const id = parseInt(p.split('/').pop());
  const existing = await env.DB.prepare('SELECT id FROM posts WHERE id=?').bind(id).first();
  if (!existing) return err('Not found', 404);

  let body;
  try { body = await request.json(); } catch { return err('Invalid JSON'); }

  const { name, height, weight, state, county, city, description, notes, source_url, published, bookings } = body;

  if (name || state || county || height !== undefined || weight !== undefined ||
      city !== undefined || description !== undefined || notes !== undefined ||
      source_url !== undefined || published !== undefined) {
    await env.DB.prepare(
      `UPDATE posts SET name=COALESCE(?,name), height=COALESCE(?,height), weight=COALESCE(?,weight),
       state=COALESCE(?,state), county=COALESCE(?,county), city=COALESCE(?,city),
       description=COALESCE(?,description), notes=COALESCE(?,notes),
       source_url=COALESCE(?,source_url),
       published=CASE WHEN ? IS NOT NULL THEN ? ELSE published END,
       updated_at=datetime('now') WHERE id=?`
    ).bind(name||null, height||null, weight||null, state||null, county||null, city||null,
           description||null, notes||null, source_url||null,
           published !== undefined ? 1 : null, published ? 1 : 0, id).run();
  }

  // Replace bookings if provided
  if (Array.isArray(bookings)) {
    // Delete existing
    const oldBks = await env.DB.prepare('SELECT id FROM bookings WHERE post_id=?').bind(id).all();
    for (const ob of oldBks.results) {
      await env.DB.prepare('DELETE FROM charges WHERE booking_id=?').bind(ob.id).run();
    }
    await env.DB.prepare('DELETE FROM bookings WHERE post_id=?').bind(id).run();

    for (let bi = 0; bi < bookings.length; bi++) {
      const bk = bookings[bi];
      const { meta: { last_row_id: bkId } } = await env.DB.prepare(
        'INSERT INTO bookings (post_id,booking_ref,booking_date,age_at_booking,sort_order) VALUES (?,?,?,?,?)'
      ).bind(id, bk.booking_ref||null, bk.booking_date||null, bk.age_at_booking||null, bi).run();

      for (let ci = 0; ci < (bk.charges||[]).length; ci++) {
        const ch = bk.charges[ci];
        await env.DB.prepare(
          'INSERT INTO charges (booking_id,charge_code,charge_description,sort_order) VALUES (?,?,?,?)'
        ).bind(bkId, ch.charge_code||null, ch.charge_description, ci).run();
      }
    }
  }

  await auditLog(env, session, 'UPDATE', 'posts', id, `Updated post id=${id}`);
  return json({ success: true });
}

async function adminDeletePost(p, env, session) {
  const id = parseInt(p.split('/').pop());

  // Delete R2 images first
  const images = await env.DB.prepare('SELECT image_key FROM post_images WHERE post_id=?').bind(id).all();
  for (const img of images.results) {
    try { await env.MEDIA.delete(img.image_key); } catch { /* non-fatal */ }
  }

  await env.DB.prepare('DELETE FROM posts WHERE id=?').bind(id).run();
  await auditLog(env, session, 'DELETE', 'posts', id, `Deleted post id=${id}`);
  return json({ success: true });
}

// ── Images ────────────────────────────────────────────────────────────────────

async function uploadImage(p, request, env, session) {
  const postId = parseInt(p.split('/')[4]);
  const post   = await env.DB.prepare('SELECT id FROM posts WHERE id=?').bind(postId).first();
  if (!post) return err('Post not found', 404);

  const ct = request.headers.get('Content-Type') || '';
  if (!ct.includes('multipart/form-data')) return err('multipart/form-data required');

  let formData;
  try { formData = await request.formData(); } catch { return err('Could not parse form data'); }

  const file = formData.get('image');
  if (!file || !(file instanceof File)) return err('image field required');

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (!allowedTypes.includes(file.type)) return err('Only JPEG, PNG, WebP, GIF allowed');
  if (file.size > 5 * 1024 * 1024) return err('Max image size is 5MB');

  const ext       = file.type.split('/')[1].replace('jpeg', 'jpg');
  const key       = `posts/${postId}/${randomHex(8)}.${ext}`;
  const bookingId = formData.get('booking_id') ? parseInt(formData.get('booking_id')) : null;

  await env.MEDIA.put(key, file.stream(), {
    httpMetadata: { contentType: file.type },
    customMetadata: { postId: String(postId) }
  });

  const sortRow = await env.DB.prepare('SELECT MAX(sort_order) AS m FROM post_images WHERE post_id=?').bind(postId).first();
  const sortOrder = (sortRow.m ?? -1) + 1;

  const { meta: { last_row_id: imgId } } = await env.DB.prepare(
    'INSERT INTO post_images (post_id, booking_id, image_key, sort_order) VALUES (?,?,?,?)'
  ).bind(postId, bookingId, key, sortOrder).run();

  await auditLog(env, session, 'UPLOAD', 'post_images', imgId, `Uploaded ${key}`);
  return json({ success: true, data: { id: imgId, image_key: key, url: `/media/${key}` } }, 201);
}

async function deleteImage(p, env, session) {
  const imgId = parseInt(p.split('/').pop());
  const img   = await env.DB.prepare('SELECT * FROM post_images WHERE id=?').bind(imgId).first();
  if (!img) return err('Image not found', 404);

  try { await env.MEDIA.delete(img.image_key); } catch { /* non-fatal */ }
  await env.DB.prepare('DELETE FROM post_images WHERE id=?').bind(imgId).run();
  await auditLog(env, session, 'DELETE', 'post_images', imgId, `Deleted ${img.image_key}`);
  return json({ success: true });
}

// ── Bulk import ───────────────────────────────────────────────────────────────

async function bulkImport(request, env, session) {
  let rows;
  try { rows = await request.json(); } catch { return err('Expected JSON array'); }
  if (!Array.isArray(rows)) return err('Expected JSON array');

  const created = [], failed = [];
  for (const row of rows) {
    try {
      const { name, state, county } = row;
      if (!name || !state || !county) throw new Error('name/state/county required');

      const { meta: { last_row_id: postId } } = await env.DB.prepare(
        `INSERT INTO posts (name,height,weight,state,county,city,description,notes,source_url,published)
         VALUES (?,?,?,?,?,?,?,?,?,1)`
      ).bind(name, row.height||null, row.weight||null, state, county,
             row.city||null, row.description||null, row.notes||null, row.source_url||null).run();

      for (let bi = 0; bi < (row.bookings||[]).length; bi++) {
        const bk = row.bookings[bi];
        const { meta: { last_row_id: bkId } } = await env.DB.prepare(
          'INSERT INTO bookings (post_id,booking_ref,booking_date,age_at_booking,sort_order) VALUES (?,?,?,?,?)'
        ).bind(postId, bk.booking_ref||null, bk.booking_date||null, bk.age_at_booking||null, bi).run();
        for (let ci = 0; ci < (bk.charges||[]).length; ci++) {
          const ch = bk.charges[ci];
          await env.DB.prepare(
            'INSERT INTO charges (booking_id,charge_code,charge_description,sort_order) VALUES (?,?,?,?)'
          ).bind(bkId, ch.charge_code||null, ch.charge_description, ci).run();
        }
      }
      created.push({ id: postId, name });
    } catch (e) {
      failed.push({ name: row.name, error: e.message });
    }
  }

  await auditLog(env, session, 'IMPORT', 'posts', null, `Imported ${created.length} posts, ${failed.length} failed`);
  return json({ success: true, data: { created: created.length, failed: failed.length, errors: failed } });
}

// ── Logs ──────────────────────────────────────────────────────────────────────

async function auditLogs(url, env) {
  const sp     = url.searchParams;
  const page   = Math.max(1, parseInt(sp.get('page') || '1', 10));
  const limit  = Math.min(200, parseInt(sp.get('limit') || '50', 10));
  const offset = (page - 1) * limit;
  const rows   = await env.DB.prepare(
    'SELECT * FROM audit_log ORDER BY created_at DESC LIMIT ? OFFSET ?'
  ).bind(limit, offset).all();
  const cnt = await env.DB.prepare('SELECT COUNT(*) AS n FROM audit_log').first();
  return json({ success: true, data: { logs: rows.results, total: cnt.n } });
}

async function accessLogs(url, env) {
  const sp     = url.searchParams;
  const page   = Math.max(1, parseInt(sp.get('page') || '1', 10));
  const limit  = Math.min(200, parseInt(sp.get('limit') || '50', 10));
  const offset = (page - 1) * limit;
  const rows   = await env.DB.prepare(
    'SELECT * FROM access_log ORDER BY created_at DESC LIMIT ? OFFSET ?'
  ).bind(limit, offset).all();
  const cnt = await env.DB.prepare('SELECT COUNT(*) AS n FROM access_log').first();
  return json({ success: true, data: { logs: rows.results, total: cnt.n } });
}

async function purgeAccessLogs(url, env, session) {
  const days = parseInt(url.searchParams.get('days') || '30', 10);
  await env.DB.prepare(
    `DELETE FROM access_log WHERE created_at < datetime('now', '-${days} days')`
  ).run();
  await auditLog(env, session, 'DELETE', 'access_log', null, `Purged logs older than ${days} days`);
  return json({ success: true, message: `Deleted access logs older than ${days} days` });
}

// ── Admin user management ─────────────────────────────────────────────────────

async function listAdmins(env, session) {
  if (session.role !== 'superadmin') return err('Forbidden', 403);
  const rows = await env.DB.prepare(
    'SELECT id, username, role, created_at, last_login FROM admin_users ORDER BY id'
  ).all();
  return json({ success: true, data: rows.results });
}

async function createAdmin(request, env, session) {
  if (session.role !== 'superadmin') return err('Forbidden', 403);
  let body;
  try { body = await request.json(); } catch { return err('Invalid JSON'); }

  const { username, password, role = 'admin' } = body ?? {};
  if (!username || !password || password.length < 10) return err('username required; password ≥ 10 chars');

  const existing = await env.DB.prepare('SELECT id FROM admin_users WHERE username=?').bind(username).first();
  if (existing) return err('Username already taken', 409);

  const { randomHex: rh, pbkdf2Hash: ph } = await import('../auth.js');
  const salt = rh(16);
  const hash = await ph(password, salt);

  const { meta: { last_row_id: adminId } } = await env.DB.prepare(
    'INSERT INTO admin_users (username, password_hash, salt, role) VALUES (?,?,?,?)'
  ).bind(username.trim(), hash, salt, role === 'superadmin' ? 'superadmin' : 'admin').run();

  await auditLog(env, session, 'CREATE', 'admin_users', adminId, `Created admin: ${username}`);
  return json({ success: true, data: { id: adminId, username } }, 201);
}

async function deleteAdmin(p, env, session) {
  if (session.role !== 'superadmin') return err('Forbidden', 403);
  const id = parseInt(p.split('/').pop());
  if (id === session.admin_id) return err('Cannot delete your own account');
  await env.DB.prepare('DELETE FROM admin_users WHERE id=?').bind(id).run();
  await auditLog(env, session, 'DELETE', 'admin_users', id, `Deleted admin id=${id}`);
  return json({ success: true });
}

async function changePassword(request, env, session) {
  let body;
  try { body = await request.json(); } catch { return err('Invalid JSON'); }

  const { current_password, new_password } = body ?? {};
  if (!current_password || !new_password || new_password.length < 10) {
    return err('current_password and new_password (≥ 10 chars) required');
  }

  const admin = await env.DB.prepare('SELECT * FROM admin_users WHERE id=?').bind(session.admin_id).first();
  const { pbkdf2Hash: ph, randomHex: rh } = await import('../auth.js');
  const currentHash = await ph(current_password, admin.salt);
  if (currentHash !== admin.password_hash) return err('Current password incorrect', 401);

  const newSalt = rh(16);
  const newHash = await ph(new_password, newSalt);
  await env.DB.prepare('UPDATE admin_users SET password_hash=?, salt=? WHERE id=?')
    .bind(newHash, newSalt, admin.id).run();

  await auditLog(env, session, 'UPDATE', 'admin_users', admin.id, 'Password changed');
  return json({ success: true, message: 'Password updated' });
}
