// Public read-only API

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

function err(msg, status = 400) {
  return json({ success: false, error: msg }, status);
}

export async function handlePublicAPI(request, env) {
  const url = new URL(request.url);
  const p = url.pathname;

  try {
    if (p === '/api/stats') return getStats(env);
    if (p === '/api/states') return getStates(env);
    if (p === '/api/counties') return getCounties(url, env);
    if (p === '/api/mugshots' || p === '/api/posts') return listPosts(url, env);
    if (p.match(/^\/api\/(mugshots|posts)\/(\d+)$/)) {
      const id = parseInt(p.split('/').pop());
      return getPost(id, env);
    }
    return err('Not found', 404);
  } catch (e) {
    console.error('Public API error:', e);
    return err('Internal server error', 500);
  }
}

async function getStats(env) {
  const total  = await env.DB.prepare('SELECT COUNT(*) AS n FROM posts WHERE published=1').first();
  const states = await env.DB.prepare('SELECT COUNT(DISTINCT state) AS n FROM posts WHERE published=1').first();
  const recent = await env.DB.prepare(
    'SELECT COUNT(*) AS n FROM posts WHERE published=1 AND created_at >= datetime("now","-7 days")'
  ).first();
  return json({ success: true, data: { total: total.n, states: states.n, recent_7d: recent.n } });
}

async function getStates(env) {
  const rows = await env.DB.prepare(
    `SELECT state, COUNT(*) AS total
     FROM posts WHERE published=1
     GROUP BY state ORDER BY state`
  ).all();
  return json({ success: true, data: rows.results });
}

async function getCounties(url, env) {
  const state = url.searchParams.get('state');
  if (!state) return err('state param required');
  const rows = await env.DB.prepare(
    `SELECT county, COUNT(*) AS total
     FROM posts WHERE published=1 AND state=?
     GROUP BY county ORDER BY county`
  ).bind(state).all();
  return json({ success: true, data: rows.results });
}

async function listPosts(url, env) {
  const sp     = url.searchParams;
  const page   = Math.max(1, parseInt(sp.get('page') || '1', 10));
  const limit  = Math.min(50, Math.max(1, parseInt(sp.get('limit') || '24', 10)));
  const offset = (page - 1) * limit;

  const state   = sp.get('state') || '';
  const county  = sp.get('county') || '';
  const q       = sp.get('q') || '';
  const sortBy  = ['created_at', 'name', 'booking_date'].includes(sp.get('sort')) ? sp.get('sort') : 'created_at';
  const order   = sp.get('order') === 'asc' ? 'ASC' : 'DESC';

  let where = ['p.published = 1'];
  const binds = [];

  if (state)  { where.push('p.state = ?');               binds.push(state); }
  if (county) { where.push('p.county = ?');              binds.push(county); }
  if (q)      { where.push('p.name LIKE ?');             binds.push(`%${q}%`); }

  const whereSQL = where.join(' AND ');
  const orderCol = sortBy === 'booking_date'
    ? '(SELECT MAX(b.booking_date) FROM bookings b WHERE b.post_id = p.id)'
    : `p.${sortBy}`;

  const countRow = await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM posts p WHERE ${whereSQL}`
  ).bind(...binds).first();

  const rows = await env.DB.prepare(
    `SELECT p.id, p.name, p.height, p.weight, p.state, p.county, p.city, p.created_at,
            (SELECT i.image_key FROM post_images i WHERE i.post_id=p.id ORDER BY i.sort_order LIMIT 1) AS cover_image,
            (SELECT COUNT(*) FROM bookings b WHERE b.post_id=p.id) AS booking_count,
            (SELECT MAX(b.booking_date) FROM bookings b WHERE b.post_id=p.id) AS latest_booking,
            (SELECT GROUP_CONCAT(c.charge_description, ' | ')
             FROM charges c JOIN bookings b ON c.booking_id=b.id
             WHERE b.post_id=p.id ORDER BY b.sort_order, c.sort_order LIMIT 3) AS charge_preview
     FROM posts p
     WHERE ${whereSQL}
     ORDER BY ${orderCol} ${order}
     LIMIT ? OFFSET ?`
  ).bind(...binds, limit, offset).all();

  return json({
    success: true,
    data: {
      posts: rows.results,
      pagination: { page, limit, total: countRow.n, pages: Math.ceil(countRow.n / limit) }
    }
  });
}

async function getPost(id, env) {
  const post = await env.DB.prepare('SELECT * FROM posts WHERE id=? AND published=1').bind(id).first();
  if (!post) return err('Not found', 404);

  const bookings = await env.DB.prepare(
    'SELECT * FROM bookings WHERE post_id=? ORDER BY sort_order, booking_date'
  ).bind(id).all();

  for (const bk of bookings.results) {
    const ch = await env.DB.prepare(
      'SELECT * FROM charges WHERE booking_id=? ORDER BY sort_order'
    ).bind(bk.id).all();
    bk.charges = ch.results;
  }

  const images = await env.DB.prepare(
    'SELECT * FROM post_images WHERE post_id=? ORDER BY sort_order'
  ).bind(id).all();

  return json({ success: true, data: { ...post, bookings: bookings.results, images: images.results } });
}
