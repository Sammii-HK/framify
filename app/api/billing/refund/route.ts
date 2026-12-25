import { NextResponse } from 'next/server'
import { auth0 } from '@/lib/auth0'
import { findOrCreateUser } from '@/lib/users'
import { stripe } from '@/lib/stripe'
import { prisma } from '@/lib/prisma'
import { refundablePayments } from '@/lib/subscription-rules'

const REFUND_WINDOW_DAYS = 30

export async function POST() {
  try {
    const session = await auth0.getSession()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await findOrCreateUser(session.user)

    if (!user.stripeSubscriptionId) {
      return NextResponse.json(
        { error: 'No active subscription found' },
        { status: 400 }
      )
    }

    // Retrieve the subscription to check its creation date
    const subscription = await stripe.subscriptions.retrieve(
      user.stripeSubscriptionId
    )

    const createdAt = new Date(subscription.created * 1000)
    const now = new Date()
    const daysSinceCreation = Math.floor(
      (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24)
    )

    if (daysSinceCreation > REFUND_WINDOW_DAYS) {
      return NextResponse.json(
        {
          error: 'Past the 30-day money-back guarantee window',
          subscribedDaysAgo: daysSinceCreation,
          refundWindowDays: REFUND_WINDOW_DAYS,
        },
        { status: 400 }
      )
    }

    // Give back every payment made, not only the last one: someone who moved from Starter to Pro has paid twice.
    const invoices = await stripe.invoices.list({
      subscription: user.stripeSubscriptionId,
      limit: 20,
      status: 'paid',
      expand: ['data.payments'],
    })
    const paymentIntentIds = refundablePayments(invoices.data)
    if (!paymentIntentIds.length) {
      return NextResponse.json(
        { error: 'No payment found to refund on this plan' },
        { status: 400 }
      )
    }
    for (const paymentIntentId of paymentIntentIds) {
      // The key makes a second press, or a retry after a dropped connection, safe.
      await stripe.refunds.create({ payment_intent: paymentIntentId }, { idempotencyKey: `refund-${paymentIntentId}` })
    }

    console.log(
      `[Refund] Issued ${paymentIntentIds.length} refund(s) for user ${user.id}, ` +
        `subscription ${user.stripeSubscriptionId}`
    )

    // Cancel the subscription immediately (don't wait for period end)
    await stripe.subscriptions.cancel(user.stripeSubscriptionId)

    console.log(
      `[Refund] Cancelled subscription ${user.stripeSubscriptionId} for user ${user.id}`
    )

    // Downgrade user in database
    await prisma.user.update({
      where: { id: user.id },
      data: {
        plan: 'free',
        subscriptionStatus: 'canceled',
        stripeSubscriptionId: null,
      },
    })

    // Suspend their paid sites
    await prisma.site.updateMany({
      where: {
        userId: user.id,
        tier: { in: ['starter', 'pro'] },
      },
      data: {
        status: 'SUSPENDED',
        tier: 'free',
      },
    })

    // Mark related orders as refunded
    await prisma.order.updateMany({
      where: {
        userId: user.id,
        stripeInvoiceId: { in: invoices.data.map((i) => i.id).filter((id): id is string => !!id) },
        status: 'PAID',
      },
      data: { status: 'REFUNDED' },
    })

    console.log(
      `[Refund] User ${user.id} downgraded to free, sites suspended`
    )

    return NextResponse.json({
      success: true,
      message:
        'Your subscription has been refunded and cancelled. Your sites are now offline.',
    })
  } catch (error) {
    console.error('Refund error:', error)
    return NextResponse.json(
      { error: 'Failed to process refund' },
      { status: 500 }
    )
  }
}
