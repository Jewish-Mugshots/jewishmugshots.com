-- ─────────────────────────────────────────────────────────────────────────────
-- JewishMugshots.com — D1 Schema
-- Run: wrangler d1 execute jewishmugshots --remote --file=schema.sql
-- ─────────────────────────────────────────────────────────────────────────────

-- Vlog posts — one row per individual featured
CREATE TABLE IF NOT EXISTS posts (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT    NOT NULL,
  height      TEXT,
  weight      TEXT,
  state       TEXT    NOT NULL,
  county      TEXT    NOT NULL,
  city        TEXT,
  description TEXT,
  notes       TEXT,
  source_url  TEXT,
  published   INTEGER NOT NULL DEFAULT 1,
  created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Individual booking records per person
CREATE TABLE IF NOT EXISTS bookings (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id          INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  booking_ref      TEXT,                        -- e.g. "15-241266"
  booking_date     TEXT,                        -- ISO "2024-06-21"
  age_at_booking   INTEGER,
  sort_order       INTEGER NOT NULL DEFAULT 0,
  created_at       TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Charges per booking
CREATE TABLE IF NOT EXISTS charges (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  booking_id         INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  charge_code        TEXT,
  charge_description TEXT    NOT NULL,
  sort_order         INTEGER NOT NULL DEFAULT 0
);

-- Mugshot images stored in R2; multiple per person across bookings
CREATE TABLE IF NOT EXISTS post_images (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id     INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  booking_id  INTEGER REFERENCES bookings(id) ON DELETE SET NULL,
  image_key   TEXT    NOT NULL,                -- R2 object key
  sort_order  INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Admin users
CREATE TABLE IF NOT EXISTS admin_users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  username      TEXT    NOT NULL UNIQUE,
  password_hash TEXT    NOT NULL,
  salt          TEXT    NOT NULL,
  role          TEXT    NOT NULL DEFAULT 'admin',  -- 'superadmin' | 'admin'
  created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
  last_login    TEXT
);

-- Every admin action is logged here
CREATE TABLE IF NOT EXISTS audit_log (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  admin_id       INTEGER,
  admin_username TEXT,
  action         TEXT    NOT NULL,   -- CREATE | UPDATE | DELETE | LOGIN | LOGOUT | IMPORT
  resource       TEXT,               -- posts | bookings | charges | admin_users
  resource_id    INTEGER,
  ip_address     TEXT,
  details        TEXT,               -- JSON payload summary
  created_at     TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Every HTTP request (kept 30 days; purged via admin)
CREATE TABLE IF NOT EXISTS access_log (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  ip_address  TEXT,
  country     TEXT,
  path        TEXT,
  method      TEXT,
  status_code INTEGER,
  user_agent  TEXT,
  referer     TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ── Indexes ───────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_posts_state       ON posts(state);
CREATE INDEX IF NOT EXISTS idx_posts_county      ON posts(state, county);
CREATE INDEX IF NOT EXISTS idx_posts_name        ON posts(name);
CREATE INDEX IF NOT EXISTS idx_posts_published   ON posts(published);
CREATE INDEX IF NOT EXISTS idx_bookings_post     ON bookings(post_id);
CREATE INDEX IF NOT EXISTS idx_charges_booking   ON charges(booking_id);
CREATE INDEX IF NOT EXISTS idx_images_post       ON post_images(post_id);
CREATE INDEX IF NOT EXISTS idx_audit_created     ON audit_log(created_at);
CREATE INDEX IF NOT EXISTS idx_access_created    ON access_log(created_at);
CREATE INDEX IF NOT EXISTS idx_access_ip         ON access_log(ip_address);
