'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { palettes, templates, getTemplateDetail, type Palette, type Template } from '@/lib/template-data'
import type { StockImage } from '@/lib/stock-images'
import UnsplashImage from '@/components/UnsplashImage'
import { guidesForTemplate } from '@/lib/guides'

/**
 * Helper: append Unsplash sizing params to a URL.
 * Strips any existing `w` / `q` params to avoid duplicates.
 */
function sizedUrl(url: string, width: number, quality = 80): string {
  try {
    const u = new URL(url)
    u.searchParams.delete('w')
    u.searchParams.delete('q')
    u.searchParams.set('w', String(width))
    u.searchParams.set('q', String(quality))
    u.searchParams.set('fit', 'crop')
    return u.toString()
  } catch {
    return url
  }
}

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

function FullMockup({ palette, templateType, isDark, images, imagesLoading, pages, activePage, onPageChange }: { palette: Palette; templateType: string; isDark: boolean; images?: StockImage[]; imagesLoading?: boolean; pages?: { name: string; sections: string[] }[]; activePage?: number; onPageChange?: (index: number) => void }) {
  const bg = isDark ? palette.darkBg : palette.lightBg
  const text = isDark ? palette.darkText : palette.lightText
  const accent = palette.accent

  const template = getTemplateDetail(templateType)
  const sections = pages && activePage !== undefined ? pages[activePage].sections : template.layoutSections

  return (
    <div
      className="w-full rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-700 shadow-sm"
      style={{ backgroundColor: bg }}
    >
      {/* Nav */}
      {(sections.includes('nav') || sections.includes('nav-minimal')) && (
        <div
          className="flex items-center justify-between px-5 py-3"
          style={{ borderBottom: `1px solid ${accent}25` }}
        >
          <div className="flex items-center gap-2">
            <div className="w-8 h-2 rounded-full" style={{ backgroundColor: accent }} />
          </div>
          <div className="flex gap-2">
            {(sections.includes('nav-minimal') ? [1, 2] : [1, 2, 3, 4]).map((i) => (
              <div key={i} className="w-8 h-1.5 rounded-full" style={{ backgroundColor: text, opacity: 0.3 }} />
            ))}
          </div>
        </div>
      )}

      {/* Page tabs (multi-page templates) */}
      {pages && pages.length > 1 && (
        <div className="flex items-center gap-1 px-5 py-2 overflow-x-auto" style={{ borderBottom: `1px solid ${text}10` }}>
          {pages.map((page, i) => (
            <button key={page.name} onClick={() => onPageChange?.(i)}
              className="px-3 py-1.5 text-[10px] font-medium rounded-md whitespace-nowrap transition-all"
              style={{
                backgroundColor: i === activePage ? `${accent}15` : 'transparent',
                color: i === activePage ? accent : `${text}40`,
              }}>
              {page.name}
            </button>
          ))}
        </div>
      )}

      {/* Emergency banner (trades) */}
      {sections.includes('emergency-banner') && (
        <div className="px-5 py-2 flex items-center justify-between" style={{ backgroundColor: accent }}>
          <div className="w-24 h-1.5 rounded-full" style={{ backgroundColor: bg, opacity: 0.8 }} />
          <div className="w-16 h-1.5 rounded-full" style={{ backgroundColor: bg, opacity: 0.6 }} />
        </div>
      )}

      {/* Specials banner (food) */}
      {sections.includes('specials-banner') && (
        <div className="px-5 py-2 text-center" style={{ backgroundColor: `${accent}20` }}>
          <div className="w-32 h-1.5 rounded-full mx-auto" style={{ backgroundColor: accent, opacity: 0.7 }} />
        </div>
      )}

      {/* Hero */}
      <div className={`relative mx-5 mt-4 rounded-lg ${sections.includes('hero-fullwidth') ? 'py-12' : 'py-8'} px-5 overflow-hidden`}>
        {/* Real hero image background */}
        {images && images[0] ? (
          <div className="absolute inset-0 rounded-lg overflow-hidden">
            <UnsplashImage
              src={sizedUrl(images[0].url, 1200)}
              alt={images[0].alt}
              photographerName={images[0].photographerName}
              photographerUrl={images[0].photographerUrl}
              className="w-full h-full"
            />
            {/* Dark overlay so wireframe text stays readable */}
            <div className="absolute inset-0 bg-black/50" />
          </div>
        ) : imagesLoading ? (
          <div className="absolute inset-0 rounded-lg animate-pulse" style={{ backgroundColor: `${accent}15` }} />
        ) : (
          <div className="absolute inset-0 rounded-lg" style={{ backgroundColor: `${text}08` }} />
        )}

        {/* Wireframe text bars (always shown on top) */}
        <div className="relative z-10">
          <div className="w-2/3 h-3 rounded-full mb-2" style={{ backgroundColor: images?.[0] ? '#ffffff' : text, opacity: 0.9 }} />
          <div className="w-1/2 h-3 rounded-full mb-2" style={{ backgroundColor: images?.[0] ? '#ffffff' : text, opacity: 0.5 }} />
          <div className="w-5/12 h-2 rounded-full mb-4" style={{ backgroundColor: images?.[0] ? '#ffffff' : text, opacity: 0.3 }} />
          <div className="w-20 h-6 rounded-md" style={{ backgroundColor: accent }} />
        </div>
      </div>

      {/* Content area */}
      <div className="px-5 py-5 space-y-5">
        {(sections.includes('services-grid') || sections.includes('gallery-grid')) && (
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-md p-3" style={{ backgroundColor: `${text}08` }}>
                <div className="w-6 h-6 rounded-md mb-2 mx-auto" style={{ backgroundColor: accent, opacity: 0.4 }} />
                <div className="w-full h-1.5 rounded-full mb-1" style={{ backgroundColor: text, opacity: 0.3 }} />
                <div className="w-3/4 h-1.5 rounded-full mx-auto" style={{ backgroundColor: text, opacity: 0.15 }} />
              </div>
            ))}
          </div>
        )}

        {sections.includes('image-grid') && (
          <div className="grid grid-cols-3 gap-3">
            {[0.2, 0.3, 0.15, 0.25].map((opacity, i) => {
              const img = images?.[i + 1] // offset by 1 because images[0] is the hero
              if (img) {
                return (
                  <UnsplashImage
                    key={i}
                    src={sizedUrl(img.url, 600)}
                    alt={img.alt}
                    photographerName={img.photographerName}
                    photographerUrl={img.photographerUrl}
                    className="aspect-[4/3] rounded-lg"
                    sizes="(max-width: 768px) 33vw, 280px"
                  />
                )
              }
              return (
                <div
                  key={i}
                  className={`aspect-[4/3] rounded-lg ${imagesLoading ? 'animate-pulse' : ''}`}
                  style={{ backgroundColor: `${text}10` }}
                />
              )
            })}
          </div>
        )}

        {sections.includes('portfolio-grid') && (
          <div className="grid grid-cols-3 gap-3">
            {[0.2, 0.35, 0.15, 0.3, 0.25, 0.18].map((opacity, i) => {
              const img = images?.[i + 1]
              if (img) {
                return (
                  <UnsplashImage
                    key={i}
                    src={sizedUrl(img.url, 600)}
                    alt={img.alt}
                    photographerName={img.photographerName}
                    photographerUrl={img.photographerUrl}
                    className="aspect-square rounded-lg"
                    sizes="(max-width: 768px) 33vw, 280px"
                  />
                )
              }
              return (
                <div
                  key={i}
                  className={`aspect-square rounded-lg ${imagesLoading ? 'animate-pulse' : ''}`}
                  style={{ backgroundColor: `${text}10` }}
                />
              )
            })}
          </div>
        )}

        {sections.includes('price-list') && (
          <div className="rounded-md p-3 space-y-2" style={{ backgroundColor: `${text}06` }}>
            <div className="w-20 h-1.5 rounded-full mb-2" style={{ backgroundColor: accent, opacity: 0.6 }} />
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="w-24 h-1.5 rounded-full" style={{ backgroundColor: text, opacity: 0.3 }} />
                <div className="w-8 h-1.5 rounded-full" style={{ backgroundColor: accent, opacity: 0.5 }} />
              </div>
            ))}
          </div>
        )}

        {sections.includes('menu-list') && (
          <div className="space-y-3">
            {['Starters', 'Mains'].map((label) => (
              <div key={label} className="rounded-md p-3" style={{ backgroundColor: `${text}06` }}>
                <div className="w-16 h-1.5 rounded-full mb-2" style={{ backgroundColor: accent, opacity: 0.7 }} />
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center justify-between mb-1.5 last:mb-0">
                    <div>
                      <div className="w-24 h-1.5 rounded-full mb-0.5" style={{ backgroundColor: text, opacity: 0.4 }} />
                      <div className="w-32 h-1 rounded-full" style={{ backgroundColor: text, opacity: 0.15 }} />
                    </div>
                    <div className="w-8 h-1.5 rounded-full" style={{ backgroundColor: accent, opacity: 0.5 }} />
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {sections.includes('hours-location') && (
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-md p-3" style={{ backgroundColor: `${text}06` }}>
              <div className="w-16 h-1.5 rounded-full mb-2" style={{ backgroundColor: accent, opacity: 0.6 }} />
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex justify-between mb-1">
                  <div className="w-10 h-1 rounded-full" style={{ backgroundColor: text, opacity: 0.3 }} />
                  <div className="w-14 h-1 rounded-full" style={{ backgroundColor: text, opacity: 0.2 }} />
                </div>
              ))}
            </div>
            {images?.[2] ? (
              <UnsplashImage
                src={sizedUrl(images[2].url, 600)}
                alt={images[2].alt}
                photographerName={images[2].photographerName}
                photographerUrl={images[2].photographerUrl}
                className="rounded-lg min-h-[80px]"
                sizes="(max-width: 768px) 50vw, 300px"
              />
            ) : (
              <div className={`rounded-md ${imagesLoading ? 'animate-pulse' : ''}`} style={{ backgroundColor: `${text}10` }} />
            )}
          </div>
        )}

        {sections.includes('accreditations') && (
          <div className="flex items-center justify-center gap-3 py-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="w-8 h-8 rounded-full" style={{ backgroundColor: accent, opacity: 0.2 }} />
            ))}
          </div>
        )}

        {sections.includes('client-logos') && (
          <div className="flex items-center justify-center gap-4 py-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="w-10 h-4 rounded" style={{ backgroundColor: text, opacity: 0.1 }} />
            ))}
          </div>
        )}

        {sections.includes('credentials') && (
          <div className="grid grid-cols-4 gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="rounded-md p-2 text-center" style={{ backgroundColor: `${text}08` }}>
                <div className="w-8 h-8 rounded-full mx-auto mb-1" style={{ backgroundColor: accent, opacity: 0.3 }} />
                <div className="w-10 h-1 rounded-full mx-auto" style={{ backgroundColor: text, opacity: 0.2 }} />
              </div>
            ))}
          </div>
        )}

        {sections.includes('testimonials') && (
          <div className="grid grid-cols-2 gap-2">
            {[1, 2].map((i) => (
              <div key={i} className="rounded-md p-3" style={{ backgroundColor: `${text}06` }}>
                <div className="w-full h-1 rounded-full mb-1" style={{ backgroundColor: text, opacity: 0.2 }} />
                <div className="w-3/4 h-1 rounded-full mb-2" style={{ backgroundColor: text, opacity: 0.15 }} />
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded-full" style={{ backgroundColor: accent, opacity: 0.3 }} />
                  <div className="w-10 h-1 rounded-full" style={{ backgroundColor: text, opacity: 0.25 }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {sections.includes('team') && (
          <div className="grid grid-cols-4 gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="text-center">
                <div className="w-10 h-10 rounded-full mx-auto mb-1" style={{ backgroundColor: accent, opacity: 0.25 }} />
                <div className="w-8 h-1 rounded-full mx-auto" style={{ backgroundColor: text, opacity: 0.3 }} />
              </div>
            ))}
          </div>
        )}

        {(sections.includes('contact') || sections.includes('quote-form') || sections.includes('lead-form') || sections.includes('contact-minimal')) && (
          <div className="rounded-md p-3" style={{ backgroundColor: `${text}06` }}>
            <div className="w-20 h-1.5 rounded-full mb-3" style={{ backgroundColor: accent, opacity: 0.5 }} />
            <div className="space-y-2">
              {(sections.includes('quote-form') ? [1, 2, 3, 4] : [1, 2, 3]).map((i) => (
                <div key={i} className="w-full h-5 rounded" style={{ backgroundColor: `${text}08` }} />
              ))}
            </div>
            <div className="w-16 h-5 rounded mt-2" style={{ backgroundColor: accent }} />
          </div>
        )}

        {sections.includes('booking-cta') && (
          <div className="text-center py-2">
            <div className="w-28 h-7 rounded-md mx-auto" style={{ backgroundColor: accent }} />
          </div>
        )}

        {sections.includes('reservation') && (
          <div className="text-center py-2">
            <div className="w-24 h-7 rounded-md mx-auto" style={{ backgroundColor: accent }} />
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mx-5 mb-5 mt-2 px-4 py-3 rounded-lg flex items-center justify-between" style={{ backgroundColor: `${text}06` }}>
        <div className="w-16 h-1.5 rounded-full" style={{ backgroundColor: text, opacity: 0.2 }} />
        <div className="flex gap-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="w-4 h-4 rounded-full" style={{ backgroundColor: text, opacity: 0.1 }} />
          ))}
        </div>
      </div>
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
  const [activePaletteIndex, setActivePaletteIndex] = useState(0)
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop')
  const [isDark, setIsDark] = useState(true)
  const [previewImages, setPreviewImages] = useState<StockImage[]>([])
  const [imagesLoading, setImagesLoading] = useState(true)
  const [activePage, setActivePage] = useState(0)

  useEffect(() => {
    if (!type || isKit) {
      setImagesLoading(false)
      return
    }
    setActivePage(0)
    setImagesLoading(true)
    fetch(`/api/template-images/${type}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((data: StockImage[]) => {
        setPreviewImages(data)
      })
      .catch((err) => {
        console.error('Failed to fetch template preview images:', err)
        // Leave previewImages empty — the mockup will stay abstract
      })
      .finally(() => {
        setImagesLoading(false)
      })
  }, [type, isKit])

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
                    href={`/generate?template=${type}&palette=${activePalette.id}`}
                    className="inline-flex items-center justify-center rounded-lg bg-brand-600 px-8 py-3.5 text-base font-semibold text-white shadow-sm hover:bg-brand-700 transition-colors"
                  >
                    Use this template
                  </Link>
                  {/* Every priced template can also be bought as a one-page HTML starter.
                      The copy below says plainly what that file is, so nobody expects
                      the full feature list of a finished kit. */}
                  {galleryTemplate.price ? (
                    <button
                      type="button"
                      onClick={buy}
                      disabled={buying}
                      className="inline-flex items-center justify-center rounded-lg border border-neutral-300 dark:border-neutral-700 px-6 py-3.5 text-base font-semibold text-neutral-800 dark:text-neutral-100 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors disabled:opacity-60"
                    >
                      {buying ? 'Opening checkout…' : `Download the HTML · £${galleryTemplate.price}`}
                    </button>
                  ) : null}
                </>
              )}
            </div>
            {isKit ? (
              <p className="mt-3 text-sm text-neutral-500 dark:text-neutral-400">
                One-off payment. Instant download. Free bug fixes for life.
              </p>
            ) : galleryTemplate.price ? (
              <p className="mt-3 text-sm text-neutral-500 dark:text-neutral-400">
                Publish with us, or pay £{galleryTemplate.price} once for the HTML: a single-page
                starter in this style with 12 colour palettes and a contact form, which you edit in
                any text editor and host free. The extras listed below are built for you when you
                publish on CraftMyPage.
              </p>
            ) : null}
          </div>
        </div>
      </section>

      {/* Full-page preview */}
      <section className="mx-auto max-w-6xl px-6 py-14 md:py-20">
        <h2 className="text-2xl md:text-3xl font-bold text-neutral-900 dark:text-white tracking-tight text-center mb-3">
          Live preview
        </h2>
        <p className="text-neutral-500 dark:text-neutral-400 text-center max-w-xl mx-auto mb-8">
          {isKit
            ? 'Switch between light, dark and mobile to see the real template.'
            : 'Switch palettes and viewports to see how this template looks with different styles.'}
        </p>

        {/* Controls bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 p-4">
          {isKit ? (
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              Real screenshots. 3 colour palettes included, switch with one attribute.
            </p>
          ) : (
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-neutral-500 dark:text-neutral-400">Palette:</span>
            <div className="flex items-center gap-2">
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
                />
              ))}
            </div>
            <span className="text-sm text-neutral-400 dark:text-neutral-500 hidden sm:inline">{activePalette.name}</span>
          </div>
          )}

          <div className="flex items-center gap-2">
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
              <FullMockup palette={activePalette} templateType={type} isDark={isDark} images={previewImages.length > 0 ? previewImages : undefined} imagesLoading={imagesLoading} pages={detail.pages} activePage={activePage} onPageChange={setActivePage} />
            )}
          </div>
        </div>

        {/* Colour chips */}
        <div className={`mt-6 flex items-center justify-center gap-6 ${isKit ? 'hidden' : ''}`}>
          {[
            { label: 'Background', colour: isDark ? activePalette.darkBg : activePalette.lightBg },
            { label: 'Accent', colour: activePalette.accent },
            { label: 'Text', colour: isDark ? activePalette.darkText : activePalette.lightText },
          ].map((chip) => (
            <div key={chip.label} className="flex items-center gap-2">
              <div className="w-5 h-5 rounded border border-neutral-200 dark:border-neutral-700" style={{ backgroundColor: chip.colour }} />
              <div>
                <span className="text-xs text-neutral-400 dark:text-neutral-500 block leading-none">{chip.label}</span>
                <span className="text-xs text-neutral-500 dark:text-neutral-400 font-mono">{chip.colour}</span>
              </div>
            </div>
          ))}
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
              href={`/generate?template=${type}&palette=${activePalette.id}`}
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
          <h2 className="text-2xl md:text-3xl font-bold text-neutral-900 dark:text-white tracking-tight text-center mb-3">
            What makes this template special
          </h2>
          <p className="text-neutral-500 dark:text-neutral-400 text-center max-w-xl mx-auto mb-12">
            Every feature has been chosen to help businesses like yours succeed online.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {detail.features.map((feature) => (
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
              : `Fill in your details and have a live site using the ${galleryTemplate.name} template in under five minutes.`}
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
              href={`/generate?template=${type}&palette=${activePalette.id}`}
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
