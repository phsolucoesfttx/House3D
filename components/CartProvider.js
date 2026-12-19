'use client';
import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import Link from 'next/link';
import ProductImage from './ProductImage';
import { brl, pix, PIX_OFF } from '@/lib/store';

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);
const KEY = 'house3d-cart-v2';

export default function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);
  const timer = useRef();

  useEffect(() => {
    try { setItems(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch {}
    loaded.current = true;
    setReady(true);
  }, []);
  useEffect(() => {
    if (!loaded.current) return;
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {}
  }, [items]);
  useEffect(() => {
    const onKey = e => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  const notify = msg => {
    setToast(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(''), 2200);
  };

  const add = useCallback((p, qty = 1) => {
    setItems(list => {
      const found = list.find(i => i.id === p.id);
      const max = p.stock > 0 ? p.stock : 99;
      if (found) return list.map(i => (i.id === p.id ? { ...i, qty: Math.min(i.qty + qty, max) } : i));
      return [...list, { id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image, category: p.category, color: p.color, stock: p.stock, qty: Math.min(qty, max) }];
    });
    notify('Produto adicionado ao carrinho');
  }, []);
  const setQty = useCallback((id, qty) => setItems(list => (qty < 1 ? list.filter(i => i.id !== id) : list.map(i => (i.id === id ? { ...i, qty: Math.min(qty, i.stock > 0 ? i.stock : 99) } : i)))), []);
  const remove = useCallback(id => setItems(list => list.filter(i => i.id !== id)), []);
  const clear = useCallback(() => setItems([]), []);

  const count = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);

  return (
    <CartContext.Provider value={{ ready, items, add, setQty, remove, clear, count, subtotal, openCart: () => setOpen(true) }}>
      {children}
      <div className={'overlay' + (open ? ' open' : '')} onClick={() => setOpen(false)} />
      <aside className={'drawer' + (open ? ' open' : '')} aria-label="Carrinho" aria-hidden={!open}>
        <header><h3>Seu carrinho</h3><button className="close" onClick={() => setOpen(false)} aria-label="Fechar carrinho">✕</button></header>
        <div className="cart-items">
          {items.length ? items.map(i => (
            <div className="cart-item" key={i.id}>
              <div className="mini"><ProductImage p={i} /></div>
              <div>
                <b>{i.name}</b>
                <div className="qty">
                  <button onClick={() => setQty(i.id, i.qty - 1)} aria-label="Diminuir">−</button>
                  <span>{i.qty}</span>
                  <button onClick={() => setQty(i.id, i.qty + 1)} aria-label="Aumentar">+</button>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}><b>{brl(i.price * i.qty)}</b><button className="remove" onClick={() => remove(i.id)}>Remover</button></div>
            </div>
          )) : <p className="cart-empty">Seu carrinho está vazio.</p>}
        </div>
        <div className="cart-foot">
          <div className="line"><span>Subtotal</span><span>{brl(subtotal)}</span></div>
          <div className="line total"><span>No Pix ({Math.round(PIX_OFF * 100)}% off)</span><span>{brl(pix(subtotal))}</span></div>
          {count ? <Link href="/carrinho" className="btn block" onClick={() => setOpen(false)}>Calcular frete e finalizar</Link>
                 : <button className="btn block" disabled>Calcular frete e finalizar</button>}
        </div>
      </aside>
      <div className={'toast' + (toast ? ' show' : '')} role="status">{toast}</div>
    </CartContext.Provider>
  );
}
