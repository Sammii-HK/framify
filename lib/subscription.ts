import type Stripe from 'stripe'
import { prisma } from '@/lib/prisma'
import { paidSubscription } from '@/lib/subscription-rules'

/**
 * Turns a paid checkout into a working account. The Stripe webhook and the page the buyer comes back to both call this,
 * so the account unlocks whichever arrives first. Safe to run twice.
 * Buyers are matched by our own user ID: emails are stored encrypted, so the old lookup by email could never find anyone.
 */
export async function activateSubscription(session: Stripe.Checkout.Session, expectUserId?: string) {
  const paid = paidSubscription(session)
  if (!paid || (expectUserId && paid.userId !== expectUserId)) return null
  await prisma.user.update({
    where: { id: paid.userId },
    data: { plan: paid.tier, stripeCustomerId: paid.customerId, stripeSubscriptionId: paid.subscriptionId, subscriptionStatus: 'active' },
  })
  await prisma.site.updateMany({ where: { userId: paid.userId, status: { in: ['PUBLISHED', 'SUSPENDED'] } }, data: { tier: paid.tier, status: 'PUBLISHED' } })
  return paid
}

/** The account behind a payment event: by the user ID we put on the subscription, else by Stripe customer. */
export async function userForCustomer(customerId: string, userId?: string) {
  const byId = userId ? await prisma.user.findUnique({ where: { id: userId } }) : null
  return byId ?? prisma.user.findFirst({ where: { stripeCustomerId: customerId } })
}
