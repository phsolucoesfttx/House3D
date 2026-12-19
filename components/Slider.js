'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

const slides = [
  { cls: 's1', tag: 'Atacado', title: 'Filamento no atacado com preço de fábrica', text: 'A partir de 10 rolos, o quilo sai bem mais barato. Ideal para farms de impressão e makers que produzem em escala.', href: '/?cat=atacado#produtos', cta: 'Ver ofertas de atacado →',
    art: <svg className="art" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="80" fill="#ff6a13"/><circle cx="100" cy="100" r="62" fill="none" stroke="#ffb27a" strokeWidth="3" strokeDasharray="4 6"/><circle cx="100" cy="100" r="44" fill="none" stroke="#ffb27a" strokeWidth="3" strokeDasharray="4 6"/><circle cx="100" cy="100" r="22" fill="#101828"/><circle cx="100" cy="100" r="9" fill="#2a1a3e"/></svg> },
  { cls: 's2', tag: 'Lançamento', title: 'Impressoras rápidas, prontas para usar', text: 'Modelos com nivelamento automático, câmara fechada e impressão multicor. Tire da caixa e comece a imprimir no mesmo dia.', href: '/?cat=impressora#produtos', cta: 'Conhecer impressoras →',
    art: <svg className="art" viewBox="0 0 200 200" aria-hidden="true"><rect x="30" y="20" width="140" height="160" rx="14" fill="#e6f7f5"/><rect x="44" y="40" width="112" height="100" rx="6" fill="#0b2a3b"/><rect x="60" y="56" width="80" height="8" rx="4" fill="#2dd4bf"/><rect x="92" y="64" width="16" height="14" fill="#2dd4bf"/><path d="M78 128h44l-6-36H84z" fill="#ff6a13"/><rect x="56" y="126" width="88" height="6" rx="3" fill="#94a3b8"/><circle cx="148" cy="160" r="6" fill="#2dd4bf"/></svg> },
  { cls: 's3', tag: 'Serviço', title: 'Não tem impressora? A gente imprime para você', text: 'Envie seu arquivo STL, escolha material e cor, e receba a peça pronta em casa. Orçamento em poucos minutos.', href: '/#servicos', cta: 'Pedir orçamento →',
    art: <svg className="art" viewBox="0 0 200 200" aria-hidden="true"><path d="M100 26 166 64v72l-66 38-66-38V64z" fill="#a78bfa"/><path d="M34 64l66 38 66-38M100 102v72" fill="none" stroke="#1d1145" strokeWidth="5" strokeLinejoin="round"/><path d="M100 26 166 64 100 102 34 64z" fill="#c4b5fd"/></svg> }
];

export default function Slider() {
  const [cur, setCur] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setCur(c => (c + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, [cur]);
  const go = i => setCur((i + slides.length) % slides.length);
  return (
    <div className="slider" aria-roledescription="carrossel">
      {slides.map((s, i) => (
        <div key={s.cls} className={`slide ${s.cls}${i === cur ? ' active' : ''}`} aria-hidden={i !== cur}>
          <div>
            <span className="tag">{s.tag}</span>
            {i === 0 ? <h1>{s.title}</h1> : <h2>{s.title}</h2>}
            <p>{s.text}</p>
            <Link href={s.href} className="btn light" tabIndex={i === cur ? 0 : -1}>{s.cta}</Link>
          </div>
          {s.art}
        </div>
      ))}
      <button className="arrow prev" aria-label="Banner anterior" onClick={() => go(cur - 1)}>‹</button>
      <button className="arrow next" aria-label="Próximo banner" onClick={() => go(cur + 1)}>›</button>
      <div className="dots">
        {slides.map((s, i) => <button key={s.cls} className={i === cur ? 'active' : ''} aria-label={`Ir para o banner ${i + 1}`} onClick={() => go(i)} />)}
      </div>
    </div>
  );
}
