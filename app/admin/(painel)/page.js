import Link from 'next/link';
import ProductImage from '@/components/ProductImage';
import { listProducts } from '@/lib/products';
import { brl, categoryLabel } from '@/lib/store';

export default async function AdminProducts({ searchParams }) {
  const sp = await searchParams;
  const products = await listProducts({ all: true });
  return (
    <>
      <div className="top">
        <h1>Produtos ({products.length})</h1>
        <Link href="/admin/produtos/novo" className="btn">+ Novo produto</Link>
      </div>
      {sp?.salvo ? <p className="pill" style={{ marginBottom: 14, padding: '8px 12px' }}>Produto salvo.</p> : null}
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th></th><th>Produto</th><th>Categoria</th><th>Preço</th><th>Estoque</th><th>Status</th></tr></thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id}>
                <td><div className="pic"><ProductImage p={p} /></div></td>
                <td><Link className="name" href={`/admin/produtos/${p.id}`}>{p.name}</Link></td>
                <td>{categoryLabel(p.category)}</td>
                <td>{brl(p.price_cents)}</td>
                <td>{p.stock}</td>
                <td><span className={'pill' + (p.active ? '' : ' off')}>{p.active ? 'À venda' : 'Oculto'}</span></td>
              </tr>
            ))}
            {!products.length ? <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--muted)', padding: 30 }}>Nenhum produto ainda. Clique em “Novo produto”.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
