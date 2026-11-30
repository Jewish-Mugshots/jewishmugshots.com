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

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}
