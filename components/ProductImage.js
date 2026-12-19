import { productArt } from '@/lib/art';

// Foto do produto, ou ilustração da categoria quando ainda não há foto.
export default function ProductImage({ p, src }) {
  const url = src ?? p.image ?? p.images?.[0];
  if (url) return <img src={url} alt={p.name} loading="lazy" />;
  return <span style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: productArt(p.category, p.color) }} />;
}
