import postgres from 'postgres';

const globalForDb = globalThis;

export const sql = globalForDb.__house3dSql ?? postgres(process.env.DATABASE_URL, {
  max: 5,
  onnotice: () => {},
  idle_timeout: 20,
  ssl: /localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL || '') ? false : 'require'
});
if (process.env.NODE_ENV !== 'production') globalForDb.__house3dSql = sql;

export const SCHEMA = `
CREATE TABLE IF NOT EXISTS products (
  id            SERIAL PRIMARY KEY,
  slug          TEXT UNIQUE NOT NULL,
  name          TEXT NOT NULL,
  category      TEXT NOT NULL DEFAULT 'filamento',
  description   TEXT NOT NULL DEFAULT '',
  price_cents   INTEGER NOT NULL,
  old_price_cents INTEGER,
  stock         INTEGER NOT NULL DEFAULT 0,
  weight_g      INTEGER NOT NULL DEFAULT 1000,
  length_cm     INTEGER NOT NULL DEFAULT 20,
  width_cm      INTEGER NOT NULL DEFAULT 20,
  height_cm     INTEGER NOT NULL DEFAULT 10,
  images        JSONB NOT NULL DEFAULT '[]',
  color         TEXT NOT NULL DEFAULT '#ff6a13',
  badge         TEXT NOT NULL DEFAULT '',
  featured      BOOLEAN NOT NULL DEFAULT false,
  active        BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS orders (
  id             SERIAL PRIMARY KEY,
  customer       JSONB NOT NULL,
  items          JSONB NOT NULL,
  shipping       JSONB,
  subtotal_cents INTEGER NOT NULL,
  shipping_cents INTEGER NOT NULL DEFAULT 0,
  total_cents    INTEGER NOT NULL,
  payment        TEXT NOT NULL DEFAULT 'pix',
  status         TEXT NOT NULL DEFAULT 'novo',
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS subscribers (
  email      TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
`;

let ready;
export function ensureSchema() {
  ready ??= sql.unsafe(SCHEMA).catch(e => { ready = undefined; throw e; });
  return ready;
}
