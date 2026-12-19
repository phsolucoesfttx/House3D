import Link from 'next/link';
import Slider from '@/components/Slider';
import Catalog from '@/components/Catalog';
import Newsletter from '@/components/Newsletter';
import { listProducts, toClient } from '@/lib/products';
import { productArt } from '@/lib/art';
import { CATEGORIES, waLink } from '@/lib/store';

export const dynamic = 'force-dynamic';

const trust = [
  ['🚚', 'Envio para todo o Brasil', 'Frete grátis acima de R$ 299'],
  ['📦', 'Estoque próprio', 'Despacho em até 24h úteis'],
  ['💸', '5% off no Pix', 'Ou em até 10x sem juros'],
  ['🔒', 'Compra segura', 'Site protegido e garantia']
];
const materials = [
  ['PLA', 'Fácil de imprimir', '#ff6a13'], ['PETG', 'Resistente', '#3b82f6'], ['ABS', 'Alta temperatura', '#475467'],
  ['ASA', 'Uso externo', '#0e7490'], ['TPU', 'Flexível', '#ef4444'], ['Silk', 'Acabamento brilhante', '#eab308'],
  ['Nylon', 'Engenharia', '#a3a3a3'], ['Resina', 'Alta definição', '#a78bfa']
];
const services = [
  ['sv1', '🖨️', 'Impressão 3D sob demanda', 'Protótipos, peças de reposição, miniaturas e brindes. Envie seu arquivo e receba um orçamento rápido.', 'Olá! Quero um orçamento de impressão 3D.', 'Pedir orçamento →'],
  ['sv2', '✨', 'Gravação e corte a laser', 'Personalização em madeira, acrílico, couro e metal. Ótimo para brindes corporativos e lojas.', 'Olá! Quero saber sobre gravação a laser.', 'Falar com a equipe →'],
  ['sv3', '🎓', 'Cursos presenciais', 'Do zero à primeira peça: calibração, fatiamento e manutenção. Turmas para iniciantes e avançados.', 'Olá! Quero saber as próximas turmas dos cursos.', 'Ver próximas turmas →']
];
const values = [
  ['Suporte de verdade', 'Ajuda na escolha e depois da compra'],
  ['Materiais testados', 'Imprimimos com o que vendemos'],
  ['Envio rápido', 'Estoque próprio e despacho ágil'],
  ['Peças de reposição', 'Bicos, mesas e hotends à mão']
];

export default async function Home({ searchParams }) {
  const sp = await searchParams;
  const cat = CATEGORIES.some(c => c.id === sp?.cat) ? sp.cat : 'todos';
  const q = typeof sp?.q === 'string' ? sp.q : '';
  let products = [], dbError = false;
  try { products = (await listProducts()).map(toClient); } catch (e) { console.error(e); dbError = true; }

  return (
    <>
      <div className="container hero">
        <Slider />
        <div className="trust">
          {trust.map(([ic, t, s]) => <div key={t}><span className="ic">{ic}</span><p><b>{t}</b><span>{s}</span></p></div>)}
        </div>
      </div>

      <section id="materiais">
        <div className="container">
          <div className="sec-head"><div><h2>Compre por material</h2><p>Encontre o filamento certo para cada projeto.</p></div></div>
          <div className="materials">
            {materials.map(([name, desc, color]) => (
              <Link key={name} href={`/?q=${name}#produtos`} className="material">
                <div className="disc" dangerouslySetInnerHTML={{ __html: productArt('filamento', color) }} />
                <b>{name}</b><span>{desc}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="produtos">
        <div className="container">
          {dbError ? <p className="alert">Não foi possível carregar os produtos agora. Verifique a conexão com o banco de dados.</p>
                   : <Catalog products={products} initialCat={cat} initialQuery={q} />}
        </div>
      </section>

      <section id="servicos">
        <div className="container">
          <div className="sec-head"><div><h2>Serviços</h2><p>Além da loja, ajudamos você a tirar o projeto do papel.</p></div></div>
          <div className="services">
            {services.map(([cls, ic, t, d, msg, cta]) => (
              <article key={t} className={`service ${cls}`}>
                <span className="ic">{ic}</span><h3>{t}</h3><p>{d}</p>
                <a href={waLink(msg)} target="_blank" rel="noopener">{cta}</a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="comunidade">
        <div className="container">
          <div className="community">
            <div>
              <h2>Entre para a comunidade House3D</h2>
              <p>Um grupo no WhatsApp para trocar dicas de impressão, tirar dúvidas de calibração e receber ofertas antes de todo mundo.</p>
            </div>
            <div className="cta-col">
              <a href={waLink('Olá! Quero entrar na comunidade House3D.')} target="_blank" rel="noopener" className="btn wa block">Entrar no grupo do WhatsApp</a>
              <Link href="/?cat=atacado#produtos" className="btn outline block">Ver ofertas da semana</Link>
            </div>
          </div>
        </div>
      </section>

      <section id="sobre">
        <div className="container about">
          <div>
            <h2>Sobre a House3D</h2>
            <p>Somos uma loja feita por quem imprime todos os dias. Testamos os materiais que vendemos, ajudamos na escolha da impressora certa e damos suporte depois da compra.</p>
            <p>Atendemos makers, escolas, empresas e farms de impressão em todo o Brasil, com estoque próprio e envio rápido.</p>
          </div>
          <div className="stats">
            {values.map(([t, s]) => <div key={t}><b style={{ fontSize: '1.15rem' }}>{t}</b><span>{s}</span></div>)}
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <div className="news">
            <div><h2>Receba ofertas e novidades</h2><p>Cupons, lançamentos e dicas de impressão no seu e-mail.</p></div>
            <Newsletter />
          </div>
        </div>
      </section>
    </>
  );
}
