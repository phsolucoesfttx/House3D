import Link from 'next/link';
import { notFound } from 'next/navigation';
import BuyBox, { Gallery } from '@/components/BuyBox';
import { getProductBySlug, toClient } from '@/lib/products';
import { categoryLabel } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await getProductBySlug(slug).catch(() => null);
  if (!p) return { title: 'Produto não encontrado | House3D' };
  return { title: `${p.name} | House3D`, description: p.description.slice(0, 160), openGraph: { images: p.images.slice(0, 1) } };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const p = toClient(product);
  return (
    <div className="container">
      <nav className="breadcrumb"><Link href="/">Início</Link> › <Link href={`/?cat=${p.category}#produtos`}>{categoryLabel(p.category)}</Link> › {p.name}</nav>
      <div className="pdp">
        <Gallery p={p} images={product.images} />
        <div className="buybox">
          <span className="cat" style={{ fontSize: '.8rem', fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.06em' }}>{categoryLabel(p.category)}</span>
          <h1>{p.name}</h1>
          <BuyBox p={p} />
        </div>
      </div>
      {product.description ? <div className="desc" style={{ marginBottom: 40 }}><h2>Descrição</h2>{product.description}</div> : null}
    </div>
  );
}
