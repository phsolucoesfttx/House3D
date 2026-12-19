'use client';
import { useActionState } from 'react';
import { login } from '../actions';

export default function Login() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <div className="login">
      <form className="panel" action={action}>
        <div className="logo" style={{ fontWeight: 800, fontSize: '1.4rem', color: 'var(--ink)' }}>House<span style={{ color: 'var(--accent)' }}>3D</span></div>
        <p style={{ textAlign: 'center', color: 'var(--muted)' }}>Painel da loja</p>
        <div className="field"><label htmlFor="password">Senha</label><input id="password" name="password" type="password" required autoFocus /></div>
        {state?.error ? <p className="alert">{state.error}</p> : null}
        <button className="btn block" disabled={pending}>{pending ? 'Entrando...' : 'Entrar'}</button>
      </form>
    </div>
  );
}
