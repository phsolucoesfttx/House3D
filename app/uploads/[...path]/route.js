// Serve as fotos salvas localmente quando o Vercel Blob não está configurado (só desenvolvimento).
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const TYPES = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

export async function GET(_, { params }) {
  const parts = (await params).path;
  if (parts.some(p => p.startsWith('.') || p.includes('/') || p.includes('\\'))) return new Response('Não encontrado', { status: 404 });
  const ext = parts.at(-1).split('.').pop();
  if (!TYPES[ext]) return new Response('Não encontrado', { status: 404 });
  try {
    const data = await readFile(path.join(process.cwd(), '.uploads', ...parts));
    return new Response(data, { headers: { 'Content-Type': TYPES[ext], 'Cache-Control': 'public, max-age=31536000, immutable' } });
  } catch {
    return new Response('Não encontrado', { status: 404 });
  }
}
