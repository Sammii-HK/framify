import { NextRequest, NextResponse } from 'next/server'
import { auth0 } from '@/lib/auth0'
import { prisma } from '@/lib/prisma'
import { findOrCreateUser } from '@/lib/users'
import {
  createCheckoutSession,
  createSubscriptionCheckoutSession,
  createDomainCheckoutSession,
  createBrandingRemovalCheckoutSession,
  detectCurrency,
} from '@/lib/stripe'
import type { SubscriptionTier, SubscriptionInterval } from '@/lib/stripe'
import { downloadPrice, getTemplate } from '@/lib/template-data'
import { quoteDomainPricePence } from '@/lib/domain-pricing'
import { appUrl as siteUrl, CUSTOM_DOMAINS_READY, subdomainProblem } from '@/lib/plans'

const VALID_SUBSCRIPTION_TIERS: SubscriptionTier[] = ['starter', 'pro']
const VALID_INTERVALS: SubscriptionInterval[] = ['monthly', 'yearly']

/**
 * POST /api/checkout
 * Create a Stripe Checkout session for:
 * - Subscriptions (starter, pro) — pass { tier, interval, subdomain, siteId? }
 * - Domain purchase — pass { tier: 'domain', subdomain, siteId, customDomain }; the price is quoted server-side
 * - Marketplace products (template, component) — pass { productId, productType }
 */
export async function POST(req: NextRequest) {
  try {
    const session = await auth0.getSession()
    const body = await req.json()

    // Gallery template downloads don't require login
    if (body.productType !== 'gallery_template' && !session?.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    const user = session?.user ? await findOrCreateUser(session.user) : null

    // ── Subscription checkout ──
    if (body.tier && VALID_SUBSCRIPTION_TIERS.includes(body.tier)) {
      const { tier, interval, subdomain, siteId } = body as {
        tier: SubscriptionTier
        interval: SubscriptionInterval
        subdomain: string
        siteId?: string
      }

      const problem = subdomainProblem(subdomain)
      if (problem) return NextResponse.json({ error: problem }, { status: 400 })

      // Never take money for an address someone else already has, or a second plan from someone who has one.
      const taken = await prisma.site.findUnique({ where: { subdomain }, select: { userId: true } })
      if (taken && taken.userId !== user!.id) {
        return NextResponse.json({ error: 'That address is already taken. Choose another, then subscribe.' }, { status: 409 })
      }
      if (user!.stripeSubscriptionId && user!.subscriptionStatus !== 'canceled') {
        return NextResponse.json({ error: 'You already have a plan. Change it from your dashboard under Billing.' }, { status: 409 })
      }

      if (!interval || !VALID_INTERVALS.includes(interval)) {
        return NextResponse.json(
          { error: 'interval must be "monthly" or "yearly"' },
          { status: 400 }
        )
      }

      const checkoutSession = await createSubscriptionCheckoutSession({
        tier,
        interval,
        siteId,
        subdomain,
        userId: user!.id,
        customerEmail: session?.user?.email || undefined,
        customerId: user?.stripeCustomerId || undefined,
      })

      return NextResponse.json({
        url: checkoutSession.url,
        sessionId: checkoutSession.id,
      })
    }

    // ── Domain purchase checkout (one-off) ──
    if (body.tier === 'domain') {
      if (!CUSTOM_DOMAINS_READY) {
        return NextResponse.json({ error: 'Custom domains are not available yet.' }, { status: 400 })
      }
      const { subdomain, siteId, customDomain } = body as {
        subdomain: string
        siteId: string
        customDomain: string
      }

      if (!subdomain || !siteId) {
        return NextResponse.json(
          { error: 'subdomain and siteId are required' },
          { status: 400 }
        )
      }

      if (!customDomain) {
        return NextResponse.json(
          { error: 'customDomain is required' },
          { status: 400 }
        )
      }

      // Priced here, never from the request body, so a buyer can't change what they pay.
      const domainPrice = await quoteDomainPricePence(String(customDomain).trim().toLowerCase())

      const checkoutSession = await createDomainCheckoutSession({
        subdomain,
        siteId,
        domainPrice,
        customDomain,
        customerEmail: session?.user?.email || undefined,
        customerId: user?.stripeCustomerId || undefined,
      })

      return NextResponse.json({
        url: checkoutSession.url,
        sessionId: checkoutSession.id,
      })
    }

    // ── Branding removal add-on checkout ──
    if (body.tier === 'branding_removal') {
      const { siteId, subdomain } = body as {
        siteId: string
        subdomain: string
      }

      if (!siteId || !subdomain) {
        return NextResponse.json(
          { error: 'siteId and subdomain are required for branding removal' },
          { status: 400 }
        )
      }

      const checkoutSession = await createBrandingRemovalCheckoutSession({
        siteId,
        subdomain,
        customerEmail: session?.user?.email || undefined,
        customerId: user?.stripeCustomerId || undefined,
      })

      return NextResponse.json({
        url: checkoutSession.url,
        sessionId: checkoutSession.id,
      })
    }

    // ── Gallery template download (no auth required, no DB lookup) ──
    if (body.productType === 'gallery_template') {
      // Name and price come from template-data.ts, never from the request body,
      // so a buyer can't change what they pay.
      const galleryTemplate = getTemplate(String(body.templateType || ''))
      const priceGbp = galleryTemplate ? downloadPrice(galleryTemplate) : null
      if (!galleryTemplate || !priceGbp) {
        return NextResponse.json({ error: 'Unknown template' }, { status: 400 })
      }
      const templateType = galleryTemplate.type
      const templateName = galleryTemplate.productName ? `${galleryTemplate.productName} website template` : galleryTemplate.name

      const appUrl = siteUrl()
      const currency = detectCurrency(
        req.headers.get('accept-language') || undefined,
        req.headers.get('cf-ipcountry') || undefined,
      )
      const checkoutSession = await createCheckoutSession({
        productName: `${templateName} (CraftMyPage)`,
        productId: templateType,
        productType: 'template',
        priceInCents: Math.round(priceGbp * 100),
        customerEmail: session?.user?.email || undefined,
        successUrl: `${appUrl}/download?template=${templateType}&session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${appUrl}/templates/${templateType}`,
        currency,
        // productType stays 'template' (shared with the generic marketplace webhook
        // path) — this source flag is what actually distinguishes a gallery purchase
        // so the webhook can capture the buyer's email, which is otherwise never
        // stored anywhere (gallery checkout has no auth, no User/Site record).
        extraMetadata: { source: 'gallery', templateName },
      })

      return NextResponse.json({ url: checkoutSession.url })
    }

    // ── Marketplace product checkout (existing flow) ──
    const { productId, productType } = body

    if (!productId || !productType) {
      return NextResponse.json(
        { error: 'productId and productType are required' },
        { status: 400 }
      )
    }

    if (productType !== 'template' && productType !== 'component') {
      return NextResponse.json(
        { error: 'productType must be "template" or "component"' },
        { status: 400 }
      )
    }

    // Look up the product
    let product: { id: string; title?: string; name?: string; price: number | null } | null = null

    if (productType === 'template') {
      product = await prisma.template.findUnique({
        where: { id: productId },
        select: { id: true, title: true, price: true },
      })
    } else {
      product = await prisma.component.findUnique({
        where: { id: productId },
        select: { id: true, name: true, price: true },
      })
    }

    if (!product) {
      return NextResponse.json(
        { error: `${productType} not found` },
        { status: 404 }
      )
    }

    if (!product.price || product.price === 0) {
      return NextResponse.json(
        { error: 'This product is free — no checkout needed' },
        { status: 400 }
      )
    }

    const productName =
      productType === 'template'
        ? (product as { title?: string }).title || 'CraftMyPage Template'
        : (product as { name?: string }).name || 'CraftMyPage Component'

    const appUrl = siteUrl()

    const checkoutSession = await createCheckoutSession({
      productName,
      productId: product.id,
      productType,
      priceInCents: Math.round(product.price * 100),
      customerEmail: session?.user?.email || undefined,
      successUrl: `${appUrl}/purchase/success?session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${appUrl}/marketplace`,
    })

    return NextResponse.json({
      url: checkoutSession.url,
      sessionId: checkoutSession.id,
    })
  } catch (error) {
    console.error('Checkout error:', error)
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    )
  }
}
