// One-shot image seeder.
// Fetches mugshot photos from recentlybooked.com (constructed as
// /images/873/{booking_ref}.webp) and uploads them to R2, linking
// post_images rows to the correct post and booking.
//
// Self-disabling: refuses once post_images already has any rows.

export async function handleSeedImages(request, env) {
  // Self-disable once images exist
  const existing = await env.DB.prepare('SELECT COUNT(*) AS c FROM post_images').first();
  if ((existing?.c || 0) > 0) {
    return json({ success: false, error: 'Images already seeded; endpoint disabled.' }, 409);
  }

  const bookings = await env.DB.prepare(
    `SELECT b.id AS booking_id, b.post_id, b.booking_ref, b.sort_order
       FROM bookings b
       JOIN posts p ON p.id = b.post_id
      WHERE p.source_url LIKE 'https://recentlybooked.com/%'
      ORDER BY b.post_id, b.sort_order`
  ).all();

  const results = [];
  for (const b of bookings.results) {
    const srcUrl = `https://recentlybooked.com/images/873/${b.booking_ref}.webp`;
    const r2Key  = `posts/${b.post_id}/${b.booking_ref}.webp`;
    try {
      const res = await fetch(srcUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; JewishMugshots/1.0)',
          'Accept': 'image/webp,image/*',
          'Referer': 'https://recentlybooked.com/'
        }
      });
      if (!res.ok) {
        results.push({ booking_ref: b.booking_ref, status: 'fetch-failed', http: res.status });
        continue;
      }
      const bytes = await res.arrayBuffer();
      if (bytes.byteLength < 100) {
        results.push({ booking_ref: b.booking_ref, status: 'empty', bytes: bytes.byteLength });
        continue;
      }
      await env.MEDIA.put(r2Key, bytes, { httpMetadata: { contentType: 'image/webp' } });
      await env.DB.prepare(
        'INSERT INTO post_images (post_id, booking_id, image_key, sort_order) VALUES (?,?,?,?)'
      ).bind(b.post_id, b.booking_id, r2Key, b.sort_order).run();
      results.push({ booking_ref: b.booking_ref, status: 'ok', key: r2Key, bytes: bytes.byteLength });
    } catch (err) {
      results.push({ booking_ref: b.booking_ref, status: 'error', error: String(err) });
    }
  }

  return json({ success: true, seeded: results.filter(r => r.status === 'ok').length, results });
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}
