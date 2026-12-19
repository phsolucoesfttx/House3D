'use server';
import { sql, ensureSchema } from '@/lib/db';
import { resolveCart } from '@/lib/cart';
import { quoteShipping } from '@/lib/shipping';
import { brl, pix, onlyDigits, waLink } from '@/lib/store';

export async function subscribe(_, formData) {
  const email = String(formData.get('email') || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) return { error: 'Informe um e-mail válido.' };
  await ensureSchema();
  await sql`INSERT INTO subscribers (email) VALUES (${email}) ON CONFLICT DO NOTHING`;
  return { ok: 'Cadastro feito! Em breve você recebe nossas ofertas.' };
}

const PAYMENTS = { pix: 'Pix', cartao: 'Cartão de crédito', boleto: 'Boleto' };

export async function placeOrder(input) {
  await ensureSchema();
  const c = input?.customer || {};
  const customer = {
    name: String(c.name || '').trim().slice(0, 120),
    phone: onlyDigits(c.phone).slice(0, 13),
    email: String(c.email || '').trim().slice(0, 200),
    cep: onlyDigits(c.cep).slice(0, 8),
    street: String(c.street || '').trim().slice(0, 200),
    number: String(c.number || '').trim().slice(0, 20),
    complement: String(c.complement || '').trim().slice(0, 100),
    district: String(c.district || '').trim().slice(0, 100),
    city: String(c.city || '').trim().slice(0, 100),
    state: String(c.state || '').trim().toUpperCase().slice(0, 2)
  };
  if (!customer.name || customer.phone.length < 10 || customer.cep.length !== 8 || !customer.street || !customer.number || !customer.city || customer.state.length !== 2)
    return { error: 'Preencha nome, telefone e endereço completo.' };
  const payment = PAYMENTS[input?.payment] ? input.payment : 'pix';

  const { lines, subtotal } = await resolveCart(input?.items);
  if (!lines.length) return { error: 'Seu carrinho está vazio.' };
  const missing = lines.find(l => l.product.stock < l.qty);
  if (missing) return { error: `Só temos ${missing.product.stock} unidade(s) de "${missing.product.name}".` };

  // O frete é recalculado no servidor para não confiar no valor do navegador.
  const quote = await quoteShipping({ cep: customer.cep, lines, subtotal });
  const option = quote.options.find(o => o.name === input?.shipping && o.price != null);
  if (!option) return { error: 'Escolha uma opção de frete.' };

  const items = lines.map(l => ({ id: l.product.id, name: l.product.name, qty: l.qty, price: l.product.price_cents }));
  const discounted = payment === 'pix' ? pix(subtotal) : subtotal;
  const total = discounted + option.price;

  const order = await sql.begin(async tx => {
    for (const l of lines) {
      const [ok] = await tx`UPDATE products SET stock = stock - ${l.qty} WHERE id = ${l.product.id} AND stock >= ${l.qty} RETURNING id`;
      if (!ok) throw new Error(`"${l.product.name}" acabou de esgotar.`);
    }
    const [o] = await tx`INSERT INTO orders ${tx({
      customer, items, payment, shipping: { name: option.name, days: option.days, source: quote.source },
      subtotal_cents: subtotal, shipping_cents: option.price, total_cents: total
    })} RETURNING id`;
    return o;
  }).catch(e => ({ error: e.message }));
  if (order.error) return { error: order.error };

  const msg = [
    `Olá! Acabei de fazer o pedido #${order.id} no site da House3D.`, '',
    ...items.map(i => `• ${i.qty}x ${i.name} (${brl(i.price * i.qty)})`), '',
    `Subtotal: ${brl(subtotal)}`,
    payment === 'pix' ? `Desconto Pix: -${brl(subtotal - discounted)}` : null,
    `Frete ${option.name}: ${option.price ? brl(option.price) : 'grátis'}`,
    `Total: ${brl(total)}`,
    `Pagamento: ${PAYMENTS[payment]}`, '',
    `${customer.name}`,
    `${customer.street}, ${customer.number}${customer.complement ? ' - ' + customer.complement : ''}`,
    `${customer.district ? customer.district + ', ' : ''}${customer.city}/${customer.state} - CEP ${customer.cep}`
  ].filter(l => l !== null).join('\n');

  return { ok: true, id: order.id, total, whatsapp: waLink(msg) };
}
