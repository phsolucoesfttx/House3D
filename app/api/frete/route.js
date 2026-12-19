import { resolveCart } from '@/lib/cart';
import { quoteShipping } from '@/lib/shipping';

export async function POST(req) {
  try {
    const { cep, items } = await req.json();
    const { lines, subtotal } = await resolveCart(items);
    if (!lines.length) return Response.json({ error: 'Adicione um produto para calcular o frete.' }, { status: 400 });
    return Response.json(await quoteShipping({ cep, lines, subtotal }));
  } catch (e) {
    return Response.json({ error: e.message || 'Não foi possível calcular o frete.' }, { status: 400 });
  }
}
