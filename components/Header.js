'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from './CartProvider';
import { waLink } from '@/lib/store';

export function Logo({ mark = true }) {
  return (
    <Link href="/" className="logo" aria-label="House3D, página inicial">
      {mark ? <svg width="34" height="34" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#101828"/><path d="M32 12 52 23v18L32 52 12 41V23z" fill="none" stroke="#ff6a13" strokeWidth="4" strokeLinejoin="round"/><path d="M12 23l20 11 20-11M32 34v18" fill="none" stroke="#ff6a13" strokeWidth="4" strokeLinejoin="round"/></svg> : null}
      <span className="word">House<span>3D</span></span>
    </Link>
  );
}

const menu = [
  { href: '/?cat=atacado#produtos', label: '🔥 Atacado', hot: true },
  { href: '/?cat=impressora#produtos', label: 'Impressoras 3D' },
  { href: '/?cat=filamento#produtos', label: 'Filamentos', sub: ['PLA', 'PETG', 'ABS', 'TPU', 'Silk'] },
  { href: '/?cat=resina#produtos', label: 'Resinas' },
  { href: '/?cat=peca#produtos', label: 'Peças e acessórios' },
  { href: '/#servicos', label: 'Impressão sob demanda' },
  { href: '/#servicos', label: 'Gravação a laser' },
  { href: '/#servicos', label: 'Cursos' },
  { href: '/#comunidade', label: 'Comunidade' }
];

export default function Header() {
  const { count, openCart } = useCart();
  const router = useRouter();
  const search = e => {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get('q')?.toString().trim();
    router.push(q ? `/?q=${encodeURIComponent(q)}#produtos` : '/#produtos');
  };
  return (
    <>
      <div className="topbar">
        <div className="container">
          <div className="perks">
            <span>🚚 <b>Frete grátis</b> acima de R$ 299</span>
            <span>💳 <b>5% de desconto</b> no Pix</span>
            <span>🛡️ Garantia em todos os produtos</span>
          </div>
          <div className="contacts">
            <a href={waLink()} target="_blank" rel="noopener">WhatsApp</a>
            <a href="mailto:contato@house3d.com.br">contato@house3d.com.br</a>
          </div>
        </div>
      </div>
      <header className="main">
        <div className="container row">
          <Logo />
          <form className="search" role="search" onSubmit={search}>
            <label htmlFor="q" className="sr-only">Buscar produtos</label>
            <input id="q" name="q" type="search" placeholder="Busque filamentos, impressoras, resinas..." />
            <button type="submit">Buscar</button>
          </form>
          <div className="actions">
            <div className="account">Olá, visitante<b><a href={waLink('Olá! Preciso de ajuda com um pedido.')} target="_blank" rel="noopener">Atendimento</a></b></div>
            <button className="cart-btn" onClick={openCart} aria-label="Abrir carrinho">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.6 12.4a1.5 1.5 0 0 0 1.5 1.1h8.8a1.5 1.5 0 0 0 1.5-1.1L21 7H6"/></svg>
              Carrinho <span className="cart-count">{count}</span>
            </button>
          </div>
        </div>
      </header>
      <nav className="menu" aria-label="Categorias">
        <div className="container">
          <ul>
            {menu.map(m => (
              <li key={m.label}>
                <Link href={m.href} className={m.hot ? 'hot' : undefined}>{m.label}</Link>
                {m.sub ? <div className="dropdown">{m.sub.map(s => <Link key={s} href={`/?q=${s}#produtos`}>{s}</Link>)}</div> : null}
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </>
  );
}
