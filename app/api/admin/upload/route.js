import { put } from '@vercel/blob';
import { writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { cookies } from 'next/headers';
import { COOKIE, verifySession } from '@/lib/auth';

const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const MAX = 4 * 1024 * 1024;
const LOCAL_DIR = path.join(process.cwd(), '.uploads');

export async function POST(req) {
  const jar = await cookies();
  if (!(await verifySession(jar.get(COOKIE)?.value))) return Response.json({ error: 'Não autorizado' }, { status: 401 });

  const form = await req.formData();
  const file = form.get('file');
  if (!file || typeof file === 'string') return Response.json({ error: 'Nenhum arquivo enviado.' }, { status: 400 });
  const ext = TYPES[file.type];
  if (!ext) return Response.json({ error: 'Use JPG, PNG ou WebP.' }, { status: 400 });
  if (file.size > MAX) return Response.json({ error: 'Foto maior que 4 MB.' }, { status: 400 });

  const name = `produtos/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(name, file, { access: 'public', contentType: file.type });
    return Response.json({ url: blob.url });
  }
  if (process.env.VERCEL) return Response.json({ error: 'Configure o Vercel Blob (BLOB_READ_WRITE_TOKEN) para enviar fotos.' }, { status: 500 });
  // Desenvolvimento local: salva em .uploads/ (servido por app/uploads/[...path])
  await mkdir(path.join(LOCAL_DIR, 'produtos'), { recursive: true });
  await writeFile(path.join(LOCAL_DIR, name), Buffer.from(await file.arrayBuffer()));
  return Response.json({ url: `/uploads/${name}` });
}
