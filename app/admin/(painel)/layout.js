import Link from 'next/link';
import { logout } from '../actions';
import { requireAdmin } from '@/lib/admin';

export const metadata = { title: 'Painel | House3D', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }) {
  await requireAdmin();
  return (
    <div className="admin">
      <aside>
        <Link href="/admin" className="logo">House<span style={{ color: 'var(--accent)' }}>3D</span> · Painel</Link>
        <Link href="/admin">Produtos</Link>
        <Link href="/admin/produtos/novo">Novo produto</Link>
        <Link href="/admin/pedidos">Pedidos</Link>
        <Link href="/" target="_blank">Ver loja ↗</Link>
        <div className="spacer" />
        <form action={logout}><button>Sair</button></form>
      </aside>
      <main>{children}</main>
    </div>
  );
}
