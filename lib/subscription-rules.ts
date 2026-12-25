export interface CheckoutLike {
  mode?: string | null
  status?: string | null
  payment_status?: string | null
  metadata?: Record<string, string> | null
  customer?: string | { id: string } | null
  subscription?: string | { id: string } | null
}

const id = (v: string | { id: string } | null | undefined) => (typeof v === 'string' ? v : v?.id || '')

/** Who paid for what, or null when the checkout is unfinished, unpaid, or not a plan. */
export function paidSubscription(s: CheckoutLike) {
  const m = s.metadata || {}
  if (s.mode !== 'subscription' || m.type !== 'subscription' || !m.userId) return null
  if (s.status !== 'complete' || (s.payment_status !== 'paid' && s.payment_status !== 'no_payment_required')) return null
  const customerId = id(s.customer), subscriptionId = id(s.subscription)
  if (!customerId || !subscriptionId) return null
  return { userId: m.userId, tier: m.tier === 'pro' ? ('pro' as const) : ('starter' as const), customerId, subscriptionId }
}

/** Stripe's customer ID is stored as Stripe gives it, so payment events can find the account. Older rows may be encrypted. */
export function readCustomerId(stored: string | null | undefined, decrypt: (v: string) => string): string | null {
  if (!stored) return null
  return stored.startsWith('cus_') ? stored : decrypt(stored)
}

/** Can this account put a site live? Used by the publish route and by the page that offers the plans, so they never disagree. */
export function publishState(
  user: { plan: string | null; stripeSubscriptionId?: string | null; subscriptionStatus?: string | null },
  isOwner: boolean,
): 'ok' | 'subscription_required' | 'subscription_inactive' {
  if (isOwner) return 'ok'
  if (!user.plan || user.plan === 'free') return 'subscription_required'
  if (['past_due', 'canceled', 'unpaid'].includes(user.subscriptionStatus || '')) return 'subscription_inactive'
  return 'ok'
}

/** Owners publish free. The email must be verified: anyone can sign up typing someone else's address. */
export function isOwner({ email, email_verified }: { email?: string | null; email_verified?: boolean }, list = process.env.OWNER_EMAILS || ''): boolean {
  return !!email && email_verified === true && list.split(',').map((e) => e.trim()).filter(Boolean).includes(email)
}

type PaidInvoice = { payments?: { data?: { is_default?: boolean; payment?: { payment_intent?: string | { id: string } | null } }[] } | null }

/** The Stripe payments to give back for a set of paid invoices. Free invoices have none. */
export function refundablePayments(invoices: PaidInvoice[]): string[] {
  const ids = invoices.map((i) => i.payments?.data?.find((p) => p.is_default)?.payment?.payment_intent)
  return [...new Set(ids.map((p) => (typeof p === 'string' ? p : p?.id)).filter((id): id is string => !!id))]
}
