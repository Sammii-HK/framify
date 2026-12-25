'use client'

import { useState, useEffect, useRef, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { builderTemplates, palettes, templateShot } from '@/lib/template-data'
import { isProTemplate, isSiteKind, sitePages, siteColours, siteKind, type SiteContent as SavedContent } from '@/lib/site-html'
import { demoSite, withExample } from '@/lib/demo-sites'
import { BRANDING_REMOVAL_MONTHLY, PLANS, SITE_DOMAIN, subdomainProblem, toSubdomain } from '@/lib/plans'
import ImageUpload from '@/components/ImageUpload'
import SitePreview from '@/components/SitePreview'

interface Service {
  title: string
  description: string
  price: string
  duration: string
}

interface Testimonial {
  quote: string
  name: string
  role: string
}

interface Treatment {
  name: string
  price: string
  duration: string
}

interface TeamMember {
  name: string
  role: string
}

interface MenuItem {
  name: string
  description: string
  price: string
}

interface MenuCategory {
  name: string
  items: MenuItem[]
}

interface OpeningHour {
  day: string
  hours: string
}

interface Project {
  title: string
  description: string
  imageUrl?: string
}

interface ProcessStep {
  title: string
  description: string
}

interface SiteContent {
  templateType: string
  businessName: string
  tagline: string
  description: string
  palette: string
  theme: 'light' | 'dark'
  services: Service[]
  testimonials: Testimonial[]
  contact: {
    email: string
    phone: string
    location: string
  }
  social: {
    instagram: string
    facebook: string
    twitter: string
  }
  images?: { hero?: string; gallery: { url: string; alt: string }[] }
  // Template-specific optional fields
  coverageArea?: string
  accreditations?: string[]
  emergencyAvailable?: boolean
  treatments?: Treatment[]
  teamMembers?: TeamMember[]
  bookingUrl?: string
  menuCategories?: MenuCategory[]
  openingHours?: OpeningHour[]
  cuisineType?: string
  projects?: Project[]
  specialisms?: string[]
  processSteps?: ProcessStep[]
}

const defaultDays: OpeningHour[] = [
  { day: 'Monday', hours: '' },
  { day: 'Tuesday', hours: '' },
  { day: 'Wednesday', hours: '' },
  { day: 'Thursday', hours: '' },
  { day: 'Friday', hours: '' },
  { day: 'Saturday', hours: '' },
  { day: 'Sunday', hours: '' },
]

const defaultContent: SiteContent = {
  templateType: '',
  businessName: '',
  tagline: '',
  description: '',
  palette: 'steel-blue',
  theme: 'light',
  services: [
    { title: '', description: '', price: '', duration: '' },
    { title: '', description: '', price: '', duration: '' },
    { title: '', description: '', price: '', duration: '' },
  ],
  testimonials: [
    { quote: '', name: '', role: '' },
    { quote: '', name: '', role: '' },
    { quote: '', name: '', role: '' },
  ],
  contact: { email: '', phone: '', location: '' },
  social: { instagram: '', facebook: '', twitter: '' },
  images: { gallery: [] },
}

/** Switches design without losing anything already typed, and opens the boxes that design uses. */
function withTemplate(content: SiteContent, id: string, keepPalette: boolean): SiteContent {
  const next = { ...content, templateType: id }
  if (!keepPalette) next.palette = demoSite(id)?.palette || content.palette
  const base = siteKind(id).base
  if (base === 'salon') {
    next.treatments = content.treatments || [{ name: '', price: '', duration: '' }]
    next.teamMembers = content.teamMembers || [{ name: '', role: '' }]
  } else if (base === 'restaurant') {
    next.menuCategories = content.menuCategories || [{ name: '', items: [{ name: '', description: '', price: '' }] }]
    next.openingHours = content.openingHours || [...defaultDays]
  } else if (base === 'portfolio') {
    next.projects = content.projects || [{ title: '', description: '', imageUrl: '' }]
  } else if (base === 'consultant') {
    next.specialisms = content.specialisms || []
    next.processSteps = content.processSteps || [{ title: '', description: '' }]
  }
  return next
}

const STEP_NAMES = { standard: 'Services', trades: 'Services and areas', salon: 'Prices and team', restaurant: 'Menu and hours', portfolio: 'Your work', consultant: 'What you do' }

function getSteps(templateType: string): string[] {
  return ['Design', 'Your business', 'Colours', STEP_NAMES[siteKind(templateType).base], 'Reviews', 'Contact', 'Go live']
}

const DRAFT = 'craftmypage_draft'

export default function GeneratePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-neutral-50 flex items-center justify-center"><div className="w-10 h-10 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" /></div>}>
      <GeneratePageInner />
    </Suspense>
  )
}

function GeneratePageInner() {
  const searchParams = useSearchParams()
  const [content, setContent] = useState<SiteContent>(defaultContent)
  const [step, setStep] = useState(0)
  const [publishing, setPublishing] = useState(false)
  const [publishedUrl, setPublishedUrl] = useState<string | null>(null)
  const [publishError, setPublishError] = useState('')
  const [checkingOut, setCheckingOut] = useState<string | null>(null)
  const [paid, setPaid] = useState(false)
  const [subdomain, setSubdomain] = useState('')
  const [editingSiteId, setEditingSiteId] = useState<string | null>(null)
  const [account, setAccount] = useState<{ plan: string; canPublish: boolean } | null>(null)
  const [wantPro, setWantPro] = useState(false)
  const [interval, setInterval] = useState<'monthly' | 'yearly'>('monthly')
  const [peek, setPeek] = useState(false)
  const loaded = useRef(false)
  const pickedPalette = useRef(false)
  const [newAccreditation, setNewAccreditation] = useState('')
  const [newSpecialism, setNewSpecialism] = useState('')

  // Pick up where they left off: a site they are editing, or the draft in this browser.
  useEffect(() => {
    if (loaded.current) return
    loaded.current = true
    fetch('/api/billing/status').then((r) => (r.ok ? r.json() : null)).then((b) => b && setAccount({ plan: b.plan, canPublish: b.canPublish })).catch(() => {})

    const editId = searchParams.get('edit')
    let next: SiteContent = defaultContent
    let slug = ''
    let siteId: string | null = null
    try {
      const site = editId ? JSON.parse(localStorage.getItem('craftmypage_edit_site') || 'null') : null
      const draft = JSON.parse(localStorage.getItem(DRAFT) || 'null')
      if (site?.id === editId && site?.content) {
        next = { ...defaultContent, ...site.content }
        slug = site.subdomain || ''
        siteId = site.id
        pickedPalette.current = true
      } else if (draft?.content) {
        next = { ...defaultContent, ...draft.content }
        slug = draft.subdomain || ''
        siteId = draft.siteId || null
        pickedPalette.current = !!draft.pickedPalette
        setWantPro(!!draft.wantPro)
        if (searchParams.get('subscribed') === 'true' || searchParams.get('resume')) setStep(6)
      }
    } catch {
      // A damaged draft is ignored: they start fresh.
    }

    const wanted = searchParams.get('template') || ''
    if (!editId && isSiteKind(wanted)) {
      next = withTemplate(next, wanted, pickedPalette.current)
      setWantPro(isProTemplate(wanted))
      setStep(1)
    }
    const colour = searchParams.get('palette') || ''
    if (palettes.some((p) => p.id === colour)) {
      next = { ...next, palette: colour }
      pickedPalette.current = true
    }
    const theme = searchParams.get('theme')
    if (theme === 'dark' || theme === 'light') next = { ...next, theme }

    setContent(next)
    setSubdomain(slug)
    setEditingSiteId(siteId)

    // Back from paying: unlock the account, then put the site live without another click.
    const paidSession = searchParams.get('session_id')
    if (searchParams.get('subscribed') === 'true' && paidSession) {
      setPaid(true)
      setStep(6)
      finishPurchase(paidSession, next, slug)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  // Keep a copy as they type, so closing the page or signing in never loses their work.
  useEffect(() => {
    if (!loaded.current || !content.templateType || publishedUrl) return
    localStorage.setItem(DRAFT, JSON.stringify({ content, subdomain, siteId: editingSiteId, wantPro, pickedPalette: pickedPalette.current }))
  }, [content, subdomain, editingSiteId, wantPro, publishedUrl])

  async function finishPurchase(sessionId: string, site: SiteContent, slug: string) {
    setPublishing(true)
    setPublishError('')
    try {
      const res = await fetch('/api/checkout/confirm', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sessionId }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setAccount({ plan: data.plan, canPublish: true })
      setWantPro(data.plan === 'pro')
      await publish(site, slug)
    } catch (err) {
      setPublishError(err instanceof Error && err.message ? err.message : 'Your payment is safe, but we could not finish. Press publish to try again.')
      setPublishing(false)
    }
  }

  const steps = getSteps(content.templateType)
  const base = siteKind(content.templateType).base
  const slug = subdomain || toSubdomain(content.businessName)
  const isPro = account?.canPublish ? account.plan === 'pro' : wantPro
  const mine = content as SavedContent
  const sample = withExample(mine)
  const photos = [...(content.images?.hero ? [{ url: content.images.hero, alt: '' }] : []), ...(content.images?.gallery || [])]
    .map((p) => ({ ...p, filename: p.url.split('/').slice(3).join('/') }))
  const lastStep = steps.length - 1

  function updateService(index: number, field: keyof Service, value: string) {
    const updated = [...content.services]
    updated[index] = { ...updated[index], [field]: value }
    setContent({ ...content, services: updated })
  }

  function updateTestimonial(index: number, field: keyof Testimonial, value: string) {
    const updated = [...content.testimonials]
    updated[index] = { ...updated[index], [field]: value }
    setContent({ ...content, testimonials: updated })
  }

  function updateTreatment(index: number, field: keyof Treatment, value: string) {
    const treatments = [...(content.treatments || [])]
    treatments[index] = { ...treatments[index], [field]: value }
    setContent({ ...content, treatments })
  }

  function addTreatment() {
    setContent({ ...content, treatments: [...(content.treatments || []), { name: '', price: '', duration: '' }] })
  }

  function removeTreatment(index: number) {
    const treatments = [...(content.treatments || [])]
    treatments.splice(index, 1)
    setContent({ ...content, treatments })
  }

  function updateTeamMember(index: number, field: keyof TeamMember, value: string) {
    const teamMembers = [...(content.teamMembers || [])]
    teamMembers[index] = { ...(teamMembers[index] || { name: '', role: '' }), [field]: value }
    setContent({ ...content, teamMembers })
  }

  function addTeamMember() {
    setContent({ ...content, teamMembers: [...(content.teamMembers || []), { name: '', role: '' }] })
  }

  function removeTeamMember(index: number) {
    const teamMembers = [...(content.teamMembers || [])]
    teamMembers.splice(index, 1)
    setContent({ ...content, teamMembers })
  }

  function updateMenuCategory(catIndex: number, field: 'name', value: string) {
    const cats = [...(content.menuCategories || [])]
    cats[catIndex] = { ...cats[catIndex], [field]: value }
    setContent({ ...content, menuCategories: cats })
  }

  function updateMenuItem(catIndex: number, itemIndex: number, field: keyof MenuItem, value: string) {
    const cats = [...(content.menuCategories || [])]
    const items = [...cats[catIndex].items]
    items[itemIndex] = { ...items[itemIndex], [field]: value }
    cats[catIndex] = { ...cats[catIndex], items }
    setContent({ ...content, menuCategories: cats })
  }

  function addMenuCategory() {
    setContent({
      ...content,
      menuCategories: [...(content.menuCategories || []), { name: '', items: [{ name: '', description: '', price: '' }] }],
    })
  }

  function removeMenuCategory(index: number) {
    const cats = [...(content.menuCategories || [])]
    cats.splice(index, 1)
    setContent({ ...content, menuCategories: cats })
  }

  function addMenuItem(catIndex: number) {
    const cats = [...(content.menuCategories || [])]
    cats[catIndex] = { ...cats[catIndex], items: [...cats[catIndex].items, { name: '', description: '', price: '' }] }
    setContent({ ...content, menuCategories: cats })
  }

  function removeMenuItem(catIndex: number, itemIndex: number) {
    const cats = [...(content.menuCategories || [])]
    const items = [...cats[catIndex].items]
    items.splice(itemIndex, 1)
    cats[catIndex] = { ...cats[catIndex], items }
    setContent({ ...content, menuCategories: cats })
  }

  function updateOpeningHour(index: number, hours: string) {
    const oh = [...(content.openingHours || defaultDays)]
    oh[index] = { ...oh[index], hours }
    setContent({ ...content, openingHours: oh })
  }

  function updateProject(index: number, field: keyof Project, value: string) {
    const projects = [...(content.projects || [])]
    projects[index] = { ...projects[index], [field]: value }
    setContent({ ...content, projects })
  }

  function addProject() {
    setContent({ ...content, projects: [...(content.projects || []), { title: '', description: '', imageUrl: '' }] })
  }

  function removeProject(index: number) {
    const projects = [...(content.projects || [])]
    projects.splice(index, 1)
    setContent({ ...content, projects })
  }

  function updateProcessStep(index: number, field: keyof ProcessStep, value: string) {
    const processSteps = [...(content.processSteps || [])]
    processSteps[index] = { ...processSteps[index], [field]: value }
    setContent({ ...content, processSteps })
  }

  function addProcessStep() {
    setContent({ ...content, processSteps: [...(content.processSteps || []), { title: '', description: '' }] })
  }

  function removeProcessStep(index: number) {
    const processSteps = [...(content.processSteps || [])]
    processSteps.splice(index, 1)
    setContent({ ...content, processSteps })
  }

  function addAccreditation() {
    const val = newAccreditation.trim()
    if (!val) return
    setContent({ ...content, accreditations: [...(content.accreditations || []), val] })
    setNewAccreditation('')
  }

  function removeAccreditation(index: number) {
    const acc = [...(content.accreditations || [])]
    acc.splice(index, 1)
    setContent({ ...content, accreditations: acc })
  }

  function addSpecialism() {
    const val = newSpecialism.trim()
    if (!val) return
    setContent({ ...content, specialisms: [...(content.specialisms || []), val] })
    setNewSpecialism('')
  }

  function removeSpecialism(index: number) {
    const specs = [...(content.specialisms || [])]
    specs.splice(index, 1)
    setContent({ ...content, specialisms: specs })
  }

  function selectTemplate(id: string) {
    setContent(withTemplate(content, id, pickedPalette.current))
    setWantPro(isProTemplate(id))
  }

  function saveDraft() {
    localStorage.setItem(DRAFT, JSON.stringify({ content, subdomain: slug, siteId: editingSiteId, wantPro, pickedPalette: pickedPalette.current }))
  }

  function signIn() {
    saveDraft()
    window.location.href = `/auth/login?returnTo=${encodeURIComponent('/generate?resume=1')}`
  }

  async function publish(site: SiteContent, address: string) {
    setPublishing(true)
    setPublishError('')
    try {
      const res = await fetch('/api/publish-site', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ content: site, subdomain: address }) })
      const data = await res.json()
      if (res.status === 401) return signIn()
      if (!data.url) return setPublishError(data.message || data.error || 'That did not publish. Please try again.')
      setPublishedUrl(data.url)
      setSubdomain(data.subdomain)
      setEditingSiteId(data.id)
      localStorage.removeItem(DRAFT)
      localStorage.removeItem('craftmypage_edit_site')
    } catch {
      setPublishError('That did not publish. Check your connection and try again.')
    } finally {
      setPublishing(false)
    }
  }

  async function handleCheckout(tier: 'starter' | 'pro') {
    setCheckingOut(tier)
    setPublishError('')
    try {
      saveDraft()
      const res = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tier, interval, subdomain: slug }) })
      const data = await res.json()
      if (res.status === 401) return signIn()
      if (data.url) window.location.href = data.url
      else setPublishError(data.error || 'Checkout did not open. Please try again.')
    } catch {
      setPublishError('Checkout did not open. Please try again.')
    } finally {
      setCheckingOut(null)
    }
  }

  const inputClass = "w-full p-3 rounded-lg border border-neutral-300 bg-white text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
  const labelClass = "block text-sm font-medium text-neutral-700 mb-1"
  const addBtnClass = "text-sm text-brand-600 hover:text-brand-700 font-medium mt-2"
  const removeBtnClass = "text-sm text-red-500 hover:text-red-600"
  const tagClass = "inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-100 text-neutral-700 text-sm"

  const problem = subdomainProblem(slug)
  const todo = [
    ...(content.businessName.trim() ? [] : ['Add your business name.']),
    ...(content.businessName.trim() && problem ? [problem] : []),
    ...(content.contact.email || content.contact.phone ? [] : ['Add a phone number or email, so people can reach you.']),
  ]
  const ready = !!content.businessName.trim() && !problem
  const proPages = sitePages(mine)

  // Map step index to content type
  // Steps: 0=Template, 1=Business, 2=Style, 3=Template-specific, 4=Testimonials, 5=Contact, 6=Preview
  const stepIndex = {
    template: 0,
    business: 1,
    style: 2,
    templateSpecific: 3,
    testimonials: 4,
    contact: 5,
    preview: 6,
  }

  return (
    <div className="min-h-screen bg-neutral-50 py-12 px-4">
      <div className={`mx-auto ${step === 0 || publishedUrl ? 'max-w-5xl' : 'max-w-6xl lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10'}`}>
        <div className="min-w-0">
        <h1 className="text-3xl font-bold text-neutral-900 mb-2">Build your website</h1>
        <p className="text-neutral-500 mb-8">Free to build. You only pay when you want it live.</p>

        {/* Step indicator */}
        <div className="flex gap-1 mb-4">
          {steps.map((s, i) => (
            <button
              key={s}
              type="button"
              aria-label={`Step ${i + 1}: ${s}`}
              aria-current={i === step ? 'step' : undefined}
              disabled={!content.templateType}
              onClick={() => setStep(i)}
              className="group flex-1 py-3"
            >
              <span className={`block h-1.5 rounded-full transition-colors ${i <= step ? 'bg-brand-500' : 'bg-neutral-200 group-hover:bg-neutral-300'}`} />
            </button>
          ))}
        </div>
        <p className="text-sm text-neutral-500 mb-6">Step {step + 1} of {steps.length}: {steps[step]}</p>

        {/* Step 0: Template picker */}
        {step === stepIndex.template && (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            {builderTemplates.map((t) => (
              <button
                key={t.type}
                type="button"
                aria-pressed={content.templateType === t.type}
                onClick={() => { selectTemplate(t.type); setStep(1); window.scrollTo({ top: 0 }) }}
                className={`overflow-hidden rounded-xl border-2 bg-white text-left transition-all ${
                  content.templateType === t.type ? 'border-brand-500 ring-2 ring-brand-200' : 'border-neutral-200 hover:border-neutral-300'
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={templateShot(t.type)} alt="" width={1200} height={750} loading="lazy" className="aspect-[16/10] w-full border-b border-neutral-200 object-cover object-top" />
                <span className="block p-3 sm:p-4">
                  <span className="flex flex-wrap items-center gap-2 font-medium text-neutral-900">
                    {t.name}
                    {t.pages === 'multi' && <span className="rounded-full bg-brand-100 px-2 py-0.5 text-xs font-semibold text-brand-700">Pro</span>}
                  </span>
                  <span className="mt-1 block text-sm text-neutral-500">{t.bestFor}</span>
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Step 1: Business basics */}
        {step === stepIndex.business && (
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Business name</label>
              <input
                className={inputClass}
                placeholder="Hartley Plumbing"
                value={content.businessName}
                onChange={e => setContent({ ...content, businessName: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Tagline</label>
              <input
                className={inputClass}
                placeholder="Quality work you can trust"
                value={content.tagline}
                onChange={e => setContent({ ...content, tagline: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>About your business</label>
              <textarea
                className={inputClass}
                rows={3}
                placeholder="A brief description of what you do and who you serve..."
                value={content.description}
                onChange={e => setContent({ ...content, description: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Your photos</label>
              {editingSiteId ? (
                <ImageUpload
                  siteId={editingSiteId}
                  maxImages={20}
                  existingImages={photos}
                  onUpload={({ url, alt }) => setContent((c) => ({
                    ...c,
                    images: c.images?.hero
                      ? { ...c.images, gallery: [...(c.images.gallery || []), { url, alt }] }
                      : { ...c.images, hero: url, gallery: c.images?.gallery || [] },
                  }))}
                  onDelete={(url) => setContent((c) => ({
                    ...c,
                    images: {
                      hero: c.images?.hero === url ? undefined : c.images?.hero,
                      gallery: (c.images?.gallery || []).filter(g => g.url !== url),
                    },
                  }))}
                  onAltChange={(url, alt) => setContent((c) => ({
                    ...c,
                    images: {
                      ...c.images,
                      gallery: (c.images?.gallery || []).map(g => g.url === url ? { ...g, alt } : g),
                    },
                  }))}
                />
              ) : (
                <p className="text-sm text-neutral-500 p-4 rounded-xl border border-dashed border-neutral-300 bg-neutral-50">
                  You can add up to 20 photos once your site is live. The first one becomes the main picture.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Step 2: Palette selection */}
        {step === stepIndex.style && (
          <div className="space-y-5">
          <div className="flex w-fit rounded-lg bg-neutral-100 p-1" role="group" aria-label="Light or dark">
            {(['light', 'dark'] as const).map((t) => (
              <button key={t} type="button" aria-pressed={content.theme === t} onClick={() => setContent({ ...content, theme: t })} className={`rounded-md px-5 py-2 text-sm font-medium capitalize ${content.theme === t ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500'}`}>
                {t}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {palettes.map((palette) => {
              const c = siteColours(palette, content.theme)
              return (
                <button
                  key={palette.id}
                  type="button"
                  aria-pressed={content.palette === palette.id}
                  onClick={() => { pickedPalette.current = true; setContent({ ...content, palette: palette.id }) }}
                  className={`rounded-xl border-2 bg-white p-3 text-left transition-all ${
                    content.palette === palette.id ? 'border-brand-500 ring-2 ring-brand-200' : 'border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  <span className="mb-2 flex h-14 items-center justify-center gap-3 rounded-lg border border-neutral-200" style={{ backgroundColor: c.bg, color: c.text }}>
                    <span className="text-lg font-semibold">Aa</span>
                    <span className="h-6 w-14 rounded-md" style={{ backgroundColor: c.button }} />
                  </span>
                  <span className="text-sm font-medium text-neutral-900">{palette.name}</span>
                </button>
              )
            })}
          </div>
          </div>
        )}

        {/* Step 3: Template-specific fields */}
        {step === stepIndex.templateSpecific && (
          <div className="space-y-6">
            <p className="text-sm text-neutral-400">Fill in what you have. Anything you leave empty stays off your site.</p>
            {/* Standard — Services (same as before) */}
            {base === 'standard' && (
              <>
                {content.services.map((service, i) => (
                  <div key={i} className="p-4 rounded-xl border border-neutral-200 bg-white space-y-3">
                    <p className="text-sm font-medium text-neutral-500">Service {i + 1}</p>
                    <input
                      className={inputClass}
                      placeholder="Emergency Repairs"
                      value={service.title}
                      onChange={e => updateService(i, 'title', e.target.value)}
                    />
                    <textarea
                      className={inputClass}
                      rows={2}
                      placeholder="A brief description of this service..."
                      value={service.description}
                      onChange={e => updateService(i, 'description', e.target.value)}
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        className={inputClass}
                        placeholder="From £75"
                        value={service.price}
                        onChange={e => updateService(i, 'price', e.target.value)}
                      />
                      <input
                        className={inputClass}
                        placeholder="60 minutes"
                        value={service.duration}
                        onChange={e => updateService(i, 'duration', e.target.value)}
                      />
                    </div>
                  </div>
                ))}
              </>
            )}

            {/* Trades */}
            {base === 'trades' && (
              <>
                <div>
                  <label className={labelClass}>Coverage area</label>
                  <input
                    className={inputClass}
                    placeholder="Greater London, Surrey, Kent"
                    value={content.coverageArea || ''}
                    onChange={e => setContent({ ...content, coverageArea: e.target.value })}
                  />
                </div>

                <div>
                  <label className={labelClass}>Accreditations</label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {(content.accreditations || []).map((acc, i) => (
                      <span key={i} className={tagClass}>
                        {acc}
                        <button onClick={() => removeAccreditation(i)} className="text-neutral-400 hover:text-red-500">&times;</button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      className={inputClass}
                      placeholder="Gas Safe, NICEIC, NAPIT..."
                      value={newAccreditation}
                      onChange={e => setNewAccreditation(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addAccreditation() } }}
                    />
                    <button
                      onClick={addAccreditation}
                      className="px-4 py-2 text-sm bg-neutral-100 text-neutral-700 rounded-lg hover:bg-neutral-200 whitespace-nowrap"
                    >
                      Add
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={content.emergencyAvailable ?? false}
                      onChange={e => setContent({ ...content, emergencyAvailable: e.target.checked })}
                    />
                    <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-600"></div>
                  </label>
                  <span className="text-sm font-medium text-neutral-700">Emergency callout available</span>
                </div>

                <hr className="border-neutral-200" />
                <p className="text-sm font-medium text-neutral-700">Services</p>
                {content.services.map((service, i) => (
                  <div key={i} className="p-4 rounded-xl border border-neutral-200 bg-white space-y-3">
                    <p className="text-sm font-medium text-neutral-500">Service {i + 1}</p>
                    <input
                      className={inputClass}
                      placeholder="Boiler installation"
                      value={service.title}
                      onChange={e => updateService(i, 'title', e.target.value)}
                    />
                    <textarea
                      className={inputClass}
                      rows={2}
                      placeholder="A brief description of this service..."
                      value={service.description}
                      onChange={e => updateService(i, 'description', e.target.value)}
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        className={inputClass}
                        placeholder="From £75"
                        value={service.price}
                        onChange={e => updateService(i, 'price', e.target.value)}
                      />
                      <input
                        className={inputClass}
                        placeholder="2 hours"
                        value={service.duration}
                        onChange={e => updateService(i, 'duration', e.target.value)}
                      />
                    </div>
                  </div>
                ))}
              </>
            )}

            {/* Salon */}
            {base === 'salon' && (
              <>
                <div>
                  <label className={labelClass}>Booking URL (optional)</label>
                  <input
                    className={inputClass}
                    placeholder="https://booksy.com/your-salon"
                    value={content.bookingUrl || ''}
                    onChange={e => setContent({ ...content, bookingUrl: e.target.value })}
                  />
                </div>

                <div>
                  <p className="text-sm font-medium text-neutral-700 mb-3">Treatments</p>
                  {(content.treatments || []).map((treatment, i) => (
                    <div key={i} className="p-4 rounded-xl border border-neutral-200 bg-white space-y-3 mb-3">
                      <div className="flex justify-between items-center">
                        <p className="text-sm font-medium text-neutral-500">Treatment {i + 1}</p>
                        {(content.treatments || []).length > 1 && (
                          <button onClick={() => removeTreatment(i)} className={removeBtnClass}>Remove</button>
                        )}
                      </div>
                      <input
                        className={inputClass}
                        placeholder="Cut and blow dry"
                        value={treatment.name}
                        onChange={e => updateTreatment(i, 'name', e.target.value)}
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          className={inputClass}
                          placeholder="£45"
                          value={treatment.price}
                          onChange={e => updateTreatment(i, 'price', e.target.value)}
                        />
                        <input
                          className={inputClass}
                          placeholder="45 minutes"
                          value={treatment.duration}
                          onChange={e => updateTreatment(i, 'duration', e.target.value)}
                        />
                      </div>
                    </div>
                  ))}
                  <button onClick={addTreatment} className={addBtnClass}>+ Add another treatment</button>
                </div>

                <div>
                  <p className="text-sm font-medium text-neutral-700 mb-3">Team members</p>
                  {(content.teamMembers || []).map((member, i) => (
                    <div key={i} className="p-4 rounded-xl border border-neutral-200 bg-white space-y-3 mb-3">
                      <div className="flex justify-between items-center">
                        <p className="text-sm font-medium text-neutral-500">Team member {i + 1}</p>
                        {(content.teamMembers || []).length > 1 && (
                          <button onClick={() => removeTeamMember(i)} className={removeBtnClass}>Remove</button>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          className={inputClass}
                          placeholder="Sarah"
                          value={member.name}
                          onChange={e => updateTeamMember(i, 'name', e.target.value)}
                        />
                        <input
                          className={inputClass}
                          placeholder="Senior stylist"
                          value={member.role}
                          onChange={e => updateTeamMember(i, 'role', e.target.value)}
                        />
                      </div>
                    </div>
                  ))}
                  <button onClick={addTeamMember} className={addBtnClass}>+ Add another team member</button>
                </div>
              </>
            )}

            {/* Restaurant */}
            {base === 'restaurant' && (
              <>
                <div>
                  <label className={labelClass}>Cuisine type</label>
                  <input
                    className={inputClass}
                    placeholder="Italian, Indian, Modern British..."
                    value={content.cuisineType || ''}
                    onChange={e => setContent({ ...content, cuisineType: e.target.value })}
                  />
                </div>

                <div>
                  <p className="text-sm font-medium text-neutral-700 mb-3">Menu</p>
                  {(content.menuCategories || []).map((cat, ci) => (
                    <div key={ci} className="p-4 rounded-xl border border-neutral-200 bg-white space-y-3 mb-4">
                      <div className="flex justify-between items-center">
                        <input
                          className={`${inputClass} font-medium`}
                          placeholder="Starters, Mains, Desserts..."
                          value={cat.name}
                          onChange={e => updateMenuCategory(ci, 'name', e.target.value)}
                        />
                        {(content.menuCategories || []).length > 1 && (
                          <button onClick={() => removeMenuCategory(ci)} className={`${removeBtnClass} ml-2 whitespace-nowrap`}>Remove category</button>
                        )}
                      </div>
                      {cat.items.map((item, ii) => (
                        <div key={ii} className="pl-3 border-l-2 border-neutral-100 space-y-2">
                          <div className="flex justify-between items-center">
                            <p className="text-xs text-neutral-400">Item {ii + 1}</p>
                            {cat.items.length > 1 && (
                              <button onClick={() => removeMenuItem(ci, ii)} className={removeBtnClass}>Remove</button>
                            )}
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <input
                              className={inputClass}
                              placeholder="Dish name"
                              value={item.name}
                              onChange={e => updateMenuItem(ci, ii, 'name', e.target.value)}
                            />
                            <input
                              className={inputClass}
                              placeholder="Description"
                              value={item.description}
                              onChange={e => updateMenuItem(ci, ii, 'description', e.target.value)}
                            />
                            <input
                              className={inputClass}
                              placeholder="£12.50"
                              value={item.price}
                              onChange={e => updateMenuItem(ci, ii, 'price', e.target.value)}
                            />
                          </div>
                        </div>
                      ))}
                      <button onClick={() => addMenuItem(ci)} className={addBtnClass}>+ Add another item</button>
                    </div>
                  ))}
                  <button onClick={addMenuCategory} className={addBtnClass}>+ Add another category</button>
                </div>

                <div>
                  <p className="text-sm font-medium text-neutral-700 mb-3">Opening hours</p>
                  <div className="space-y-2">
                    {(content.openingHours || defaultDays).map((oh, i) => (
                      <div key={oh.day} className="grid grid-cols-3 gap-3 items-center">
                        <span className="text-sm text-neutral-600">{oh.day}</span>
                        <input
                          className={`${inputClass} col-span-2`}
                          placeholder="9:00 - 22:00 or Closed"
                          value={oh.hours}
                          onChange={e => updateOpeningHour(i, e.target.value)}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Portfolio */}
            {base === 'portfolio' && (
              <>
                <p className="text-sm font-medium text-neutral-700 mb-3">Projects</p>
                {(content.projects || []).map((project, i) => (
                  <div key={i} className="p-4 rounded-xl border border-neutral-200 bg-white space-y-3 mb-3">
                    <div className="flex justify-between items-center">
                      <p className="text-sm font-medium text-neutral-500">Project {i + 1}</p>
                      {(content.projects || []).length > 1 && (
                        <button onClick={() => removeProject(i)} className={removeBtnClass}>Remove</button>
                      )}
                    </div>
                    <input
                      className={inputClass}
                      placeholder="Project title"
                      value={project.title}
                      onChange={e => updateProject(i, 'title', e.target.value)}
                    />
                    <textarea
                      className={inputClass}
                      rows={2}
                      placeholder="Brief description of the project..."
                      value={project.description}
                      onChange={e => updateProject(i, 'description', e.target.value)}
                    />
                    <input
                      className={inputClass}
                      placeholder="Image URL (optional)"
                      value={project.imageUrl || ''}
                      onChange={e => updateProject(i, 'imageUrl', e.target.value)}
                    />
                  </div>
                ))}
                <button onClick={addProject} className={addBtnClass}>+ Add another project</button>
              </>
            )}

            {/* Consultant */}
            {base === 'consultant' && (
              <>
                <div>
                  <label className={labelClass}>Specialisms</label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {(content.specialisms || []).map((spec, i) => (
                      <span key={i} className={tagClass}>
                        {spec}
                        <button onClick={() => removeSpecialism(i)} className="text-neutral-400 hover:text-red-500">&times;</button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      className={inputClass}
                      placeholder="Strategy, leadership, marketing..."
                      value={newSpecialism}
                      onChange={e => setNewSpecialism(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSpecialism() } }}
                    />
                    <button
                      onClick={addSpecialism}
                      className="px-4 py-2 text-sm bg-neutral-100 text-neutral-700 rounded-lg hover:bg-neutral-200 whitespace-nowrap"
                    >
                      Add
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium text-neutral-700 mb-3">Process steps</p>
                  {(content.processSteps || []).map((ps, i) => (
                    <div key={i} className="p-4 rounded-xl border border-neutral-200 bg-white space-y-3 mb-3">
                      <div className="flex justify-between items-center">
                        <p className="text-sm font-medium text-neutral-500">Step {i + 1}</p>
                        {(content.processSteps || []).length > 1 && (
                          <button onClick={() => removeProcessStep(i)} className={removeBtnClass}>Remove</button>
                        )}
                      </div>
                      <input
                        className={inputClass}
                        placeholder="Discovery call"
                        value={ps.title}
                        onChange={e => updateProcessStep(i, 'title', e.target.value)}
                      />
                      <textarea
                        className={inputClass}
                        rows={2}
                        placeholder="What happens in this step..."
                        value={ps.description}
                        onChange={e => updateProcessStep(i, 'description', e.target.value)}
                      />
                    </div>
                  ))}
                  <button onClick={addProcessStep} className={addBtnClass}>+ Add another step</button>
                </div>

                <hr className="border-neutral-200" />
                <p className="text-sm font-medium text-neutral-700">Services</p>
                {content.services.map((service, i) => (
                  <div key={i} className="p-4 rounded-xl border border-neutral-200 bg-white space-y-3">
                    <p className="text-sm font-medium text-neutral-500">Service {i + 1}</p>
                    <input
                      className={inputClass}
                      placeholder="1:1 coaching"
                      value={service.title}
                      onChange={e => updateService(i, 'title', e.target.value)}
                    />
                    <textarea
                      className={inputClass}
                      rows={2}
                      placeholder="A brief description of this service..."
                      value={service.description}
                      onChange={e => updateService(i, 'description', e.target.value)}
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        className={inputClass}
                        placeholder="From £150"
                        value={service.price}
                        onChange={e => updateService(i, 'price', e.target.value)}
                      />
                      <input
                        className={inputClass}
                        placeholder="60 minutes"
                        value={service.duration}
                        onChange={e => updateService(i, 'duration', e.target.value)}
                      />
                    </div>
                  </div>
                ))}
              </>
            )}

            {base !== 'restaurant' && (
              <details className="rounded-xl border border-neutral-200 bg-white p-4" open={!!content.openingHours?.some((h) => h.hours)}>
                <summary className="cursor-pointer text-sm font-medium text-neutral-700">Opening hours</summary>
                <div className="mt-4 space-y-2">
                  {(content.openingHours || defaultDays).map((oh, i) => (
                    <label key={oh.day} className="grid grid-cols-3 items-center gap-3 text-sm text-neutral-600">
                      {oh.day}
                      <input className={`${inputClass} col-span-2`} placeholder="9am to 5pm, or Closed" value={oh.hours} onChange={e => updateOpeningHour(i, e.target.value)} />
                    </label>
                  ))}
                </div>
              </details>
            )}
            {base !== 'salon' && (
              <details className="rounded-xl border border-neutral-200 bg-white p-4" open={!!content.teamMembers?.some((m) => m.name)}>
                <summary className="cursor-pointer text-sm font-medium text-neutral-700">Your team</summary>
                <div className="mt-4 space-y-3">
                  {(content.teamMembers?.length ? content.teamMembers : [{ name: '', role: '' }]).map((m, i) => (
                    <div key={i} className="grid grid-cols-2 gap-3">
                      <input aria-label={`Name of person ${i + 1}`} className={inputClass} placeholder="Name" value={m.name} onChange={e => updateTeamMember(i, 'name', e.target.value)} />
                      <input aria-label={`What person ${i + 1} does`} className={inputClass} placeholder="What they do" value={m.role} onChange={e => updateTeamMember(i, 'role', e.target.value)} />
                    </div>
                  ))}
                  <button type="button" onClick={addTeamMember} className={addBtnClass}>+ Add another person</button>
                </div>
              </details>
            )}
          </div>
        )}

        {/* Step 4: Testimonials */}
        {step === stepIndex.testimonials && (
          <div className="space-y-6">
            <p className="text-sm text-neutral-400">Only use real reviews. None yet? Skip this and the section stays off your site.</p>
            {content.testimonials.map((testimonial, i) => (
              <div key={i} className="p-4 rounded-xl border border-neutral-200 bg-white space-y-3">
                <p className="text-sm font-medium text-neutral-500">Testimonial {i + 1}</p>
                <textarea
                  className={inputClass}
                  rows={2}
                  placeholder="Brilliant service, would recommend to anyone..."
                  value={testimonial.quote}
                  onChange={e => updateTestimonial(i, 'quote', e.target.value)}
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    className={inputClass}
                    placeholder="James T."
                    value={testimonial.name}
                    onChange={e => updateTestimonial(i, 'name', e.target.value)}
                  />
                  <input
                    className={inputClass}
                    placeholder="Homeowner"
                    value={testimonial.role}
                    onChange={e => updateTestimonial(i, 'role', e.target.value)}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Step 5: Contact */}
        {step === stepIndex.contact && (
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Email</label>
              <input
                className={inputClass}
                type="email"
                placeholder="hello@your-business.com"
                value={content.contact.email}
                onChange={e => setContent({ ...content, contact: { ...content.contact, email: e.target.value } })}
              />
            </div>
            <div>
              <label className={labelClass}>Phone</label>
              <input
                className={inputClass}
                placeholder="+44 123 456 789"
                value={content.contact.phone}
                onChange={e => setContent({ ...content, contact: { ...content.contact, phone: e.target.value } })}
              />
            </div>
            <div>
              <label className={labelClass}>Location</label>
              <input
                className={inputClass}
                placeholder="London, UK"
                value={content.contact.location}
                onChange={e => setContent({ ...content, contact: { ...content.contact, location: e.target.value } })}
              />
            </div>
            <hr className="my-4 border-neutral-200" />
            <p className="text-sm font-medium text-neutral-700">Social links (optional)</p>
            <input
              className={inputClass}
              placeholder="Instagram URL"
              value={content.social.instagram}
              onChange={e => setContent({ ...content, social: { ...content.social, instagram: e.target.value } })}
            />
            <input
              className={inputClass}
              placeholder="Facebook URL"
              value={content.social.facebook}
              onChange={e => setContent({ ...content, social: { ...content.social, facebook: e.target.value } })}
            />
          </div>
        )}

        {/* Step 6: Go live */}
        {step === stepIndex.preview && publishedUrl && (
          <div className="rounded-xl border border-green-200 bg-green-50 p-6 space-y-4" role="status">
            <h2 className="text-xl font-semibold text-green-900">Your site is live</h2>
            <a href={publishedUrl} target="_blank" rel="noopener noreferrer" className="block break-all text-lg text-green-800 underline">{publishedUrl.replace('https://', '')}</a>
            <p className="text-sm text-green-900">Messages from your contact form arrive in your dashboard. You can change your site any time and publish again.</p>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => { setPublishedUrl(null); setStep(1) }} className="rounded-lg bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-800">Add your photos</button>
              <Link href="/dashboard" className="rounded-lg border border-green-300 bg-white px-5 py-2.5 text-sm font-semibold text-green-900 hover:bg-green-100">Go to your dashboard</Link>
            </div>
            <p className="text-xs text-green-900">You can take the CraftMyPage line off the bottom for £{BRANDING_REMOVAL_MONTHLY} a month, from your dashboard.</p>
          </div>
        )}

        {step === stepIndex.preview && !publishedUrl && (
          <div className="space-y-6">
            <div>
              <label className={labelClass} htmlFor="address">Your web address</label>
              <div className="flex items-center gap-2">
                <input id="address" className={inputClass} placeholder={toSubdomain(content.businessName) || 'your-business'} value={subdomain} onChange={e => setSubdomain(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40))} />
                <span className="whitespace-nowrap text-sm text-neutral-500">.{SITE_DOMAIN}</span>
              </div>
            </div>

            {todo.length > 0 && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                <p className="font-medium">Before you publish</p>
                <ul className="mt-1 list-disc pl-5">{todo.map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
            )}
            {publishError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{publishError}</p>}

            {publishing ? (
              <p className="py-8 text-center text-neutral-600" role="status">{paid ? 'Payment received. Putting your site live...' : 'Putting your site live...'}</p>
            ) : account?.canPublish ? (
              <button type="button" onClick={() => publish(content, slug)} disabled={!ready} className="w-full rounded-lg bg-brand-600 px-6 py-3.5 font-semibold text-white hover:bg-brand-700 disabled:opacity-50">
                {editingSiteId ? 'Publish your changes' : 'Publish your site'}
              </button>
            ) : (
              <div className="space-y-4">
                <div className="flex w-fit rounded-lg bg-neutral-100 p-1" role="group" aria-label="How often to pay">
                  {(['monthly', 'yearly'] as const).map((i) => (
                    <button key={i} type="button" aria-pressed={interval === i} onClick={() => setInterval(i)} className={`rounded-md px-4 py-2 text-sm font-medium capitalize ${interval === i ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500'}`}>{i}</button>
                  ))}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {(['starter', 'pro'] as const).map((tier) => {
                    const chosen = (tier === 'pro') === wantPro
                    return (
                      <div key={tier} className={`flex flex-col rounded-xl border-2 bg-white p-4 ${chosen ? 'border-brand-600' : 'border-neutral-200'}`}>
                        <button type="button" aria-pressed={chosen} onClick={() => setWantPro(tier === 'pro')} className="flex-1 text-left">
                          <span className="block font-semibold text-neutral-900">{PLANS[tier].name}</span>
                          <span className="mt-1 block text-2xl font-bold text-neutral-900">£{PLANS[tier][interval]}<span className="text-sm font-normal text-neutral-500"> a {interval === 'monthly' ? 'month' : 'year'}</span></span>
                          <span className="mt-2 block text-sm text-neutral-600">{tier === 'pro' ? `${proPages.length} pages: ${proPages.map((p) => p.title).join(', ')}` : 'Everything on one page'}</span>
                        </button>
                        <button type="button" onClick={() => handleCheckout(tier)} disabled={!ready || !!checkingOut} className={`mt-4 w-full rounded-lg px-4 py-2.5 text-sm font-semibold disabled:opacity-50 ${chosen ? 'bg-brand-600 text-white hover:bg-brand-700' : 'border border-neutral-300 text-neutral-700 hover:bg-neutral-50'}`}>
                          {checkingOut === tier ? 'Opening checkout...' : `Go live with ${PLANS[tier].name}`}
                        </button>
                      </div>
                    )
                  })}
                </div>
                <p className="text-sm text-neutral-500">{account ? '' : 'You will sign in first. Your site is saved while you do. '}Cancel any time. Full refund within 30 days, with a button in your dashboard.</p>
              </div>
            )}
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between items-center mt-8">
          <button
            onClick={() => setStep(Math.max(0, step - 1))}
            disabled={step === 0}
            className="px-6 py-2 text-neutral-600 rounded-lg hover:bg-neutral-100 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Back
          </button>
          <div className="flex items-center gap-3">
            {(step === stepIndex.templateSpecific || step === stepIndex.testimonials) && step < lastStep && (
              <button
                onClick={() => setStep(step + 1)}
                className="px-4 py-2 text-sm text-neutral-400 hover:text-neutral-600 transition-colors"
              >
                Skip this step
              </button>
            )}
            {step < lastStep && (
              <button
                onClick={() => setStep(step + 1)}
                disabled={!content.templateType}
                className="px-6 py-2 bg-neutral-900 text-white rounded-lg font-medium hover:bg-neutral-800 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Next
              </button>
            )}
          </div>
        </div>
        </div>

        {step > 0 && !publishedUrl && (
          <>
            <div className={peek ? 'fixed inset-0 z-50 flex flex-col bg-neutral-50 p-4 lg:sticky lg:top-20 lg:z-0 lg:h-[calc(100vh-7rem)] lg:p-0' : 'hidden lg:sticky lg:top-20 lg:flex lg:h-[calc(100vh-7rem)] lg:flex-col'}>
              <SitePreview
                className="min-h-0 flex-1"
                content={step === 6 ? mine : sample.content}
                multiPage={isPro}
                note={step === 6 ? 'This is what goes live' : sample.borrowed ? 'Example words fill the gaps for now' : 'Your site so far'}
              />
              {peek && <button type="button" onClick={() => setPeek(false)} className="mt-3 rounded-lg bg-neutral-900 px-6 py-3 font-medium text-white lg:hidden">Back to editing</button>}
            </div>
            {!peek && <button type="button" onClick={() => setPeek(true)} className="mt-6 w-full rounded-lg border border-neutral-300 bg-white px-6 py-3 font-medium text-neutral-800 lg:hidden">See your site</button>}
          </>
        )}
      </div>
    </div>
  )
}
