import { getProductsByIds } from './products';

// Confere o carrinho do navegador com o banco: preço e estoque vêm sempre do servidor.
export async function resolveCart(items) {
  const wanted = new Map();
  for (const it of Array.isArray(items) ? items.slice(0, 50) : []) {
    const id = Number(it?.id), qty = Math.floor(Number(it?.qty));
    if (Number.isInteger(id) && id > 0 && qty > 0) wanted.set(id, Math.min(qty, 99));
  }
  const products = await getProductsByIds([...wanted.keys()]);
  const lines = products.map(product => ({ product, qty: wanted.get(product.id) }));
  const subtotal = lines.reduce((s, l) => s + l.product.price_cents * l.qty, 0);
  return { lines, subtotal };
}
