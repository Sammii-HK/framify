import { NextRequest, NextResponse } from 'next/server'
import type { Prisma } from '@prisma/client'
import { renderSite, VALID_PALETTES, type SiteContent } from '@/lib/site-html'
import { SITE_DOMAIN, subdomainProblem } from '@/lib/plans'
import { auth0 } from '@/lib/auth0'
import { prisma } from '@/lib/prisma'
import { findOrCreateUser } from '@/lib/users'
import { isOwner, publishState } from '@/lib/subscription-rules'
import { createWebAnalyticsSite } from '@/lib/cloudflare'

export async function POST(request: NextRequest) {
  try {
    const session = await auth0.getSession()
    if (!session?.user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    const user = await findOrCreateUser(session.user)

    const { content, subdomain } = await request.json() as {
      content: SiteContent
      subdomain: string
    }

    const problem = subdomainProblem(subdomain)
    if (problem) return NextResponse.json({ error: problem }, { status: 400 })
    if (!content || typeof content !== 'object' || !String(content.businessName || '').trim()) {
      return NextResponse.json({ error: 'Add your business name first.' }, { status: 400 })
    }
    if (JSON.stringify(content).length > 200_000) {
      return NextResponse.json({ error: 'That is too much text for one site.' }, { status: 413 })
    }

    // Check subdomain ownership
    const existingSite = await prisma.site.findUnique({ where: { subdomain } })
    if (existingSite && existingSite.userId !== user.id) {
      return NextResponse.json({ error: 'That address is already taken. Choose another.' }, { status: 409 })
    }

    const state = publishState(user, isOwner(session.user))
    if (state !== 'ok') {
      const message = state === 'subscription_required' ? 'Choose a plan to put your site live.' : 'Your last payment did not go through. Update your card from the dashboard, then publish.'
      return NextResponse.json({ error: state, message }, { status: 403 })
    }

    if (!VALID_PALETTES.includes(content.palette)) content.palette = VALID_PALETTES[0]
    // Prove the site can be drawn before it replaces a live one.
    renderSite(content)

    const analyticsToken = existingSite?.cfAnalyticsToken ?? (await createWebAnalyticsSite(subdomain))
    const saved = {
      content: content as unknown as Prisma.InputJsonValue,
      palette: content.palette,
      cfAnalyticsToken: analyticsToken,
      tier: user.plan === 'pro' ? 'pro' : 'starter',
      status: 'PUBLISHED' as const,
      publishedAt: new Date(),
    }
    const site = await prisma.site.upsert({ where: { subdomain }, update: saved, create: { userId: user.id, subdomain, ...saved } })

    // The site is drawn from the database when someone visits, so saving it is publishing it.
    return NextResponse.json({ id: site.id, url: `https://${subdomain}.${SITE_DOMAIN}`, subdomain, plan: saved.tier })
  } catch (error) {
    console.error('Publish site error:', error)
    return NextResponse.json({ error: 'Failed to publish site' }, { status: 500 })
  }
}
