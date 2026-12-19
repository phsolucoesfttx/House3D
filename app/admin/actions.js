'use server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { del } from '@vercel/blob';
import { sql, ensureSchema } from '@/lib/db';
import { COOKIE, createSession, checkPassword } from '@/lib/auth';
import { requireAdmin } from '@/lib/admin';
import { CATEGORIES, slugify } from '@/lib/store';

export async function login(_, formData) {
  if (!process.env.ADMIN_PASSWORD) return { error: 'Defina ADMIN_PASSWORD nas variáveis de ambiente.' };
  if (!(await checkPassword(String(formData.get('password') || '')))) {
    await new Promise(r => setTimeout(r, 800));
    return { error: 'Senha incorreta.' };
  }
  const { value, maxAge } = await createSession();
  (await cookies()).set(COOKIE, value, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge });
  redirect('/admin');
}

export async function logout() {
  (await cookies()).delete(COOKIE);
  redirect('/admin/login');
}

const cents = v => {
  const s = String(v ?? '').trim().replace(/[R$\s]/g, '');
  if (!s) return null;
  const n = Number(s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : NaN;
};
const int = (v, def) => {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) && n >= 0 ? n : def;
};

export async function saveProduct(_, formData) {
  await requireAdmin();
  await ensureSchema();
  const id = int(formData.get('id'), 0);
  const name = String(formData.get('name') || '').trim().slice(0, 200);
  const price = cents(formData.get('price'));
  const old = cents(formData.get('old_price'));
  if (!name) return { error: 'Informe o nome do produto.' };
  if (price == null || Number.isNaN(price) || price <= 0) return { error: 'Informe um preço válido (ex.: 99,90).' };
  if (Number.isNaN(old)) return { error: 'Preço "de" inválido.' };

  let images = [];
  try { images = JSON.parse(String(formData.get('images') || '[]')).filter(u => typeof u === 'string' && /^(https:\/\/|\/uploads\/)/.test(u)).slice(0, 12); } catch {}
  const category = CATEGORIES.some(c => c.id === formData.get('category')) ? formData.get('category') : 'filamento';
  const color = /^#[0-9a-f]{6}$/i.test(formData.get('color') || '') ? formData.get('color') : '#ff6a13';

  const data = {
    name, category, price_cents: price, old_price_cents: old && old > price ? old : null,
    description: String(formData.get('description') || '').slice(0, 10000),
    stock: int(formData.get('stock'), 0),
    weight_g: Math.max(1, int(formData.get('weight_g'), 1000)),
    length_cm: Math.max(1, int(formData.get('length_cm'), 20)),
    width_cm: Math.max(1, int(formData.get('width_cm'), 20)),
    height_cm: Math.max(1, int(formData.get('height_cm'), 10)),
    badge: String(formData.get('badge') || '').trim().slice(0, 30),
    featured: formData.get('featured') === 'on',
    active: formData.get('active') === 'on',
    images: sql.json(images), color
  };

  // Slug único a partir do nome (ou do informado)
  const base = slugify(String(formData.get('slug') || '').trim() || name);
  let slug = base;
  for (let n = 2; ; n++) {
    const [taken] = await sql`SELECT id FROM products WHERE slug = ${slug} AND id <> ${id}`;
    if (!taken) break;
    slug = `${base}-${n}`;
  }
  data.slug = slug;

  if (id) {
    const [before] = await sql`SELECT images FROM products WHERE id = ${id}`;
    await sql`UPDATE products SET ${sql(data)}, updated_at = now() WHERE id = ${id}`;
    await removeBlobs((before?.images || []).filter(u => !images.includes(u)));
  } else {
    await sql`INSERT INTO products ${sql(data)}`;
  }
  revalidatePath('/', 'layout');
  redirect('/admin?salvo=1');
}

export async function deleteProduct(formData) {
  await requireAdmin();
  const id = int(formData.get('id'), 0);
  const [p] = await sql`DELETE FROM products WHERE id = ${id} RETURNING images`;
  if (p) await removeBlobs(p.images);
  revalidatePath('/', 'layout');
  redirect('/admin');
}

async function removeBlobs(urls) {
  const remote = urls.filter(u => u.startsWith('https://') && u.includes('.blob.vercel-storage.com'));
  if (remote.length && process.env.BLOB_READ_WRITE_TOKEN) await del(remote).catch(e => console.error('Blob:', e));
}

const STATUSES = ['novo', 'pago', 'enviado', 'entregue', 'cancelado'];
export async function setOrderStatus(formData) {
  await requireAdmin();
  const status = String(formData.get('status'));
  if (!STATUSES.includes(status)) return;
  await sql`UPDATE orders SET status = ${status} WHERE id = ${int(formData.get('id'), 0)}`;
  revalidatePath('/admin/pedidos');
}
