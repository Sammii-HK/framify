import { SITE_DOMAIN } from './plans'

/** What a request's address means: our own site, www, or a customer's site. */
export function readHost(host: string | null): { kind: 'main' } | { kind: 'www' } | { kind: 'uploads' } | { kind: 'site'; subdomain: string } {
  const h = (host || '').toLowerCase().split(':')[0]
  if (!h.endsWith(`.${SITE_DOMAIN}`)) return { kind: 'main' }
  const sub = h.slice(0, -SITE_DOMAIN.length - 1)
  if (sub === 'uploads') return { kind: 'uploads' }
  return sub === 'www' ? { kind: 'www' } : { kind: 'site', subdomain: sub }
}
