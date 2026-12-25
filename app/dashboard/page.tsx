'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import CustomDomainSetup from '@/components/CustomDomainSetup'
import DomainSearch from '@/components/DomainSearch'
import FormSubmissions from '@/components/FormSubmissions'
import { palettes } from '@/lib/template-data'
import { BRANDING_REMOVAL_MONTHLY, CUSTOM_DOMAINS_READY, PLANS, SITE_DOMAIN } from '@/lib/plans'

interface BillingInfo {
  plan: string
  subscriptionStatus: string | null
  subscriptionCurrentPeriodEnd: string | null
  domainRenewals: {
    siteId: string
    domain: string
    expiresAt: string | null
    renewalStatus: string | null
    autoRenew: boolean
  }[]
}

interface SiteRecord {
  id: string
  subdomain: string
  customDomain: string | null
  content: {
    businessName: string
    tagline: string
    description: string
    palette: string
    services: { title: string; description: string; price: string; duration: string }[]
    testimonials: { quote: string; name: string; role: string }[]
    contact: { email: string; phone: string; location: string }
    social: { instagram: string; facebook: string; twitter: string }
  }
  palette: string
  cfDeploymentUrl: string | null
  hideBranding: boolean
  status: string
  publishedAt: string | null
  createdAt: string
  updatedAt: string
}

const paletteName = (id: string) => palettes.find((p) => p.id === id)?.name || id
const paletteGradient = (id: string) => {
  const p = palettes.find((x) => x.id === id) || palettes[0]
  return `linear-gradient(135deg, ${p.darkBg} 0%, ${p.accent} 100%)`
}

const renewalStatusConfig: Record<string, { label: string; colour: string }> = {
  reminder_sent: { label: 'Reminder sent', colour: 'text-brand-700 bg-brand-50' },
  invoice_created: { label: 'Invoice pending', colour: 'text-amber-700 bg-amber-50' },
  paid: { label: 'Renewed', colour: 'text-green-700 bg-green-50' },
  retry_pending: { label: 'Payment retry pending', colour: 'text-orange-700 bg-orange-50' },
  auto_renew_off: { label: 'Renewal paused', colour: 'text-red-700 bg-red-50' },
}

function formatDate(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

function formatRelativeDate(iso: string): string {
  const d = new Date(iso)
  const now = new Date()
  const diffMs = now.getTime() - d.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  return formatDate(iso)
}

function getPlanBadge(plan: string) {
  switch (plan) {
    case 'pro':
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold text-purple-700 bg-purple-100">
          Pro
        </span>
      )
    case 'starter':
    case 'launch':
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold text-brand-700 bg-brand-100">
          Starter
        </span>
      )
    default:
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold text-neutral-600 bg-neutral-200">
          Free
        </span>
      )
  }
}

function DomainSetupTabs({ siteId, subdomain, onConnected }: { siteId: string; subdomain: string; onConnected: (domain: string) => void }) {
  const [tab, setTab] = useState<'search' | 'own'>('search')

  return (
    <div className="mt-4">
      <div className="flex gap-1 p-1 bg-neutral-100 rounded-lg mb-0">
        <button
          onClick={() => setTab('search')}
          className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
            tab === 'search' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-700'
          }`}
        >
          Find a domain
        </button>
        <button
          onClick={() => setTab('own')}
          className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
            tab === 'own' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-700'
          }`}
        >
          I already have one
        </button>
      </div>
      {tab === 'search' ? (
        <DomainSearch siteId={siteId} subdomain={subdomain} />
      ) : (
        <CustomDomainSetup siteId={siteId} onConnected={onConnected} />
      )}
    </div>
  )
}

export default function DashboardPage() {
  const router = useRouter()
  const [sites, setSites] = useState<SiteRecord[]>([])
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [domainSetupSiteId, setDomainSetupSiteId] = useState<string | null>(null)
  const [billing, setBilling] = useState<BillingInfo | null>(null)
  const [billingLoading, setBillingLoading] = useState(false)

  useEffect(() => {
    async function loadSites() {
      try {
        const res = await fetch('/api/sites')
        if (res.status === 401) {
          window.location.href = '/auth/login?returnTo=/dashboard'
          return
        }
        if (!res.ok) throw new Error('Failed to load sites')
        const data = await res.json()
        setSites(data.sites || [])
      } catch {
        setError('Could not load your sites. Please try again.')
      }
      setLoaded(true)
    }

    async function loadBilling() {
      try {
        const res = await fetch('/api/billing/status')
        if (res.ok) {
          const data = await res.json()
          setBilling(data)
        }
      } catch {
        // Billing info is non-critical, fail silently
      }
    }

    loadSites()
    loadBilling()
  }, [])

  function handleEdit(site: SiteRecord) {
    localStorage.setItem('craftmypage_edit_site', JSON.stringify(site))
    router.push(`/generate?edit=${site.id}`)
  }

  async function handleManageBilling() {
    setBillingLoading(true)
    try {
      const res = await fetch('/api/billing/portal', { method: 'POST' })
      if (res.ok) {
        const data = await res.json()
        window.location.href = data.url
      }
    } catch {
      setError('Could not open billing portal. Please try again.')
    }
    setBillingLoading(false)
  }

  async function handleRemoveBranding(siteId: string, subdomain: string) {
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier: 'branding_removal', siteId, subdomain }),
      })
      if (res.ok) {
        const data = await res.json()
        window.location.href = data.url
      } else {
        const data = await res.json()
        setError(data.error || 'Could not start checkout.')
      }
    } catch {
      setError('Could not start checkout. Please try again.')
    }
  }

  async function handleCancelPlan() {
    const confirmed = window.confirm(
      'Are you sure you want to cancel your plan? Your sites will be suspended at the end of your current billing period.'
    )
    if (!confirmed) return
    setBillingLoading(true)
    try {
      const res = await fetch('/api/billing/cancel', { method: 'POST' })
      if (res.ok) {
        setNotice('Your plan is cancelled. Your sites stay live until the end of the time you have paid for.')
      } else {
        setError('Could not cancel your plan. Please try again.')
      }
    } catch {
      setError('Could not cancel your plan. Please try again.')
    }
    setBillingLoading(false)
  }

  async function handleUpgrade() {
    if (!window.confirm('Move to Pro now? Your card is charged the difference for the time left on your plan.')) return
    setBillingLoading(true)
    setError('')
    try {
      const res = await fetch('/api/billing/upgrade', { method: 'POST' })
      const data = await res.json()
      if (res.ok) {
        setNotice('You are on Pro. Your site now has a page for each part.')
        setBilling((b) => b && { ...b, plan: 'pro' })
      } else setError(data.error)
    } catch {
      setError('Could not change your plan. Please try again.')
    }
    setBillingLoading(false)
  }

  async function handleRefund() {
    if (!window.confirm('Get your money back and take your sites offline now? This works within 30 days of subscribing.')) return
    setBillingLoading(true)
    setError('')
    try {
      const res = await fetch('/api/billing/refund', { method: 'POST' })
      const data = await res.json()
      if (res.ok) {
        setNotice('Your refund is on its way back to your card. Banks usually take 5 to 10 days to show it.')
        setBilling((b) => b && { ...b, plan: 'free', subscriptionStatus: 'canceled' })
        setSites((all) => all.map((s) => ({ ...s, status: s.status === 'PUBLISHED' ? 'SUSPENDED' : s.status })))
      } else {
        setError(data.error || 'Could not refund your plan. Please try again.')
      }
    } catch {
      setError('Could not refund your plan. Please try again.')
    }
    setBillingLoading(false)
  }

  const isPaidPlan = billing && billing.plan !== 'free'
  const renewalDate = billing?.subscriptionCurrentPeriodEnd
    ? formatDate(billing.subscriptionCurrentPeriodEnd)
    : null

  const publishedCount = sites.filter(s => s.status === 'PUBLISHED').length
  const latestUpdate = sites.length > 0
    ? sites.reduce((latest, s) => {
        const sDate = new Date(s.updatedAt)
        return sDate > new Date(latest.updatedAt) ? s : latest
      })
    : null

  // Domain renewal info keyed by siteId
  const renewalsBySite = new Map(
    (billing?.domainRenewals || []).map(r => [r.siteId, r])
  )

  // Loading state
  if (!loaded) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center py-24">
            <div className="w-10 h-10 border-2 border-brand-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-neutral-500 text-sm">Loading your sites...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900">
                Welcome back
              </h1>
              {billing && getPlanBadge(billing.plan)}
            </div>
            <p className="text-neutral-500 mt-1">
              Manage your CraftMyPage sites
            </p>
          </div>
          <Link
            href="/generate"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 transition-colors shadow-sm whitespace-nowrap"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Create new site
          </Link>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        {notice && (
          <div role="status" className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800 text-sm">
            {notice}
          </div>
        )}

        {/* Stats row */}
        {sites.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div className="bg-white rounded-xl border border-neutral-200 p-5">
              <p className="text-sm font-medium text-neutral-500">Total sites</p>
              <p className="text-2xl font-bold text-neutral-900 mt-1">{sites.length}</p>
            </div>
            <div className="bg-white rounded-xl border border-neutral-200 p-5">
              <p className="text-sm font-medium text-neutral-500">Published</p>
              <p className="text-2xl font-bold text-neutral-900 mt-1">{publishedCount}</p>
            </div>
            <div className="bg-white rounded-xl border border-neutral-200 p-5">
              <p className="text-sm font-medium text-neutral-500">Latest update</p>
              <p className="text-2xl font-bold text-neutral-900 mt-1">
                {latestUpdate ? formatRelativeDate(latestUpdate.updatedAt) : '--'}
              </p>
            </div>
          </div>
        )}

        {/* Billing section — paid users */}
        {isPaidPlan && billing && (
          <div className="bg-white rounded-xl border border-neutral-200 p-5 mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-sm font-medium text-neutral-900">
                    Your plan: <span className="font-semibold capitalize">{billing.plan === 'launch' ? 'Starter' : billing.plan}</span>
                    {billing.subscriptionStatus && (
                      <span className={`ml-2 text-xs font-medium ${
                        billing.subscriptionStatus === 'active' ? 'text-green-600' :
                        billing.subscriptionStatus === 'past_due' ? 'text-amber-600' :
                        billing.subscriptionStatus === 'canceled' ? 'text-red-600' :
                        'text-neutral-500'
                      }`}>
                        ({billing.subscriptionStatus === 'active' ? 'Active' :
                          billing.subscriptionStatus === 'past_due' ? 'Past due' :
                          billing.subscriptionStatus === 'canceled' ? 'Cancelled' :
                          billing.subscriptionStatus})
                      </span>
                    )}
                  </p>
                </div>
                {billing.subscriptionStatus === 'past_due' && (
                  <p className="text-sm text-amber-600 font-medium">
                    Payment failed. Please update your payment method.
                  </p>
                )}
                {billing.subscriptionStatus === 'canceled' && renewalDate && (
                  <p className="text-sm text-red-600">
                    Your plan will end on {renewalDate}
                  </p>
                )}
                {billing.subscriptionStatus === 'active' && renewalDate && (
                  <p className="text-sm text-neutral-500">
                    Renews: {renewalDate}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={handleManageBilling}
                  disabled={billingLoading}
                  className="px-4 py-2 text-sm font-medium text-neutral-700 bg-neutral-50 border border-neutral-200 rounded-lg hover:bg-neutral-100 transition-colors disabled:opacity-50"
                >
                  Manage billing
                </button>
                {billing.subscriptionStatus !== 'canceled' && (
                  <button
                    onClick={handleCancelPlan}
                    disabled={billingLoading}
                    className="px-4 py-2 text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors disabled:opacity-50"
                  >
                    Cancel plan
                  </button>
                )}
                {billing.subscriptionStatus === 'active' && (
                  <button
                    onClick={handleRefund}
                    disabled={billingLoading}
                    className="px-4 py-2 text-sm font-medium text-neutral-700 bg-neutral-50 border border-neutral-200 rounded-lg hover:bg-neutral-100 transition-colors disabled:opacity-50"
                  >
                    30-day refund
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Analytics link — Starter/Pro users */}
        {billing && (billing.plan === 'pro' || billing.plan === 'starter' || billing.plan === 'launch') && sites.length > 0 && (
          <div className="bg-white rounded-xl border border-neutral-200 p-5 mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-neutral-900">Site analytics</p>
                <p className="text-sm text-neutral-500">View page views and form submissions for your sites.</p>
              </div>
              <Link
                href="/dashboard/analytics"
                className="inline-flex items-center justify-center px-5 py-2 bg-neutral-50 border border-neutral-200 text-neutral-700 text-sm font-medium rounded-lg hover:bg-neutral-100 transition-colors whitespace-nowrap"
              >
                View analytics
              </Link>
            </div>
          </div>
        )}

        {/* Upgrade prompts — free users */}
        {billing && billing.plan === 'free' && sites.length > 0 && (
          <div className="bg-gradient-to-r from-brand-50 to-indigo-50 rounded-xl border border-brand-200 p-5 mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <p className="text-sm text-neutral-700">
                Subscribe to publish your site. Plans start at <span className="font-semibold">£{PLANS.starter.monthly}/mo</span>.
              </p>
              <Link
                href="/#pricing"
                className="inline-flex items-center justify-center px-5 py-2 bg-brand-600 text-white text-sm font-medium rounded-lg hover:bg-brand-700 transition-colors shadow-sm whitespace-nowrap"
              >
                View plans
              </Link>
            </div>
          </div>
        )}

        {/* Upgrade to Pro prompt — Starter users */}
        {billing && (billing.plan === 'starter' || billing.plan === 'launch') && billing.subscriptionStatus === 'active' && (
          <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-xl border border-purple-200 p-5 mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <p className="text-sm text-neutral-700">
                Need more pages? Pro gives each part of your business its own page. £{PLANS.pro.monthly} a month or £{PLANS.pro.yearly} a year, and you only pay the difference now.
              </p>
              <button
                onClick={handleUpgrade}
                disabled={billingLoading}
                className="inline-flex items-center justify-center px-5 py-2 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700 transition-colors shadow-sm whitespace-nowrap disabled:opacity-50"
              >
                Upgrade to Pro
              </button>
            </div>
          </div>
        )}

        {/* Empty state */}
        {sites.length === 0 && !error && (
          <div className="bg-white rounded-xl border border-neutral-200 px-6 py-16 text-center">
            <div className="w-14 h-14 rounded-full bg-brand-50 flex items-center justify-center mx-auto mb-5">
              <svg className="w-7 h-7 text-brand-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-neutral-900 mb-2">
              Create your first site
            </h2>
            <p className="text-neutral-500 mb-8 max-w-md mx-auto leading-relaxed">
              Build a professional website for your business in minutes. Choose a design, add your details, and publish it live with your own subdomain.
            </p>
            <Link
              href="/generate"
              className="inline-flex items-center gap-2 px-6 py-3 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 transition-colors shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              Get started
            </Link>
          </div>
        )}

        {/* Messages from their websites. There is no email alert, so they sit at the top. */}
        {sites.length > 0 && (
          <section className="bg-white rounded-xl border border-neutral-200 p-5 mb-8">
            <h2 className="text-sm font-medium text-neutral-900 mb-3">Messages from your website</h2>
            <FormSubmissions />
          </section>
        )}

        {/* Site cards */}
        {sites.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sites.map(site => {
              const isPublished = site.status === 'PUBLISHED'
              const isSuspended = site.status === 'SUSPENDED'
              const siteUrl = `${site.subdomain}.${SITE_DOMAIN}`
              const gradient = paletteGradient(site.palette)
              const renewal = renewalsBySite.get(site.id)

              return (
                <div
                  key={site.id}
                  className="bg-white rounded-xl border border-neutral-200 overflow-hidden hover:border-neutral-300 hover:shadow-sm transition-all"
                >
                  {/* Colour bar */}
                  <div
                    className="h-2"
                    style={{ background: gradient }}
                  />

                  <div className="p-5">
                    {/* Top row: name + status */}
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <h3 className="text-lg font-semibold text-neutral-900 truncate">
                        {site.content.businessName || 'Untitled site'}
                      </h3>
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium shrink-0 ${
                          isPublished
                            ? 'bg-green-50 text-green-700'
                            : isSuspended
                            ? 'bg-red-50 text-red-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isPublished ? 'bg-green-500' : isSuspended ? 'bg-red-500' : 'bg-amber-500'
                          }`}
                        />
                        {isPublished ? 'Live' : isSuspended ? 'Suspended' : 'Draft'}
                      </span>
                    </div>

                    {/* URL */}
                    {isPublished ? (
                      <a
                        href={`https://${site.customDomain || siteUrl}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-brand-600 hover:text-brand-700 hover:underline truncate block mb-3"
                      >
                        {site.customDomain || siteUrl}
                      </a>
                    ) : (
                      <p className="text-sm text-neutral-400 truncate mb-3">
                        {siteUrl}
                      </p>
                    )}

                    {/* Meta row */}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-400 mb-4">
                      <span>{paletteName(site.palette)}</span>
                      {site.publishedAt && (
                        <>
                          <span className="text-neutral-300">|</span>
                          <span>Published {formatDate(site.publishedAt)}</span>
                        </>
                      )}
                    </div>

                    {/* Custom domain badge */}
                    {site.customDomain && (
                      <div className="flex items-center gap-1.5 mb-4 text-xs text-green-700 bg-green-50 px-2.5 py-1.5 rounded-lg">
                        <svg className="w-3.5 h-3.5 text-green-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="font-medium">{site.customDomain}</span>
                      </div>
                    )}

                    {/* Domain renewal status */}
                    {renewal && renewal.renewalStatus && (
                      <div className={`flex items-center justify-between gap-2 mb-4 text-xs px-2.5 py-1.5 rounded-lg ${renewalStatusConfig[renewal.renewalStatus]?.colour || 'text-neutral-600 bg-neutral-50'}`}>
                        <span className="font-medium">
                          {renewalStatusConfig[renewal.renewalStatus]?.label || renewal.renewalStatus}
                        </span>
                        {renewal.expiresAt && (
                          <span className="text-xs opacity-75">
                            Expires {formatDate(renewal.expiresAt)}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Suspended notice */}
                    {isSuspended && (
                      <div className="mb-4 text-xs text-red-700 bg-red-50 px-2.5 py-1.5 rounded-lg">
                        Site suspended. Subscribe or update payment to restore.
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => handleEdit(site)}
                        className="flex-1 px-4 py-2 text-sm font-medium text-neutral-700 bg-neutral-50 border border-neutral-200 rounded-lg hover:bg-neutral-100 transition-colors"
                      >
                        Edit
                      </button>
                      {billing && (billing.plan === 'pro' || billing.plan === 'starter' || billing.plan === 'launch') && isPublished && (
                        <Link
                          href={`/dashboard/analytics?site=${site.id}`}
                          className="flex-1 px-4 py-2 text-sm font-medium text-center text-neutral-700 bg-neutral-50 border border-neutral-200 rounded-lg hover:bg-neutral-100 transition-colors"
                        >
                          Analytics
                        </Link>
                      )}
                      {isPublished && (
                        <a
                          href={`https://${site.customDomain || siteUrl}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 px-4 py-2 text-sm font-medium text-center text-white bg-brand-600 rounded-lg hover:bg-brand-700 transition-colors"
                        >
                          View site
                        </a>
                      )}
                    </div>

                    {/* Add-on upsells */}
                    {isPublished && isPaidPlan && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {CUSTOM_DOMAINS_READY && !site.customDomain && (
                          <button
                            onClick={() => setDomainSetupSiteId(domainSetupSiteId === site.id ? null : site.id)}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-brand-700 bg-brand-50 border border-brand-200 rounded-lg hover:bg-brand-100 transition-colors"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3" />
                            </svg>
                            Add custom domain
                          </button>
                        )}
                        {!site.hideBranding && (
                          <button
                            onClick={() => handleRemoveBranding(site.id, site.subdomain)}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-brand-700 bg-brand-50 border border-brand-200 rounded-lg hover:bg-brand-100 transition-colors"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                            </svg>
                            Remove branding, £{BRANDING_REMOVAL_MONTHLY}/mo
                          </button>
                        )}
                        {site.hideBranding && (
                          <span className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-green-700 bg-green-50 rounded-lg">
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Branding removed
                          </span>
                        )}
                      </div>
                    )}

                    {/* Inline domain setup */}
                    {domainSetupSiteId === site.id && (
                      <DomainSetupTabs
                        siteId={site.id}
                        subdomain={site.subdomain}
                        onConnected={(newDomain) => {
                          setSites(prev =>
                            prev.map(s =>
                              s.id === site.id ? { ...s, customDomain: newDomain } : s
                            )
                          )
                        }}
                      />
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
