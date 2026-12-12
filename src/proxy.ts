// src/proxy.ts  (rename to middleware.ts and export `middleware` if your version still needs that)
import { NextResponse, type NextRequest } from 'next/server'
import { verifyToken } from '@/lib/auth/token'

export async function proxy (req: NextRequest) {
  const session = await verifyToken(req.cookies.get('session')?.value)
  if (session) return NextResponse.next()

  const url = new URL('/login', req.url)
  url.searchParams.set('next', req.nextUrl.pathname)
  return NextResponse.redirect(url)
}

export const config = {
  matcher: ['/dashboard/:path*','/profile/:path*']
}