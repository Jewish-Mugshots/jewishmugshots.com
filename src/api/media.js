// Serve mugshot images from R2 with caching headers

export async function handleMedia(request, env) {
  const url = new URL(request.url);
  // Strip leading /media/
  const key = decodeURIComponent(url.pathname.slice(7));

  if (!key) return new Response('Not found', { status: 404 });

  try {
    const obj = await env.MEDIA.get(key);
    if (!obj) return new Response('Image not found', { status: 404 });

    const contentType = obj.httpMetadata?.contentType || guessMime(key);

    return new Response(obj.body, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'ETag': obj.etag || '',
        'Content-Length': String(obj.size || ''),
      }
    });
  } catch (err) {
    console.error('R2 read error:', err);
    return new Response('Storage error', { status: 500 });
  }
}

function guessMime(key) {
  const ext = key.split('.').pop()?.toLowerCase();
  const map = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif' };
  return map[ext] || 'application/octet-stream';
}
