'use client';
import { useEffect, useState } from 'react';
import ProductCard from './ProductCard';
import { CATEGORIES } from '@/lib/store';

const titles = { todos: 'Mais vendidos', ...Object.fromEntries(CATEGORIES.map(c => [c.id, c.label])) };

export default function Catalog({ products, initialCat = 'todos', initialQuery = '' }) {
  const [cat, setCat] = useState(initialCat);
  const [query, setQuery] = useState(initialQuery);
  useEffect(() => { setCat(initialCat); setQuery(initialQuery); }, [initialCat, initialQuery]);

  const q = query.trim().toLowerCase();
  const list = products.filter(p => (cat === 'todos' || p.category === cat) && (!q || p.name.toLowerCase().includes(q)));
  const pick = c => { setCat(c); setQuery(''); };

  return (
    <>
      <div className="sec-head">
        <div>
          <h2>{q ? `Resultados para "${query.trim()}"` : titles[cat] || 'Produtos'}</h2>
          <p>Preços com desconto no Pix e parcelamento sem juros.</p>
        </div>
        <div className="tabs">
          {[['todos', 'Todos'], ...CATEGORIES.map(c => [c.id, c.label.split(' ')[0]])].map(([id, label]) => (
            <button key={id} className={cat === id && !q ? 'active' : ''} onClick={() => pick(id)}>{label}</button>
          ))}
        </div>
      </div>
      <div className="products">
        {list.length ? list.map(p => <ProductCard key={p.id} p={p} />)
          : <p className="empty">{products.length ? 'Nenhum produto encontrado. Tente outra busca.' : 'Nenhum produto cadastrado ainda. Adicione produtos pelo painel.'}</p>}
      </div>
    </>
  );
}
