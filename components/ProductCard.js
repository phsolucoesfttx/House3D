'use client';
import Link from 'next/link';
import ProductImage from './ProductImage';
import { useCart } from './CartProvider';
import { brl, pix, INSTALLMENTS, categoryLabel } from '@/lib/store';

export default function ProductCard({ p }) {
  const { add } = useCart();
  const out = p.stock <= 0;
  return (
    <article className="product">
      <Link href={`/produto/${p.slug}`} className="thumb">
        {p.badge ? <span className={'badge' + (p.category === 'atacado' ? ' green' : '')}>{p.badge}</span> : null}
        <ProductImage p={p} />
      </Link>
      <div className="info">
        <span className="cat">{categoryLabel(p.category)}</span>
        <h3><Link href={`/produto/${p.slug}`}>{p.name}</Link></h3>
        {p.old ? <span className="price-old">{brl(p.old)}</span> : null}
        <span className="price">{brl(p.price)}</span>
        <span className="pix">{brl(pix(p.price))} no Pix</span>
        <span className="inst">ou {INSTALLMENTS}x de {brl(Math.round(p.price / INSTALLMENTS))} sem juros</span>
        {out ? <span className="stock-out">Esgotado</span> : null}
        <button className="btn" disabled={out} onClick={() => add(p)}>{out ? 'Indisponível' : 'Comprar'}</button>
      </div>
    </article>
  );
}
