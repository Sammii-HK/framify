import { demoSite } from '@/lib/demo-sites'
import { isProTemplate, renderSite, VALID_PALETTES } from '@/lib/site-html'

/** A working example of each template, drawn by the same code as a customer's site: what you see is what you get. */
export async function GET(req: Request, { params }: { params: Promise<{ type: string; page?: string[] }> }) {
  const { type, page = [] } = await params
  const demo = demoSite(type)
  if (!demo) return new Response('Not found', { status: 404 })
  const q = new URL(req.url).searchParams
  const palette = q.get('palette') || ''
  const html = renderSite(
    { ...demo, palette: VALID_PALETTES.includes(palette) ? palette : demo.palette, theme: q.get('theme') === 'dark' ? 'dark' : 'light' },
    { multiPage: isProTemplate(type), page: page.join('/'), linkBase: `/demo-site/${type}`, exampleNote: 'Example site. The business is made up.' },
  )
  if (!html) return new Response('Not found', { status: 404 })
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=0, s-maxage=86400, stale-while-revalidate=604800', 'X-Robots-Tag': 'noindex' } })
}
