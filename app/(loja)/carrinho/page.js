'use client';
import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useCart } from '@/components/CartProvider';
import ShippingCalc from '@/components/ShippingCalc';
import ProductImage from '@/components/ProductImage';
import { placeOrder } from '../actions';
import { brl, pix, PIX_OFF } from '@/lib/store';

const empty = { name: '', phone: '', email: '', cep: '', street: '', number: '', complement: '', district: '', city: '', state: '' };

export default function CartPage() {
  const { ready, items, setQty, remove, clear, subtotal } = useCart();
  const [ship, setShip] = useState(null);
  const [payment, setPayment] = useState('pix');
  const [c, setC] = useState(empty);
  const [error, setError] = useState('');
  const [done, setDone] = useState(null);
  const [pending, start] = useTransition();
  const set = k => e => setC(v => ({ ...v, [k]: e.target.value }));

  // Preenche o endereço a partir do CEP (ViaCEP).
  async function fillAddress(cep) {
    const d = cep.replace(/\D/g, '');
    setC(v => ({ ...v, cep: d }));
    try {
      const r = await fetch(`https://viacep.com.br/ws/${d}/json/`);
      const a = await r.json();
      if (!a.erro) setC(v => ({ ...v, street: a.logradouro || v.street, district: a.bairro || v.district, city: a.localidade || v.city, state: a.uf || v.state }));
    } catch {}
  }

  function submit(e) {
    e.preventDefault();
    setError('');
    start(async () => {
      const res = await placeOrder({ customer: c, payment, shipping: ship?.name, items: items.map(i => ({ id: i.id, qty: i.qty })) });
      if (res.error) return setError(res.error);
      setDone(res);
      clear();
    });
  }

  if (done) {
    return (
      <div className="container" style={{ padding: '40px 20px' }}>
        <div className="panel success">
          <h2>Pedido #{done.id} recebido! 🎉</h2>
          <p>Total de {brl(done.total)}. Envie o pedido pelo WhatsApp para combinarmos o pagamento e o envio.</p>
          <a href={done.whatsapp} target="_blank" rel="noopener" className="btn wa">Enviar pedido pelo WhatsApp</a>
          <p style={{ marginTop: 16 }}><Link href="/" style={{ color: 'var(--accent)', fontWeight: 600 }}>Continuar comprando</Link></p>
        </div>
      </div>
    );
  }

  if (!ready) return <div className="container" style={{ padding: '80px 20px', textAlign: 'center', color: 'var(--muted)' }}>Carregando carrinho...</div>;

  if (!items.length) {
    return (
      <div className="container" style={{ padding: '60px 20px', textAlign: 'center' }}>
        <h1 style={{ color: 'var(--ink)', marginBottom: 10 }}>Seu carrinho está vazio</h1>
        <p style={{ color: 'var(--muted)', marginBottom: 20 }}>Que tal dar uma olhada nos mais vendidos?</p>
        <Link href="/#produtos" className="btn">Ver produtos</Link>
      </div>
    );
  }

  const discount = payment === 'pix' ? subtotal - pix(subtotal) : 0;
  const total = subtotal - discount + (ship?.price ?? 0);

  return (
    <div className="container">
      <nav className="breadcrumb"><Link href="/">Início</Link> › Carrinho</nav>
      <form className="cart-page" onSubmit={submit}>
        <div style={{ display: 'grid', gap: 20 }}>
          <div className="panel">
            <h2>Seu carrinho</h2>
            {items.map(i => (
              <div className="cart-item" key={i.id}>
                <Link href={`/produto/${i.slug}`} className="mini"><ProductImage p={i} /></Link>
                <div>
                  <b>{i.name}</b>
                  <div className="qty">
                    <button type="button" onClick={() => setQty(i.id, i.qty - 1)} aria-label="Diminuir">−</button>
                    <span>{i.qty}</span>
                    <button type="button" onClick={() => setQty(i.id, i.qty + 1)} aria-label="Aumentar">+</button>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}><b>{brl(i.price * i.qty)}</b><button type="button" className="remove" onClick={() => remove(i.id)}>Remover</button></div>
              </div>
            ))}
          </div>

          <div className="panel">
            <h2>Entrega</h2>
            <ShippingCalc key={items.map(i => i.id + ':' + i.qty).join()} items={items} cep={c.cep} selected={ship?.name} onSelect={setShip} onCep={fillAddress} />
            <div className="fields" style={{ marginTop: 16 }}>
              <div className="field full"><label htmlFor="name">Nome completo</label><input id="name" value={c.name} onChange={set('name')} required autoComplete="name" /></div>
              <div className="field"><label htmlFor="phone">WhatsApp</label><input id="phone" value={c.phone} onChange={set('phone')} required inputMode="tel" autoComplete="tel" placeholder="(11) 90000-0000" /></div>
              <div className="field"><label htmlFor="email">E-mail</label><input id="email" type="email" value={c.email} onChange={set('email')} autoComplete="email" /></div>
              <div className="field full"><label htmlFor="street">Endereço</label><input id="street" value={c.street} onChange={set('street')} required autoComplete="address-line1" /></div>
              <div className="field"><label htmlFor="number">Número</label><input id="number" value={c.number} onChange={set('number')} required /></div>
              <div className="field"><label htmlFor="complement">Complemento</label><input id="complement" value={c.complement} onChange={set('complement')} /></div>
              <div className="field"><label htmlFor="district">Bairro</label><input id="district" value={c.district} onChange={set('district')} /></div>
              <div className="field"><label htmlFor="city">Cidade</label><input id="city" value={c.city} onChange={set('city')} required /></div>
              <div className="field"><label htmlFor="state">UF</label><input id="state" value={c.state} onChange={set('state')} required maxLength={2} /></div>
            </div>
            {!c.cep ? <p className="note" style={{ marginTop: 10, fontSize: '.85rem', color: 'var(--muted)' }}>Calcule o frete acima para preencher o endereço pelo CEP.</p> : null}
          </div>
        </div>

        <div className="panel summary" style={{ position: 'sticky', top: 96 }}>
          <h2>Resumo</h2>
          <div className="field" style={{ marginBottom: 12 }}>
            <label htmlFor="payment">Forma de pagamento</label>
            <select id="payment" value={payment} onChange={e => setPayment(e.target.value)}>
              <option value="pix">Pix ({Math.round(PIX_OFF * 100)}% de desconto)</option>
              <option value="cartao">Cartão de crédito (até 10x)</option>
              <option value="boleto">Boleto</option>
            </select>
          </div>
          <div className="line"><span>Subtotal</span><span>{brl(subtotal)}</span></div>
          {discount ? <div className="line" style={{ color: 'var(--green)' }}><span>Desconto Pix</span><span>-{brl(discount)}</span></div> : null}
          <div className="line"><span>Frete {ship ? `(${ship.name})` : ''}</span><span>{ship ? (ship.price ? brl(ship.price) : 'Grátis') : 'Calcule o frete'}</span></div>
          <div className="line total"><span>Total</span><span>{brl(total)}</span></div>
          {error ? <p className="alert" style={{ marginTop: 12 }}>{error}</p> : null}
          <button className="btn block" style={{ marginTop: 14 }} disabled={pending || !ship}>{pending ? 'Enviando...' : 'Finalizar pedido'}</button>
          <p style={{ fontSize: '.8rem', color: 'var(--muted)', marginTop: 10 }}>Depois de finalizar, você envia o pedido pelo WhatsApp e combinamos o pagamento.</p>
        </div>
      </form>
    </div>
  );
}
