import Link from 'next/link';
export default function NotFound() {
  return (
    <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
      <h1 style={{ fontSize: '3rem', color: 'var(--accent)' }}>404</h1>
      <p style={{ color: 'var(--muted)', marginBottom: 20 }}>Esta página não existe.</p>
      <Link href="/" className="btn">Voltar à loja</Link>
    </div>
  );
}
