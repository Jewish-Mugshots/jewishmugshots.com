// US-only geo guard — uses Cloudflare's request.cf.country (Anycast-resolved, not spoofable)
export function checkGeo(request) {
  const country = request.cf?.country;

  // Allow if country header absent (local dev / Cloudflare internal)
  if (!country) return { allowed: true };
  if (country === 'US') return { allowed: true };

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Access Restricted — JewishMugshots.com</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{background:#0a0a0a;color:#f0f0f0;font-family:system-ui,sans-serif;
       display:flex;align-items:center;justify-content:center;min-height:100vh}
  .box{text-align:center;padding:3rem 2rem;max-width:420px}
  .flag{font-size:4rem;margin-bottom:1.5rem}
  h1{color:#c41e3a;font-size:1.6rem;margin-bottom:1rem}
  p{color:#888;line-height:1.6}
  .country{background:#1a1a1a;border:1px solid #2d2d2d;border-radius:6px;
           display:inline-block;padding:.4rem 1rem;margin-top:1rem;
           font-family:monospace;color:#d4a017}
</style>
</head>
<body>
<div class="box">
  <div class="flag">🇺🇸</div>
  <h1>US Access Only</h1>
  <p>This site is only accessible from within the United States of America.</p>
  <div class="country">Your location: ${country}</div>
</div>
</body>
</html>`;

  return {
    allowed: false,
    response: new Response(html, {
      status: 403,
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Blocked-Country': country }
    })
  };
}
