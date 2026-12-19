import { sql, ensureSchema } from './db';

const COLS = sql`id, slug, name, category, description, price_cents, old_price_cents, stock, weight_g,
  length_cm, width_cm, height_cm, images, color, badge, featured, active, created_at, updated_at`;

export async function listProducts({ all = false } = {}) {
  await ensureSchema();
  return all
    ? sql`SELECT ${COLS} FROM products ORDER BY created_at DESC`
    : sql`SELECT ${COLS} FROM products WHERE active ORDER BY featured DESC, created_at DESC`;
}

export async function getProductBySlug(slug) {
  await ensureSchema();
  const [p] = await sql`SELECT ${COLS} FROM products WHERE slug = ${slug} AND active`;
  return p;
}

export async function getProduct(id) {
  await ensureSchema();
  const [p] = await sql`SELECT ${COLS} FROM products WHERE id = ${id}`;
  return p;
}

export async function getProductsByIds(ids) {
  await ensureSchema();
  if (!ids.length) return [];
  return sql`SELECT ${COLS} FROM products WHERE id = ANY(${ids}) AND active`;
}

// Converte para objetos simples que podem ir para componentes do navegador.
export const toClient = p => ({
  id: p.id, slug: p.slug, name: p.name, category: p.category, price: p.price_cents,
  old: p.old_price_cents, stock: p.stock, image: p.images?.[0] || null, color: p.color, badge: p.badge
});
