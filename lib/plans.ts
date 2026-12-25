/** Every price and promise the site shows. The amounts must match the live Stripe prices: /api/admin/verify-stripe checks them. */
export const PLANS = {
  starter: { name: 'Starter', monthly: 9, yearly: 79, line: 'One-page website' },
  pro: { name: 'Pro', monthly: 19, yearly: 169, line: 'A separate page for each part of your business' },
} as const

export const BRANDING_REMOVAL_MONTHLY = 3

/** Customer sites moved hosts on 25 Dec 2026. Buying or connecting a domain still points at the old host, so it is not sold until that is rebuilt. */
export const CUSTOM_DOMAINS_READY = false

export const SITE_DOMAIN = 'craftmypage.com'

/** Where buyers come back to. Never localhost in production: a missing setting used to send people who had paid to a dead address. */
export function appUrl(env: Record<string, string | undefined> = process.env): string {
  const set = env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, '')
  if (set) return set
  return env.NODE_ENV === 'development' ? 'http://localhost:3000' : `https://${SITE_DOMAIN}`
}

/** Names a customer can't take: they are ours, or would look official. */
const RESERVED = new Set(['www', 'app', 'api', 'admin', 'mail', 'email', 'smtp', 'ftp', 'blog', 'help', 'support', 'status', 'billing', 'login', 'auth', 'account', 'secure', 'pay', 'cdn', 'uploads', 'images', 'assets', 'static', 'demo', 'test', 'dev', 'staging'])

export function subdomainProblem(s: unknown): string | null {
  if (typeof s !== 'string' || !/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/.test(s)) return 'Use lowercase letters, numbers and hyphens only.'
  if (s.length < 3 || s.length > 40) return 'The address must be 3 to 40 characters.'
  if (RESERVED.has(s)) return 'That address is not available. Try another.'
  return null
}

export function toSubdomain(name: string): string {
  return name.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f'’]/g, '').replace(/[^a-z0-9]+/g, '-').slice(0, 40).replace(/^-+|-+$/g, '')
}
