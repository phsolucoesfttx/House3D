import { sql, ensureSchema } from '@/lib/db';
import { setOrderStatus } from '../../actions';
import { brl } from '@/lib/store';
import StatusSelect from '@/components/StatusSelect';

const PAY = { pix: 'Pix', cartao: 'Cartão', boleto: 'Boleto' };
const fmt = d => new Date(d).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short' });

export default async function Orders() {
  await ensureSchema();
  const orders = await sql`SELECT * FROM orders ORDER BY created_at DESC LIMIT 200`;
  const subs = await sql`SELECT email, created_at FROM subscribers ORDER BY created_at DESC LIMIT 500`;
  return (
    <>
      <div className="top"><h1>Pedidos ({orders.length})</h1></div>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>#</th><th>Data</th><th>Cliente</th><th>Itens</th><th>Frete</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>
            {orders.map(o => (
              <tr key={o.id}>
                <td><b>{o.id}</b></td>
                <td>{fmt(o.created_at)}</td>
                <td>
                  <b>{o.customer.name}</b><br />
                  <a href={`https://wa.me/55${o.customer.phone.replace(/^55/, '')}`} target="_blank" rel="noopener" style={{ color: 'var(--accent)' }}>{o.customer.phone}</a>
                  <div className="order-items">{o.customer.street}, {o.customer.number} · {o.customer.city}/{o.customer.state} · {o.customer.cep}</div>
                </td>
                <td className="order-items">{o.items.map(i => <div key={i.id}>{i.qty}x {i.name}</div>)}</td>
                <td>{o.shipping?.name}<div className="order-items">{o.shipping_cents ? brl(o.shipping_cents) : 'Grátis'}</div></td>
                <td><b>{brl(o.total_cents)}</b><div className="order-items">{PAY[o.payment]}</div></td>
                <td className="status"><StatusSelect id={o.id} status={o.status} action={setOrderStatus} /></td>
              </tr>
            ))}
            {!orders.length ? <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--muted)', padding: 30 }}>Nenhum pedido ainda.</td></tr> : null}
          </tbody>
        </table>
      </div>

      <div className="top" style={{ marginTop: 36 }}><h1>Newsletter ({subs.length})</h1></div>
      <div className="panel" style={{ fontSize: '.9rem' }}>
        {subs.length ? subs.map(s => s.email).join(', ') : <span style={{ color: 'var(--muted)' }}>Nenhum e-mail cadastrado ainda.</span>}
      </div>
    </>
  );
}
