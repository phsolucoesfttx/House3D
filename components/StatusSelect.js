'use client';
const STATUSES = [['novo', 'Novo'], ['pago', 'Pago'], ['enviado', 'Enviado'], ['entregue', 'Entregue'], ['cancelado', 'Cancelado']];

export default function StatusSelect({ id, status, action }) {
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <select name="status" defaultValue={status} aria-label={`Status do pedido ${id}`} onChange={e => e.currentTarget.form.requestSubmit()}>
        {STATUSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </form>
  );
}
