'use client';
import { useActionState } from 'react';
import { subscribe } from '@/app/(loja)/actions';

export default function Newsletter() {
  const [state, action, pending] = useActionState(subscribe, null);
  return (
    <form action={action}>
      <label htmlFor="news-email" className="sr-only">E-mail</label>
      <input id="news-email" name="email" type="email" placeholder="seu@email.com" required />
      <button className="btn" type="submit" disabled={pending}>Cadastrar</button>
      <p id="news-msg" role="status">{state?.ok || state?.error || ''}</p>
    </form>
  );
}
