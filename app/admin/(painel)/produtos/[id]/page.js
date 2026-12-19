import { notFound } from 'next/navigation';
import ProductForm from '@/components/ProductForm';
import { getProduct } from '@/lib/products';

export default async function EditProduct({ params }) {
  const { id } = await params;
  const p = Number.isInteger(Number(id)) ? await getProduct(Number(id)) : null;
  if (!p) notFound();
  return (<><div className="top"><h1>Editar produto</h1></div><ProductForm product={{ ...p, created_at: undefined, updated_at: undefined }} /></>);
}
