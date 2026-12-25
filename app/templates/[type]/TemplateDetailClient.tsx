'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { palettes, templates, getTemplateDetail, type Template } from '@/lib/template-data'
import { templateFacts } from '@/lib/template-facts'
import { demoSite } from '@/lib/demo-sites'
import { PLANS } from '@/lib/plans'
import { guidesForTemplate } from '@/lib/guides'

function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  )
}

/** The working example site for a builder template, drawn by the same code as a customer's. */
function DemoFrame({ src, name, viewport }: { src: string; name: string; viewport: 'desktop' | 'mobile' }) {
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    if (!box.current) return
    const watch = new ResizeObserver(([e]) => setWidth(e.contentRect.width))
    watch.observe(box.current)
    return () => watch.disconnect()
  }, [])
  const wanted = viewport === 'mobile' ? Math.min(390, width || 390) : 1200
  const scale = width ? Math.min(1, width / wanted) : 1
  const height = viewport === 'mobile' ? 720 : Math.max(420, Math.round(760 * scale))
  return (
    <div ref={box} className="relative w-full overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-700" style={{ height }}>
      <iframe key={src} src={src} title={`${name} example website`} className="absolute left-0 top-0 border-0" style={{ width: wanted, height: height / scale, transform: `scale(${scale})`, transformOrigin: 'top left' }} />
    </div>
  )
}

/** Real screenshots of a finished kit, in a browser or phone frame. */
function KitPreview({ template, isDark, viewport }: { template: Template; isDark: boolean; viewport: 'desktop' | 'mobile' }) {
  const preview = template.preview!
  const src = viewport === 'mobile' ? (isDark ? preview.mobileDark : preview.mobile) : (isDark ? preview.dark : preview.light)
  const alt = `${template.productName || template.name} template, ${viewport} view in ${isDark ? 'dark' : 'light'} mode`
  if (viewport === 'mobile') {
    return (
      <div className="mx-auto w-[300px] rounded-[44px] bg-neutral-900 p-2.5 shadow-xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} width={585} height={1266} className="w-full rounded-[36px]" />
      </div>
    )
  }
  return (
    <div className="w-full overflow-hidden rounded-xl border border-neutral-200 dark:border-neutral-700 shadow-sm bg-white dark:bg-neutral-900">
      <div className="flex items-center gap-1.5 px-4 h-9 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-800">
        <span className="w-2.5 h-2.5 rounded-full bg-neutral-300 dark:bg-neutral-600" />
        <span className="w-2.5 h-2.5 rounded-full bg-neutral-300 dark:bg-neutral-600" />
        <span className="w-2.5 h-2.5 rounded-full bg-neutral-300 dark:bg-neutral-600" />
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} width={1440} height={900} className="w-full" />
    </div>
  )
}

export default function TemplateDetailClient({ type }: { type: string }) {
  const galleryTemplate = templates.find((t) => t.type === type)
  const detail = getTemplateDetail(type)
  const isKit = Boolean(galleryTemplate?.kit && galleryTemplate.preview)
  const [buying, setBuying] = useState(false)
  const [activePaletteIndex, setActivePaletteIndex] = useState(() => Math.max(0, palettes.findIndex((p) => p.id === demoSite(type)?.palette)))
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop')
  // On a phone, start with the phone view: the computer view is too small to read there.
  useEffect(() => { if (!isKit && window.innerWidth < 640) setViewport('mobile') }, [isKit])
  const [isDark, setIsDark] = useState(isKit)

  async function buy() {
    if (!galleryTemplate) return
    setBuying(true)
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productType: 'gallery_template', templateType: galleryTemplate.type }),
      })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
        return
      }
      alert('Something went wrong. Please try again.')
    } catch {
      alert('Something went wrong. Please try again.')
    }
    setBuying(false)
  }

  if (!galleryTemplate) {
    return (
      <main className="bg-neutral-50 dark:bg-neutral-950 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white mb-2">Template not found</h1>
          <p className="text-neutral-500 dark:text-neutral-400 mb-6">That template type does not exist.</p>
          <Link href="/templates" className="text-brand-600 font-medium hover:text-brand-700 transition-colors">
            Back to templates
          </Link>
        </div>
      </main>
    )
  }

  const activePalette = palettes[activePaletteIndex]
  const isMulti = galleryTemplate.pages === 'multi'
  const plan = isMulti ? PLANS.pro : PLANS.starter
  const style = `palette=${activePalette.id}&theme=${isDark ? 'dark' : 'light'}`
  const useHref = `/generate?template=${type}&${style}`
  const features = isKit ? detail.features : templateFacts(type, isMulti)

  return (
    <main className="bg-neutral-50 dark:bg-neutral-950 min-h-screen">
      {/* Back link */}
      <div className="bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800">
        <div className="mx-auto max-w-6xl px-6 py-3">
          <Link
            href="/templates"
            className="text-sm text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300 transition-colors inline-flex items-center gap-1"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
            All templates
          </Link>
        </div>
      </div>

      {/* Hero */}
      <section className="bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800">
        <div className="mx-auto max-w-6xl px-6 py-14 md:py-20">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-3">
              <p className="text-brand-600 font-semibold text-sm tracking-wide uppercase">
                {galleryTemplate.name} template
              </p>
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
                galleryTemplate.pages === 'multi'
                  ? 'bg-brand-100 dark:bg-brand-900/30 text-brand-700 dark:text-brand-400'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400'
              }`}>
                {galleryTemplate.pages === 'multi' ? `${galleryTemplate.pageCount} pages` : '1 page'}
              </span>
            </div>
            <h1 className="text-3xl md:text-5xl font-bold text-neutral-900 dark:text-white leading-tight tracking-tight">
              {detail.description}
            </h1>
            <p className="mt-4 text-lg text-neutral-500 dark:text-neutral-400 leading-relaxed">
              {detail.longDescription}
            </p>
            <p className="mt-3 text-sm text-neutral-400 dark:text-neutral-500">
              <span className="font-medium text-neutral-500 dark:text-neutral-400">Best for:</span> {detail.bestFor}
            </p>
            {guidesForTemplate(type).map((g) => (
              <p key={g.slug} className="mt-2 text-sm">
                <Link href={`/guides/${g.slug}`} className="text-brand-600 hover:underline">
                  Guide: {g.title}
                </Link>
              </p>
            ))}
            <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-3">
              {isKit ? (
                <>
                  <button
                    type="button"
                    onClick={buy}
                    disabled={buying}
                    className="inline-flex items-center justify-center rounded-lg bg-brand-600 px-8 py-3.5 text-base font-semibold text-white shadow-sm hover:bg-brand-700 transition-colors disabled:opacity-60"
                  >
                    {buying ? 'Opening checkout…' : `Buy and download · £${galleryTemplate.price}`}
                  </button>
                  {galleryTemplate.demoUrl && (
                    <a
                      href={galleryTemplate.demoUrl}
                      target="_blank"
                      rel="noopener"
                      className="inline-flex items-center justify-center rounded-lg border border-neutral-300 dark:border-neutral-700 px-6 py-3.5 text-base font-semibold text-neutral-800 dark:text-neutral-100 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
                    >
                      View live demo<span className="sr-only"> (opens in a new tab)</span> <span aria-hidden="true" className="ml-1">↗</span>
                    </a>
                  )}
                </>
              ) : (
                <>
                  <Link
                    href={useHref}
                    className="inline-flex items-center justify-center rounded-lg bg-brand-600 px-8 py-3.5 text-base font-semibold text-white shadow-sm hover:bg-brand-700 transition-colors"
                  >
                    Use this template
                  </Link>
                </>
              )}
            </div>
            {isKit ? (
              <p className="mt-3 text-sm text-neutral-500 dark:text-neutral-400">
                One-off payment. Instant download. Free bug fixes for life.
              </p>
            ) : (
              <p className="mt-3 text-sm text-neutral-500 dark:text-neutral-400">
                Free to build. £{plan.monthly} a month or £{plan.yearly} a year to put it live, with a 30-day refund.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Full-page preview */}
      <section className="mx-auto max-w-6xl px-6 py-14 md:py-20">
        <h2 className="text-2xl md:text-3xl font-bold text-neutral-900 dark:text-white tracking-tight text-center mb-3">
          {isKit ? 'Live preview' : 'Try the example'}
        </h2>
        <p className="text-neutral-500 dark:text-neutral-400 text-center max-w-xl mx-auto mb-8">
          {isKit
            ? 'Switch between light, dark and mobile to see the real template.'
            : 'This is a real, working site with made-up details. Change the colours and scroll around.'}
        </p>

        {/* Controls bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 p-4">
          {isKit ? (
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              Real screenshots. 3 colour palettes included, switch with one attribute.
            </p>
          ) : (
          <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
            <span className="text-sm font-medium text-neutral-500 dark:text-neutral-400">Colours:</span>
            <div className="flex flex-wrap items-center gap-2">
              {palettes.map((palette, index) => (
                <button
                  key={palette.id}
                  onClick={() => setActivePaletteIndex(index)}
                  className={`w-6 h-6 rounded-full border-2 transition-all ${
                    index === activePaletteIndex
                      ? 'border-brand-600 scale-110 shadow-sm ring-2 ring-brand-600/20'
                      : 'border-neutral-300 dark:border-neutral-600 hover:border-neutral-400'
                  }`}
                  style={{ backgroundColor: palette.accent }}
                  title={palette.name}
                  aria-label={palette.name}
                  aria-pressed={index === activePaletteIndex}
                />
              ))}
            </div>
            <span className="text-sm text-neutral-400 dark:text-neutral-500 hidden sm:inline">{activePalette.name}</span>
          </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {/* Light / Dark toggle */}
            <div className="flex items-center gap-1 bg-neutral-100 dark:bg-neutral-800 rounded-lg p-1">
              <button
                onClick={() => setIsDark(false)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                  !isDark
                    ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-sm'
                    : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-700'
                }`}
                title="Light theme"
              >
                <SunIcon />
                Light
              </button>
              <button
                onClick={() => setIsDark(true)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                  isDark
                    ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-sm'
                    : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-700'
                }`}
                title="Dark theme"
              >
                <MoonIcon />
                Dark
              </button>
            </div>

            {/* Desktop / Mobile toggle */}
            <div className="flex items-center gap-1 bg-neutral-100 dark:bg-neutral-800 rounded-lg p-1">
              <button
                onClick={() => setViewport('desktop')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                  viewport === 'desktop'
                    ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-sm'
                    : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-700'
                }`}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25A2.25 2.25 0 015.25 3h13.5A2.25 2.25 0 0121 5.25z" />
                </svg>
                Desktop
              </button>
              <button
                onClick={() => setViewport('mobile')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                  viewport === 'mobile'
                    ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-sm'
                    : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-700'
                }`}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" />
                </svg>
                Mobile
              </button>
            </div>
          </div>
        </div>

        {/* Preview container */}
        <div className="flex justify-center">
          <div className={`transition-all duration-300 ${viewport === 'mobile' ? (isKit ? 'w-full' : 'w-[375px]') : 'w-full'}`}>
            {isKit ? (
              <KitPreview template={galleryTemplate} isDark={isDark} viewport={viewport} />
            ) : (
              <DemoFrame src={`/demo-site/${type}?${style}`} name={galleryTemplate.name} viewport={viewport} />
            )}
          </div>
        </div>

        <div className="mt-8 text-center">
          {isKit ? (
            galleryTemplate.demoUrl && (
              <a
                href={galleryTemplate.demoUrl}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center justify-center rounded-lg border border-neutral-300 dark:border-neutral-700 px-8 py-3.5 text-base font-semibold text-neutral-800 dark:text-neutral-100 hover:bg-white dark:hover:bg-neutral-800 transition-colors"
              >
                Open the live demo<span className="sr-only"> (opens in a new tab)</span> <span aria-hidden="true" className="ml-1">↗</span>
              </a>
            )
          ) : (
            <Link
              href={useHref}
              className="inline-flex items-center justify-center rounded-lg bg-brand-600 px-8 py-3.5 text-base font-semibold text-white shadow-sm hover:bg-brand-700 transition-colors"
            >
              Use this template
            </Link>
          )}
        </div>
      </section>

      {/* What's in the download (finished kits) */}
      {isKit && detail.included && (
        <section className="mx-auto max-w-6xl px-6 pb-14 md:pb-20">
          <div className="grid gap-8 md:grid-cols-[1.2fr_0.8fr] items-start rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 md:p-10">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-neutral-900 dark:text-white tracking-tight mb-5">What&apos;s in the download</h2>
              <ul className="space-y-3">
                {detail.included.map((item) => (
                  <li key={item} className="flex gap-3 text-neutral-600 dark:text-neutral-300">
                    <svg className="mt-1 h-4 w-4 flex-none text-brand-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="m5 12 5 5L20 7" /></svg>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl bg-neutral-50 dark:bg-neutral-800/60 p-6">
              <p className="text-sm text-neutral-500 dark:text-neutral-400">One-off price</p>
              <p className="text-4xl font-bold text-neutral-900 dark:text-white mt-1">£{galleryTemplate.price}</p>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-2">Plain HTML, CSS and a little JavaScript. Edit in any text editor, host free on Netlify, Cloudflare Pages or GitHub Pages.</p>
              <button
                type="button"
                onClick={buy}
                disabled={buying}
                className="mt-5 w-full inline-flex items-center justify-center rounded-lg bg-brand-600 px-6 py-3 text-base font-semibold text-white hover:bg-brand-700 transition-colors disabled:opacity-60"
              >
                {buying ? 'Opening checkout…' : 'Buy and download'}
              </button>
              <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-3">Secure checkout by Stripe. 30-day money-back guarantee.</p>
            </div>
          </div>
        </section>
      )}

      {/* Features */}
      <section className="bg-white dark:bg-neutral-900 border-t border-neutral-200 dark:border-neutral-800">
        <div className="mx-auto max-w-6xl px-6 py-14 md:py-20">
          <h2 className="text-2xl md:text-3xl font-bold text-neutral-900 dark:text-white tracking-tight text-center mb-12">
            {isKit ? 'What makes this template special' : 'What you get'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => (
              <div key={feature.title} className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-6">
                <h3 className="text-base font-semibold text-neutral-900 dark:text-white">{feature.title}</h3>
                <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-neutral-900 dark:bg-neutral-800">
        <div className="mx-auto max-w-5xl px-6 py-16 md:py-20 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
            Ready to get started?
          </h2>
          <p className="mt-3 text-neutral-400 max-w-lg mx-auto">
            {isKit
              ? `Download ${galleryTemplate.productName || galleryTemplate.name}, follow the README, and you can be live on a free host this afternoon.`
              : 'Fill in your details and watch your site appear. Pay only when you want it live.'}
          </p>
          {isKit ? (
            <button
              type="button"
              onClick={buy}
              disabled={buying}
              className="mt-8 inline-flex items-center justify-center rounded-lg bg-brand-600 px-8 py-3.5 text-base font-semibold text-white shadow-sm hover:bg-brand-700 transition-colors disabled:opacity-60"
            >
              {buying ? 'Opening checkout…' : `Buy and download · £${galleryTemplate.price}`}
            </button>
          ) : (
            <Link
              href={useHref}
              className="mt-8 inline-flex items-center justify-center rounded-lg bg-brand-600 px-8 py-3.5 text-base font-semibold text-white shadow-sm hover:bg-brand-700 transition-colors"
            >
              Use this template
            </Link>
          )}
        </div>
      </section>
    </main>
  )
}
