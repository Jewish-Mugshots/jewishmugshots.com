# Deployment Guide — JewishMugshots.com

## Prerequisites
- Node.js 18+
- Cloudflare account owning `jewishmugshots.com`
- Wrangler CLI: `npm install -g wrangler && wrangler login`

---

## 1. Install dependencies

```bash
npm install
```

---

## 2. Create Cloudflare resources

```bash
# D1 database
wrangler d1 create jewishmugshots
# → Copy the database_id into wrangler.toml

# KV namespace (sessions)
wrangler kv:namespace create SESSIONS
# → Copy the id into wrangler.toml

# R2 bucket (images)
wrangler r2 bucket create jewishmugshots-media
```

Edit `wrangler.toml` and replace both `PLACEHOLDER_*` values.

---

## 3. Set the JWT secret

```bash
wrangler secret put ADMIN_JWT_SECRET
# Paste any long random string (64+ chars) when prompted
```

---

## 4. Initialize the database

```bash
# Remote (production)
npm run db:init:remote

# Local dev only
npm run db:local
```

---

## 5. Deploy

```bash
# Production
npm run deploy

# Local dev server
npm run dev
```

---

## 6. Create the first admin account

After deploying, visit:

```
POST https://jewishmugshots.com/api/auth/setup
Content-Type: application/json

{ "username": "yourname", "password": "yourpassword10chars" }
```

Or use curl:

```bash
curl -X POST https://jewishmugshots.com/api/auth/setup \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"your-secure-password"}'
```

This endpoint is **permanently disabled** once the first admin exists.

---

## 7. Log in

Navigate to `https://jewishmugshots.com/admin` and sign in.

---

## Cloudflare DNS

Point `jewishmugshots.com` to the Worker:

1. Cloudflare Dashboard → Workers & Pages → `jewishmugshots`
2. Settings → Triggers → Add custom domain → `jewishmugshots.com`

---

## R2 CORS (for direct browser access, optional)

In Cloudflare Dashboard → R2 → `jewishmugshots-media` → Settings → CORS:

```json
[{
  "AllowedOrigins": ["https://jewishmugshots.com"],
  "AllowedMethods": ["GET"],
  "MaxAgeSeconds": 86400
}]
```

---

## Bulk import format

The admin import accepts a JSON array:

```json
[
  {
    "name": "Shalom Yosef Mandel",
    "height": "5'8",
    "weight": "190",
    "state": "NJ",
    "county": "Ocean",
    "source_url": "https://recentlybooked.com/nj/ocean/...",
    "bookings": [
      {
        "booking_ref": "15-241266",
        "booking_date": "2024-06-21",
        "age_at_booking": 20,
        "charges": [
          { "charge_code": "2C:20-3A", "charge_description": "THEFT BY UNLAW TAKING-MOVE" },
          { "charge_code": "2C:18-2A(1)", "charge_description": "BURGLARY-ENTER" }
        ]
      }
    ]
  }
]
```

---

## Security notes

- **US-only access** is enforced at the Worker level via `request.cf.country`
- Login is rate-limited to 5 attempts per 15 minutes per IP
- Sessions expire after 24 hours (stored in KV)
- Passwords use PBKDF2 with 100,000 iterations
- All admin actions are logged to `audit_log`
- Access log captures every request with IP, country, path, status
