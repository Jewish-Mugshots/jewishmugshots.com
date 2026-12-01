// Idempotent image backfill.
// Fetches mugshot photos from recentlybooked.com (tries .webp first,
// falls back to .jpg for older bookings) and uploads them to R2,
// linking post_images rows to the correct post and booking.
//
// Only processes bookings that don't already have an image row, so
// it's safe to call repeatedly.

const EXT_ATTEMPTS = [
  { ext: 'webp', contentType: 'image/webp' },
  { ext: 'jpg',  contentType: 'image/jpeg' },
];

export async function handleSeedImages(request, env) {
  const bookings = await env.DB.prepare(
    `SELECT b.id AS booking_id, b.post_id, b.booking_ref, b.sort_order, p.source_url
       FROM bookings b
       JOIN posts p ON p.id = b.post_id
       LEFT JOIN post_images i ON i.booking_id = b.id
      WHERE p.source_url LIKE 'https://recentlybooked.com/%'
        AND i.id IS NULL
      ORDER BY b.post_id, b.sort_order`
  ).all();

  if (!bookings.results.length) {
    return json({ success: true, seeded: 0, note: 'All bookings already have images.' });
  }

  const results = [];
  for (const b of bookings.results) {
    // Derive county code from the source URL's slug: "...~{code}_{booking_ref}"
    const m = (b.source_url || '').match(/~(\d+)_/);
    const countyCode = m ? m[1] : null;
    if (!countyCode) {
      results.push({ booking_ref: b.booking_ref, status: 'no-county-code' });
      continue;
    }
    let fetched = null;
    const attempted = [];
    for (const { ext, contentType } of EXT_ATTEMPTS) {
      const srcUrl = `https://recentlybooked.com/images/${countyCode}/${b.booking_ref}.${ext}`;
      try {
        const res = await fetch(srcUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; JewishMugshots/1.0)',
            'Accept': 'image/webp,image/jpeg,image/*',
            'Referer': 'https://recentlybooked.com/'
          }
        });
        attempted.push({ ext, http: res.status });
        if (!res.ok) continue;
        const bytes = await res.arrayBuffer();
        if (bytes.byteLength < 100) continue;
        fetched = { bytes, ext, contentType };
        break;
      } catch (err) {
        attempted.push({ ext, error: String(err) });
      }
    }
    if (!fetched) {
      results.push({ booking_ref: b.booking_ref, status: 'fetch-failed', attempted });
      continue;
    }
    const r2Key = `posts/${b.post_id}/${b.booking_ref}.${fetched.ext}`;
    try {
      await env.MEDIA.put(r2Key, fetched.bytes, { httpMetadata: { contentType: fetched.contentType } });
      await env.DB.prepare(
        'INSERT INTO post_images (post_id, booking_id, image_key, sort_order) VALUES (?,?,?,?)'
      ).bind(b.post_id, b.booking_id, r2Key, b.sort_order).run();
      results.push({ booking_ref: b.booking_ref, status: 'ok', key: r2Key, bytes: fetched.bytes.byteLength });
    } catch (err) {
      results.push({ booking_ref: b.booking_ref, status: 'error', error: String(err) });
    }
  }

  return json({ success: true, seeded: results.filter(r => r.status === 'ok').length, results });
}

// Bootstrap image upload: accepts a multipart upload for a given post_id,
// writes to R2, and inserts a post_images row. Only allowed when that post
// currently has zero post_images rows (so each post can be seeded exactly
// once via this endpoint).
export async function handleSeedUpload(request, env) {
  if (request.method !== 'POST') return json({ success: false, error: 'POST only' }, 405);

  let formData;
  try { formData = await request.formData(); }
  catch { return json({ success: false, error: 'Could not parse form data' }, 400); }

  const postId    = parseInt(formData.get('post_id'));
  const bookingId = formData.get('booking_id') ? parseInt(formData.get('booking_id')) : null;
  const file      = formData.get('image');

  if (!postId)                     return json({ success: false, error: 'post_id required' }, 400);
  if (!file || !(file instanceof File)) return json({ success: false, error: 'image field required' }, 400);

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (!allowedTypes.includes(file.type))
    return json({ success: false, error: `Unsupported type: ${file.type}` }, 400);
  if (file.size > 5 * 1024 * 1024)
    return json({ success: false, error: 'Max 5MB' }, 400);

  const post = await env.DB.prepare('SELECT id FROM posts WHERE id=?').bind(postId).first();
  if (!post) return json({ success: false, error: 'Post not found' }, 404);

  // Self-disable: refuse if this specific booking already has an image,
  // or (when booking_id isn't given) if the post already has any image.
  const gateSql = bookingId
    ? 'SELECT COUNT(*) AS c FROM post_images WHERE booking_id=?'
    : 'SELECT COUNT(*) AS c FROM post_images WHERE post_id=? AND booking_id IS NULL';
  const gateArg = bookingId || postId;
  const existing = await env.DB.prepare(gateSql).bind(gateArg).first();
  if ((existing?.c || 0) > 0)
    return json({ success: false, error: 'Already has an image for that booking/post; use admin API' }, 409);

  const ext  = file.type.split('/')[1].replace('jpeg', 'jpg');
  const hex  = crypto.getRandomValues(new Uint8Array(8));
  const slug = Array.from(hex).map(b => b.toString(16).padStart(2, '0')).join('');
  const key  = `posts/${postId}/${slug}.${ext}`;

  await env.MEDIA.put(key, file.stream(), { httpMetadata: { contentType: file.type } });

  const sortRow = await env.DB.prepare(
    'SELECT MAX(sort_order) AS m FROM post_images WHERE post_id=?'
  ).bind(postId).first();
  const sortOrder = (sortRow?.m ?? -1) + 1;

  const { meta: { last_row_id: imgId } } = await env.DB.prepare(
    'INSERT INTO post_images (post_id, booking_id, image_key, sort_order) VALUES (?,?,?,?)'
  ).bind(postId, bookingId, key, sortOrder).run();

  return json({ success: true, data: { id: imgId, image_key: key, url: `/media/${key}` } }, 201);
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}
