'use client';
import { useState } from 'react';
import { brl } from '@/lib/store';

const maskCep = v => v.replace(/\D/g, '').slice(0, 8).replace(/^(\d{5})(\d)/, '$1-$2');

// Calculadora de frete. Com onSelect, as opções viram escolhas (página do carrinho).
export default function ShippingCalc({ items, cep: initialCep = '', selected, onSelect, onCep }) {
  const [cep, setCep] = useState(maskCep(initialCep));
  const [state, setState] = useState({ loading: false });

  async function calc() {
    setState({ loading: true });
    try {
      const res = await fetch('/api/frete', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cep, items: items.map(i => ({ id: i.id, qty: i.qty })) })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setState({ data });
      onCep?.(cep);
      const first = data.options.find(o => o.price != null);
      if (onSelect && first) onSelect(first);
    } catch (err) {
      setState({ error: err.message || 'Não foi possível calcular o frete.' });
      onSelect?.(null);
    }
  }

  const { data, error, loading } = state;
  const ok = cep.replace(/\D/g, '').length === 8;
  return (
    <div className="ship">
      <b>Calcular frete e prazo</b>
      {/* div em vez de form: este bloco também fica dentro do formulário do carrinho */}
      <div className="ship-row">
        <label htmlFor="cep" className="sr-only">CEP</label>
        <input id="cep" inputMode="numeric" autoComplete="postal-code" placeholder="00000-000" value={cep}
               onChange={e => setCep(maskCep(e.target.value))}
               onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); if (ok) calc(); } }} />
        <button type="button" className="btn" onClick={() => calc()} disabled={loading || !ok}>{loading ? '...' : 'Calcular'}</button>
      </div>
      <a className="note" href="https://buscacepinter.correios.com.br/app/endereco/index.php" target="_blank" rel="noopener">Não sei meu CEP</a>
      {error ? <p className="err">{error}</p> : null}
      {data ? (
        <>
          <ul>
            {data.options.map(o => (
              <li key={o.name} className={onSelect && o.price != null ? 'pick' + (selected === o.name ? ' selected' : '') : ''}
                  onClick={() => onSelect && o.price != null && onSelect(o)}>
                <span>
                  {onSelect && o.price != null ? <input type="radio" readOnly checked={selected === o.name} style={{ marginRight: 8 }} /> : null}
                  <b>{o.name}</b>{o.days ? ` · até ${o.days} dia${o.days > 1 ? 's' : ''} úteis` : ''}
                </span>
                <span>{o.error ? <small>{o.error}</small> : o.price === 0 ? <span className="free">Grátis</span> : brl(o.price)}</span>
              </li>
            ))}
          </ul>
          {data.source === 'estimativa' ? <p className="note">Valor estimado. O frete final é confirmado no atendimento.</p> : <p className="note">Valores calculados pelos Correios.</p>}
        </>
      ) : null}
    </div>
  );
}
