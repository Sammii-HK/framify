import { NextResponse, type NextRequest } from 'next/server'
import { auth0 } from '@/lib/auth0'
import { readHost } from '@/lib/hosts'
import { SITE_DOMAIN } from '@/lib/plans'

export async function middleware(request: NextRequest) {
  const host = readHost(request.headers.get('host'))
  const { pathname, search } = request.nextUrl

  if (host.kind === 'www') return NextResponse.redirect(`https://${SITE_DOMAIN}${pathname}${search}`, 308)
  if (host.kind === 'uploads') {
    const url = request.nextUrl.clone()
    url.pathname = `/api/uploads${pathname}`
    return NextResponse.rewrite(url)
  }
  if (host.kind === 'site') {
    // Only the customer's website is served here: never our pages, sign-in or API.
    const url = request.nextUrl.clone()
    url.pathname = `/sites/${host.subdomain}${pathname === '/' ? '' : pathname}`
    return NextResponse.rewrite(url)
  }
  if (pathname.startsWith('/sites/')) return NextResponse.redirect(new URL('/', request.url), 307)
  if (pathname === '/robots.txt' || pathname === '/sitemap.xml') return NextResponse.next()
  // Auth0 SDK v4 handles /auth/* routes via middleware automatically
  return await auth0.middleware(request)
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
