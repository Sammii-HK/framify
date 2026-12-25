import { NextRequest, NextResponse } from 'next/server'
import { renderSite, type SiteContent } from '@/lib/site-html'

/** POST /api/generate-site: a preview of the site as HTML. */
export async function POST(request: NextRequest) {
  try {
    const content: SiteContent = await request.json()
    return new NextResponse(renderSite(content), { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
  } catch (error) {
    console.error('Generate site error:', error)
    return NextResponse.json({ error: 'Failed to generate site' }, { status: 500 })
  }
}
