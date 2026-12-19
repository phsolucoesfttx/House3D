import { NextResponse } from 'next/server';
import { COOKIE, verifySession } from './lib/auth';

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  if (pathname === '/admin/login') return NextResponse.next();
  const ok = await verifySession(request.cookies.get(COOKIE)?.value);
  if (ok) return NextResponse.next();
  if (pathname.startsWith('/api/')) return Response.json({ error: 'Não autorizado' }, { status: 401 });
  return NextResponse.redirect(new URL('/admin/login', request.url));
}

export const config = { matcher: ['/admin/:path*', '/api/admin/:path*'] };
