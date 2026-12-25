import { NextRequest, NextResponse } from 'next/server'
import { auth0 } from '@/lib/auth0'
import { findOrCreateUser } from '@/lib/users'
import { stripe } from '@/lib/stripe'
import { activateSubscription } from '@/lib/subscription'

/** POST /api/checkout/confirm: the buyer is back from Stripe. Unlock the account now rather than waiting for the webhook. */
export async function POST(req: NextRequest) {
  try {
    const session = await auth0.getSession()
    if (!session?.user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    const { sessionId } = await req.json()
    if (typeof sessionId !== 'string' || !/^cs_[A-Za-z0-9_]+$/.test(sessionId)) return NextResponse.json({ error: 'Unknown payment' }, { status: 400 })
    const user = await findOrCreateUser(session.user)
    const paid = await activateSubscription(await stripe.checkout.sessions.retrieve(sessionId), user.id)
    if (!paid) return NextResponse.json({ error: 'That payment has not gone through yet.' }, { status: 409 })
    return NextResponse.json({ plan: paid.tier })
  } catch (error) {
    console.error('Checkout confirm error:', error)
    return NextResponse.json({ error: 'Could not check your payment. Please try again.' }, { status: 500 })
  }
}
