import { prisma } from '@/lib/prisma'
import { renderSite, sitePages, type SiteContent } from '@/lib/site-html'
import { SITE_DOMAIN, subdomainProblem } from '@/lib/plans'

/** A customer's website. Middleware sends {name}.craftmypage.com here. */
export async function GET(_req: Request, { params }: { params: Promise<{ subdomain: string; page?: string[] }> }) {
  const { subdomain, page = [] } = await params
  const path = page.join('/')
  const valid = !subdomainProblem(subdomain)
  const site = valid
    ? await prisma.site.findUnique({ where: { subdomain }, select: { content: true, status: true, tier: true, hideBranding: true, cfAnalyticsToken: true } })
    : null

  if (!site || site.status === 'DRAFT') return plain('There is no website here', `This address is free. You can make a website for it at <a href="https://${SITE_DOMAIN}">CraftMyPage</a>.`, 404)
  if (site.status !== 'PUBLISHED') return plain('This website is paused', 'The owner can switch it back on from their CraftMyPage dashboard.', 503)

  const content = site.content as unknown as SiteContent
  const multiPage = site.tier === 'pro'
  const base = `https://${subdomain}.${SITE_DOMAIN}`
  if (path === 'robots.txt') return text(`User-agent: *\nAllow: /\nSitemap: ${base}/sitemap.xml\n`, 'text/plain')
  if (path === 'sitemap.xml') {
    const urls = (multiPage ? sitePages(content).map((p) => p.slug) : ['']).map((s) => `<url><loc>${base}/${s}</loc></url>`).join('')
    return text(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, 'application/xml')
  }
  if (path && !multiPage) return Response.redirect(`${base}/`, 302)
  const html = renderSite(content, { subdomain, multiPage, page: path, showBranding: !site.hideBranding, analyticsToken: site.cfAnalyticsToken || undefined })
  return html ? text(html, 'text/html') : plain('Page not found', `<a href="/">Go to the home page</a>`, 404)
}

function text(body: string, type: string, status = 200) {
  return new Response(body, { status, headers: { 'Content-Type': `${type}; charset=utf-8`, 'Cache-Control': status === 200 ? 'public, max-age=0, s-maxage=60, stale-while-revalidate=600' : 'no-store', 'X-Content-Type-Options': 'nosniff' } })
}

function plain(title: string, line: string, status: number) {
  return text(`<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title><style>:root{color-scheme:light dark}body{font:18px/1.6 system-ui,sans-serif;display:grid;place-content:center;min-height:100vh;margin:0;padding:24px;text-align:center}h1{font-size:1.8rem;margin:0 0 8px}p{margin:0}</style></head><body><h1>${title}</h1><p>${line}</p></body></html>`, 'text/html', status)
}
