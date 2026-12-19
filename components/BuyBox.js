'use client';
import { useState } from 'react';
import { useCart } from './CartProvider';
import ShippingCalc from './ShippingCalc';
import ProductImage from './ProductImage';
import { brl, pix, INSTALLMENTS, PIX_OFF } from '@/lib/store';

export function Gallery({ p, images }) {
  const [i, setI] = useState(0);
  return (
    <div className="gallery">
      <div className="main-img"><ProductImage p={p} src={images[i] ?? null} /></div>
      {images.length > 1 ? (
        <div className="thumbs">
          {images.map((src, n) => (
            <button key={src} className={n === i ? 'active' : ''} onClick={() => setI(n)} aria-label={`Foto ${n + 1}`}><img src={src} alt="" /></button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default function BuyBox({ p }) {
  const { add, openCart } = useCart();
  const [qty, setQty] = useState(1);
  const out = p.stock <= 0;
  return (
    <div className="buybox">
      {p.old ? <span className="price-old">{brl(p.old)}</span> : null}
      <span className="price">{brl(p.price)}</span>
      <span className="pix">{brl(pix(p.price))} no Pix ({Math.round(PIX_OFF * 100)}% de desconto)</span>
      <span className="inst">ou {INSTALLMENTS}x de {brl(Math.round(p.price / INSTALLMENTS))} sem juros</span>
      {out ? <span className="stock-out">Produto esgotado</span> : <span className="inst">{p.stock} em estoque</span>}
      <div className="qty-row">
        <div className="qty">
          <button onClick={() => setQty(q => Math.max(1, q - 1))} aria-label="Diminuir">−</button>
          <span>{qty}</span>
          <button onClick={() => setQty(q => Math.min(p.stock || 1, q + 1))} aria-label="Aumentar">+</button>
        </div>
        <button className="btn" disabled={out} onClick={() => { add(p, qty); openCart(); }}>{out ? 'Indisponível' : 'Comprar'}</button>
      </div>
      <ShippingCalc items={[{ id: p.id, qty }]} />
    </div>
  );
}
