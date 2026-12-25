'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { renderSite, type SiteContent } from '@/lib/site-html'

/** The customer's real site, drawn as they type by the same code that serves it live. */
export default function SitePreview({ content, multiPage, className = '', note }: { content: SiteContent; multiPage: boolean; className?: string; note?: string }) {
  const [device, setDevice] = useState<'phone' | 'computer'>('phone')
  const [page, setPage] = useState('')
  const [width, setWidth] = useState(0)
  const [height, setHeight] = useState(0)
  const [shown, setShown] = useState(content)
  const box = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const scroll = useRef(0)

  useEffect(() => {
    const t = setTimeout(() => setShown(content), 350)
    return () => clearTimeout(t)
  }, [content])

  useEffect(() => {
    if (!box.current) return
    const watch = new ResizeObserver(([e]) => { setWidth(e.contentRect.width); setHeight(e.contentRect.height) })
    watch.observe(box.current)
    return () => watch.disconnect()
  }, [])

  useEffect(() => {
    function hear(e: MessageEvent) {
      if (!frame.current || e.source !== frame.current.contentWindow) return
      if (typeof e.data?.cmpPage === 'string') { scroll.current = 0; setPage(e.data.cmpPage) }
      if (typeof e.data?.cmpScroll === 'number') scroll.current = e.data.cmpScroll
    }
    window.addEventListener('message', hear)
    return () => window.removeEventListener('message', hear)
  }, [])

  const html = useMemo(
    () => renderSite(shown, { multiPage, page: multiPage ? page : '' }) ?? renderSite(shown, { multiPage }) ?? '',
    [shown, multiPage, page],
  )
  const wanted = device === 'phone' ? Math.min(390, width || 390) : 1180
  const scale = width ? Math.min(1, width / wanted) : 1

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-neutral-500">{note || 'Your site'}</p>
        <div className="flex rounded-lg bg-neutral-100 p-1" role="group" aria-label="Preview size">
          {(['phone', 'computer'] as const).map((d) => (
            <button key={d} type="button" onClick={() => setDevice(d)} aria-pressed={device === d} className={`rounded-md px-3 py-1.5 text-sm font-medium capitalize ${device === d ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500'}`}>
              {d}
            </button>
          ))}
        </div>
      </div>
      <div ref={box} className="relative min-h-0 flex-1 overflow-hidden rounded-xl border border-neutral-200 bg-white">
        <iframe
          ref={frame}
          title="Preview of your site"
          sandbox="allow-scripts"
          srcDoc={html}
          onLoad={() => frame.current?.contentWindow?.postMessage({ cmpScrollTo: scroll.current }, '*')}
          className="absolute top-0 border-0"
          style={{ width: wanted, height: height / scale, left: Math.max(0, (width - wanted * scale) / 2), transform: `scale(${scale})`, transformOrigin: 'top left' }}
        />
      </div>
    </div>
  )
}
