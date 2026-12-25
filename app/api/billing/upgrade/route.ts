import { NextResponse } from 'next/server'
import { auth0 } from '@/lib/auth0'
import { prisma } from '@/lib/prisma'
import { findOrCreateUser } from '@/lib/users'
import { stripe, SUBSCRIPTION_TIERS } from '@/lib/stripe'

/** POST /api/billing/upgrade: Starter to Pro, keeping the same billing period. Stripe charges only the difference. */
export async function POST() {
  try {
    const session = await auth0.getSession()
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const user = await findOrCreateUser(session.user)
    if (!user.stripeSubscriptionId || user.subscriptionStatus !== 'active') return NextResponse.json({ error: 'No active plan found.' }, { status: 400 })

    const subscription = await stripe.subscriptions.retrieve(user.stripeSubscriptionId)
    const item = subscription.items.data[0]
    const interval = item?.price.recurring?.interval === 'year' ? 'yearly' : 'monthly'
    const price = SUBSCRIPTION_TIERS.pro.prices[interval]
    if (!item || !price) return NextResponse.json({ error: 'Could not find your plan.' }, { status: 500 })
    if (item.price.id !== price) {
      // If the card is refused nothing changes: they stay on Starter.
      await stripe.subscriptions.update(subscription.id, {
        items: [{ id: item.id, price }],
        proration_behavior: 'always_invoice',
        payment_behavior: 'error_if_incomplete',
        metadata: { ...subscription.metadata, tier: 'pro' },
      })
    }
    await prisma.user.update({ where: { id: user.id }, data: { plan: 'pro' } })
    await prisma.site.updateMany({ where: { userId: user.id, tier: 'starter' }, data: { tier: 'pro' } })
    return NextResponse.json({ plan: 'pro' })
  } catch (error) {
    console.error('Upgrade error:', error)
    return NextResponse.json({ error: 'The payment did not go through, so nothing has changed. Check your card under Manage billing.' }, { status: 402 })
  }
}
