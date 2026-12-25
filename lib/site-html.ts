/**
 * Turns a customer's answers into a finished website: plain HTML and CSS, no framework, nothing loaded from another
 * company's server. The old version built the page in the visitor's browser with scripts from a public CDN; when one of
 * those changed, every site and every preview went blank.
 */
import { palettes, templates, type Palette } from './template-data'
import { SITE_DOMAIN } from './plans'

export type SiteBase = 'standard' | 'trades' | 'salon' | 'restaurant' | 'portfolio' | 'consultant'

export interface SiteContent {
  businessName: string
  tagline: string
  description: string
  palette: string
  theme?: 'light' | 'dark'
  /** A gallery template ("automotive") or one of the six builder types ("trades"). */
  templateType?: string
  services: { title: string; description: string; price: string; duration: string }[]
  testimonials: { quote: string; name: string; role: string }[]
  contact: { email: string; phone: string; location: string }
  social: { instagram: string; facebook: string; twitter: string }
  images?: { hero?: string; gallery?: { url: string; alt: string }[] }
  coverageArea?: string
  accreditations?: string[]
  emergencyAvailable?: boolean
  treatments?: { name: string; duration: string; price: string }[]
  teamMembers?: { name: string; role: string }[]
  bookingUrl?: string
  menuCategories?: { name?: string; category?: string; items: { name: string; description: string; price: string }[] }[]
  openingHours?: { day: string; hours: string }[]
  cuisineType?: string
  projects?: { title: string; description: string; imageUrl?: string }[]
  specialisms?: string[]
  processSteps?: { title: string; description: string }[]
}

export interface RenderOptions {
  subdomain?: string
  /** Pro: each part gets its own page. */
  multiPage?: boolean
  /** Which page to draw when multiPage is on. '' is the home page. */
  page?: string
  /** What links start with. '' on a live site; the gallery demo uses its own path. */
  linkBase?: string
  showBranding?: boolean
  /** Example sites say so. */
  exampleNote?: string
  analyticsToken?: string
  year?: number
}

/** Which of the six real layouts each gallery template uses, and the words it uses for its trade. */
const KINDS: Record<string, { base: SiteBase; cta?: string; priceList?: string; services?: string; projects?: string }> = {
  standard: { base: 'standard' },
  trades: { base: 'trades' },
  'hair-beauty': { base: 'salon' },
  'food-drink': { base: 'restaurant' },
  portfolio: { base: 'portfolio' },
  professional: { base: 'consultant' },
  'health-fitness': { base: 'salon', cta: 'Book a session', priceList: 'Classes and sessions' },
  events: { base: 'portfolio', cta: 'Check a date', projects: 'Recent events', services: 'Packages' },
  'pet-services': { base: 'trades', cta: 'Ask about a booking' },
  automotive: { base: 'trades' },
  education: { base: 'consultant', cta: 'Ask about lessons', services: 'Lessons' },
  property: { base: 'consultant', cta: 'Request a valuation' },
  medical: { base: 'salon', cta: 'Book an appointment', priceList: 'Treatments and fees' },
  'creative-agency': { base: 'portfolio', cta: 'Start a project' },
  shop: { base: 'standard', cta: 'Get in touch', services: 'What we sell' },
  'business-pro': { base: 'consultant' },
  startup: { base: 'consultant', cta: 'Talk to us', services: 'What it does' },
  'restaurant-full': { base: 'restaurant' },
  'portfolio-full': { base: 'portfolio' },
  clinic: { base: 'salon', cta: 'Book an appointment', priceList: 'Treatments and fees' },
  'property-full': { base: 'consultant', cta: 'Request a valuation' },
  // Names the builder has always saved
  salon: { base: 'salon' },
  restaurant: { base: 'restaurant' },
  consultant: { base: 'consultant' },
}
const BASE_CTA: Record<SiteBase, string> = {
  standard: 'Get in touch', trades: 'Get a free quote', salon: 'Book now', restaurant: 'Reserve a table', portfolio: 'Start a project', consultant: 'Book a call',
}

export const siteKind = (type?: string) => KINDS[type || 'standard'] || KINDS.standard
export const isSiteKind = (type: string) => Object.prototype.hasOwnProperty.call(KINDS, type)
export const VALID_PALETTES = palettes.map((p) => p.id)
/** Gallery templates sold as multi-page need the Pro plan. */
export const isProTemplate = (type?: string) => templates.find((t) => t.type === type)?.pages === 'multi'

// ── Small helpers ───────────────────────────────────────────────────────────
const str = (v: unknown, max = 2000) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const list = <T,>(v: T[] | undefined, max = 60): T[] => (Array.isArray(v) ? v.filter(Boolean).slice(0, max) : [])
export const esc = (v: unknown, max?: number) =>
  str(v, max).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

/** A web link or nothing. Adds https:// to a bare address and refuses anything else, such as javascript: links. */
export function safeUrl(v: unknown, socialHost?: string): string {
  let s = str(v, 500)
  if (!s) return ''
  if (socialHost && /^@?[\w.]+$/.test(s) && !/\.(com|co|uk|net|org)$/i.test(s)) s = `https://${socialHost}/${s.replace(/^@/, '')}`
  if (!/^[a-z][a-z0-9+.-]*:/i.test(s)) s = `https://${s}`
  try {
    const u = new URL(s)
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : ''
  } catch { return '' }
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const toHex = (c: number[]) => '#' + c.map((x) => Math.round(Math.min(255, Math.max(0, x))).toString(16).padStart(2, '0')).join('')
export const mix = (a: string, b: string, t: number) => { const x = rgb(a), y = rgb(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)) }
const lum = (hex: string) => { const [r, g, b] = rgb(hex).map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4 }); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
export const contrast = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
/** Moves a colour towards `to` until it can be read on `on`. */
function readable(colour: string, on: string, to: string, min = 4.6) {
  for (let t = 0; t <= 1; t += 0.05) { const c = mix(colour, to, t); if (contrast(c, on) >= min) return c }
  return to
}

export function siteColours(p: Palette, theme: 'light' | 'dark') {
  const bg = theme === 'dark' ? p.darkBg : mix(p.lightBg, '#ffffff', 0.55)
  const text = theme === 'dark' ? p.darkText : p.lightText
  const band = theme === 'dark' ? mix(p.darkBg, '#ffffff', 0.045) : p.lightBg
  const card = theme === 'dark' ? mix(p.darkBg, '#ffffff', 0.075) : '#ffffff'
  const button = theme === 'dark' ? readable(p.accent, bg, '#ffffff', 4.6) : readable(p.accent, '#ffffff', '#000000', 4.6)
  return {
    bg, text, band, card, button,
    onButton: contrast('#ffffff', button) >= 4.5 ? '#ffffff' : p.darkBg,
    muted: readable(mix(text, bg, 0.32), band, text, 4.8),
    accent: readable(p.accent, band, theme === 'dark' ? '#ffffff' : '#000000', 4.8),
    line: mix(bg, text, 0.14),
  }
}

const SERIF: SiteBase[] = ['salon', 'restaurant', 'consultant']

function css(c: ReturnType<typeof siteColours>, base: SiteBase, theme: string) {
  const display = SERIF.includes(base) ? `"Iowan Old Style","Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif` : `ui-sans-serif,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif`
  const weight = SERIF.includes(base) ? 500 : 750
  const r = base === 'trades' ? 6 : base === 'portfolio' ? 2 : 14
  return `:root{color-scheme:${theme};--bg:${c.bg};--text:${c.text};--band:${c.band};--card:${c.card};--btn:${c.button};--on:${c.onButton};--muted:${c.muted};--accent:${c.accent};--line:${c.line};--r:${r}px}
*,*::before,*::after{box-sizing:border-box}html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--text);font:17px/1.6 ui-sans-serif,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;overflow-wrap:break-word}
h1,h2,h3{font-family:${display};font-weight:${weight};line-height:1.12;margin:0;text-wrap:balance;letter-spacing:-.015em}
h1{font-size:clamp(2.3rem,6.4vw,4.4rem)}h2{font-size:clamp(1.7rem,3.8vw,2.6rem)}h3{font-size:1.2rem;letter-spacing:0}
p{margin:0}a{color:inherit}img{max-width:100%;display:block}ul,ol,dl{margin:0;padding:0;list-style:none}dd{margin:0}
.w{width:100%;max-width:1120px;margin-inline:auto;padding-inline:max(20px,env(safe-area-inset-left,0px)) max(20px,env(safe-area-inset-right,0px))}
.skip{position:absolute;left:-999px}.skip:focus{left:12px;top:12px;z-index:9;background:var(--btn);color:var(--on);padding:10px 16px;border-radius:var(--r)}
:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
.top{position:sticky;top:0;z-index:5;background:var(--bg);border-bottom:1px solid var(--line)}
.top .w{display:flex;align-items:center;justify-content:space-between;gap:12px 24px;min-height:68px;padding-block:10px}
.brand{font-family:${display};font-weight:${weight};font-size:1.25rem;text-decoration:none;line-height:1.2}
.links{display:flex;gap:4px 22px;align-items:center;flex-wrap:wrap}.links a:not(.btn){text-decoration:none;color:var(--muted);font-size:.95rem;padding:10px 0}.links a:hover,.links a[aria-current]{color:var(--text)}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:11px 24px;background:var(--btn);color:var(--on);border:0;border-radius:var(--r);font:inherit;font-weight:650;text-decoration:none;cursor:pointer;text-align:center}
.btn:hover{filter:brightness(1.08)}.btn.quiet{background:transparent;color:var(--text);box-shadow:inset 0 0 0 1.5px var(--line)}.top .btn{min-height:44px;padding:9px 18px;white-space:nowrap}
.hero{padding-block:clamp(48px,9vw,112px)}.hero .w{display:grid;gap:40px;align-items:center}.hero.split .w{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr)}
.kick{color:var(--accent);font-weight:650;margin-bottom:14px}.lead{font-size:clamp(1.08rem,1.6vw,1.25rem);color:var(--muted);max-width:56ch;margin-top:20px;white-space:pre-line}
.acts{display:flex;flex-wrap:wrap;gap:12px;margin-top:30px}.shot{border-radius:var(--r);overflow:hidden;background:var(--band)}.shot img{width:100%;height:100%;max-height:560px;object-fit:cover}
.facts{background:var(--band);border-radius:var(--r);padding:28px;display:grid;gap:18px}.facts dt{font-size:.88rem;color:var(--muted)}.facts dd{font-size:1.12rem;font-weight:600;margin-top:2px}.facts a{text-decoration-color:var(--accent);text-underline-offset:4px}
.sec{padding-block:clamp(52px,8vw,96px)}.sec.band{background:var(--band)}.sec h2+*{margin-top:32px}.sec .sub{color:var(--muted);max-width:60ch;margin-top:12px}.sub+*{margin-top:32px}
.cards{display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr))}.card{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:26px;display:flex;flex-direction:column;gap:10px}.card p{color:var(--muted)}
.meta{display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:auto;padding-top:8px}.meta b{color:var(--accent);font-size:1.08rem}.meta span{color:var(--muted)}
.rows{max-width:780px}.row{display:flex;gap:6px 20px;justify-content:space-between;align-items:baseline;padding-block:15px;border-bottom:1px solid var(--line)}.row>span:first-child{min-width:0}.row small{display:block;color:var(--muted);font-size:.95rem}.row b{white-space:nowrap;color:var(--accent);font-variant-numeric:tabular-nums}
.menu{display:grid;gap:44px 64px;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr))}.menu h3{font-size:1.45rem;margin-bottom:8px}
.chips{display:flex;flex-wrap:wrap;gap:10px}.chips li{border:1px solid var(--line);background:var(--card);border-radius:99px;padding:8px 18px;font-weight:600}
.strip{background:var(--btn);color:var(--on)}.strip .w{display:flex;flex-wrap:wrap;gap:6px 20px;justify-content:center;padding-block:13px;font-weight:650;text-align:center}
.grid{display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr))}.grid img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:var(--r)}
.steps{display:grid;gap:26px;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));counter-reset:s}.steps li{counter-increment:s;border-top:2px solid var(--accent);padding-top:16px}.steps li::before{content:counter(s);color:var(--accent);font-weight:700}.steps p{color:var(--muted);margin-top:6px}
.quotes{display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))}figure{margin:0;background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:26px}blockquote{margin:0;font-family:${display};font-size:1.18rem;line-height:1.45}figcaption{margin-top:16px;color:var(--muted)}figcaption b{color:var(--text)}
.two{display:grid;gap:44px;align-items:start;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr)}form{display:grid;gap:16px}label{display:grid;gap:6px;font-weight:600;font-size:.95rem}input,textarea{font:inherit;width:100%;padding:12px 14px;border-radius:min(var(--r),10px);border:1px solid ${mix(c.line, c.text, 0.35)};background:var(--card);color:var(--text)}textarea{min-height:130px;resize:vertical}.hp{position:absolute;left:-9999px}.note{min-height:1.6em;font-weight:600}
footer{border-top:1px solid var(--line);padding-block:34px;color:var(--muted);font-size:.95rem}footer .w{display:flex;flex-wrap:wrap;gap:12px 28px;justify-content:space-between}.ex{background:var(--text);color:var(--bg);text-align:center;padding:9px 16px;font-size:.92rem}
@media(max-width:820px){.hero.split .w,.two{grid-template-columns:minmax(0,1fr)}.links a:not(.btn){display:none}.multi .links{width:100%;order:3;flex-wrap:nowrap;overflow-x:auto}.multi .links a:not(.btn){display:block;white-space:nowrap}.multi .top .w{flex-wrap:wrap}}
@media(max-width:480px){.acts .btn{width:100%}.top .w{gap:10px 12px}.top .btn{padding:9px 14px;font-size:.95rem}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}`
}

/** Inside the builder the site sits in a frame: menu links tell the builder which page to show, and typing doesn't jump you back to the top. */
const PREVIEW_JS = `document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a');if(!a)return;const h=a.getAttribute('href')||'';if(h[0]==='#'){e.preventDefault();const t=document.getElementById(h.slice(1));if(t)t.scrollIntoView()}else if(h[0]==='/'){e.preventDefault();parent.postMessage({cmpPage:h.slice(1)},'*')}else e.preventDefault()});addEventListener('scroll',()=>parent.postMessage({cmpScroll:scrollY},'*'),{passive:true});addEventListener('message',e=>{if(e.source===parent&&typeof(e.data||{}).cmpScrollTo==='number')scrollTo({top:e.data.cmpScrollTo,behavior:'instant'})})`

interface Part { id: string; nav?: string; html: string }

export interface SitePage { slug: string; title: string }

/** Everything the customer filled in, as sections. An empty answer never leaves an empty section behind. */
function parts(s: SiteContent, o: RenderOptions) {
  const kind = siteKind(s.templateType)
  const name = esc(s.businessName, 120) || 'Your business'
  const phone = str(s.contact?.phone, 40)
  const tel = phone.replace(/[^\d+]/g, '')
  const email = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(str(s.contact?.email, 200)) ? str(s.contact.email, 200) : ''
  const place = esc(s.contact?.location, 200)
  const booking = safeUrl(s.bookingUrl)
  const services = list(s.services).filter((x) => str(x.title))
  const treatments = list(s.treatments).filter((x) => str(x.name))
  const team = list(s.teamMembers).filter((x) => str(x.name))
  const menus = list(s.menuCategories).map((c) => ({ name: str(c.name || c.category), items: list(c.items).filter((i) => str(i.name)) })).filter((c) => c.items.length)
  const hours = list(s.openingHours).filter((h) => str(h.hours))
  const projects = list(s.projects).filter((p) => str(p.title))
  const badges = list(s.accreditations).filter((b) => str(b))
  const skills = list(s.specialisms).filter((b) => str(b))
  const steps = list(s.processSteps).filter((p) => str(p.title))
  const quotes = list(s.testimonials).filter((q) => str(q.quote))
  const gallery = list(s.images?.gallery).map((g) => ({ url: safeUrl(g.url), alt: esc(g.alt, 200) })).filter((g) => g.url && !g.url.includes('images.unsplash.com'))
  const hero = safeUrl(s.images?.hero)
  const shot = hero && !hero.includes('images.unsplash.com') ? hero : gallery[0]?.url || ''
  const rest = shot && shot === gallery[0]?.url ? gallery.slice(1) : gallery

  const out: Part[] = []
  const sec = (id: string, title: string, html: string, nav?: string, sub = '') =>
    out.push({ id, nav, html: `<h2>${title}</h2>${sub ? `<p class="sub">${sub}</p>` : ''}${html}` })

  if (badges.length) sec('accreditations', 'Qualified and accredited', `<ul class="chips">${badges.map((b) => `<li>${esc(b, 120)}</li>`).join('')}</ul>`)
  if (menus.length) sec('menu', 'Menu', `<div class="menu">${menus.map((c) => `<div>${c.name ? `<h3>${esc(c.name, 120)}</h3>` : ''}${c.items.map((i) => `<div class="row"><span>${esc(i.name, 160)}${str(i.description) ? `<small>${esc(i.description, 400)}</small>` : ''}</span>${str(i.price) ? `<b>${esc(i.price, 40)}</b>` : ''}</div>`).join('')}</div>`).join('')}</div>`, 'Menu')
  if (treatments.length) sec('prices', kind.priceList || 'Price list', `<div class="rows">${treatments.map((t) => `<div class="row"><span>${esc(t.name, 160)}${str(t.duration) ? `<small>${esc(t.duration, 80)}</small>` : ''}</span>${str(t.price) ? `<b>${esc(t.price, 40)}</b>` : ''}</div>`).join('')}</div>`, 'Prices')
  if (projects.length) sec('work', kind.projects || 'Recent work', `<div class="cards">${projects.map((p) => { const img = safeUrl(p.imageUrl); return `<article class="card">${img ? `<img src="${esc(img, 600)}" alt="" loading="lazy">` : ''}<h3>${esc(p.title, 160)}</h3>${str(p.description) ? `<p>${esc(p.description, 900)}</p>` : ''}</article>` }).join('')}</div>`, 'Work')
  if (services.length) sec('services', kind.services || 'Services', `<div class="cards">${services.map((x) => `<article class="card"><h3>${esc(x.title, 160)}</h3>${str(x.description) ? `<p>${esc(x.description, 900)}</p>` : ''}${str(x.price) || str(x.duration) ? `<p class="meta">${str(x.price) ? `<b>${esc(x.price, 60)}</b>` : ''}${str(x.duration) ? `<span>${esc(x.duration, 60)}</span>` : ''}</p>` : ''}</article>`).join('')}</div>`, kind.services || 'Services')
  if (skills.length) sec('specialisms', 'What I help with', `<ul class="chips">${skills.map((b) => `<li>${esc(b, 120)}</li>`).join('')}</ul>`)
  if (steps.length) sec('how-it-works', 'How it works', `<ol class="steps">${steps.map((p) => `<li><h3>${esc(p.title, 160)}</h3>${str(p.description) ? `<p>${esc(p.description, 600)}</p>` : ''}</li>`).join('')}</ol>`, 'How it works')
  if (rest.length) sec('gallery', 'Gallery', `<div class="grid">${rest.map((g) => `<img src="${esc(g.url, 600)}" alt="${g.alt || `${name} photo`}" loading="lazy">`).join('')}</div>`, 'Gallery')
  if (team.length) sec('team', 'Meet the team', `<div class="cards">${team.map((m) => `<article class="card"><h3>${esc(m.name, 120)}</h3>${str(m.role) ? `<p>${esc(m.role, 160)}</p>` : ''}</article>`).join('')}</div>`, 'Team')
  if (str(s.coverageArea)) sec('area', 'Where we work', `<p class="lead">${esc(s.coverageArea, 600)}</p>`)
  if (quotes.length) sec('reviews', 'What customers say', `<div class="quotes">${quotes.map((q) => `<figure><blockquote>${esc(q.quote, 900)}</blockquote>${str(q.name) || str(q.role) ? `<figcaption><b>${esc(q.name, 120)}</b>${str(q.role) ? `${str(q.name) ? ', ' : ''}${esc(q.role, 160)}` : ''}</figcaption>` : ''}</figure>`).join('')}</div>`, 'Reviews')
  if (hours.length) sec('hours', 'Opening hours', `<div class="rows">${hours.map((h) => `<div class="row"><span>${esc(h.day, 40)}</span><b>${esc(h.hours, 80)}</b></div>`).join('')}</div>`)

  const cta = kind.cta || BASE_CTA[kind.base]
  const facts = [
    phone ? `<div><dt>Call</dt><dd><a href="tel:${esc(tel)}">${esc(phone)}</a></dd></div>` : '',
    email ? `<div><dt>Email</dt><dd><a href="mailto:${esc(email)}">${esc(email)}</a></dd></div>` : '',
    place ? `<div><dt>Find us</dt><dd>${place}</dd></div>` : '',
  ].join('')
  const form = `<form data-form><label>Your name<input name="name" autocomplete="name" required maxlength="120"></label><label>Your email<input name="email" type="email" autocomplete="email" required maxlength="200"></label><label>Message<textarea name="message" required maxlength="2000"></textarea></label><label class="hp" aria-hidden="true">Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label><button class="btn" type="submit">Send message</button><p class="note" role="status"></p></form>`
  const contact: Part = { id: 'contact', nav: 'Contact', html: `<h2>${cta}</h2><div class="two">${facts ? `<dl class="facts">${facts}</dl>` : `<p class="sub">Send a message and we will get back to you.</p>`}${form}</div>` }
  return { kind, name, phone, tel, email, place, booking, shot, sections: out, contact, cta, facts, badges }
}

/** The pages a Pro site has, worked out from what the customer filled in. */
export function sitePages(s: SiteContent): SitePage[] {
  const p = parts(s, {})
  const own = p.sections.filter((x) => x.nav).map((x) => ({ slug: x.id, title: x.nav! }))
  return [{ slug: '', title: 'Home' }, ...own, { slug: 'contact', title: 'Contact' }]
}

/** One page of the site, or null when a Pro site has no such page. */
export function renderSite(s: SiteContent, o: RenderOptions = {}): string | null {
  const palette = palettes.find((p) => p.id === s.palette) || palettes[0]
  const theme = s.theme === 'dark' ? 'dark' : 'light'
  const c = siteColours(palette, theme)
  const p = parts(s, o)
  const base = p.kind.base
  const multi = !!o.multiPage
  const page = multi ? o.page || '' : ''
  const pages = multi ? sitePages(s) : []
  const here = pages.find((x) => x.slug === page)
  if (multi && !here) return null

  const root = o.linkBase || ''
  const href = (id: string) => (multi ? `${root}/${id}` : `#${id}`)
  const contactHref = href('contact')
  const main = base === 'salon' && p.booking ? { href: esc(p.booking, 600), ext: ' target="_blank" rel="noopener"' } : { href: contactHref, ext: '' }

  const nav = multi
    ? pages.filter((x) => x.slug && x.slug !== 'contact').map((x) => `<a href="${root}/${x.slug}"${x.slug === page ? ' aria-current="page"' : ''}>${x.title}</a>`)
    : p.sections.filter((x) => x.nav).slice(0, 5).map((x) => `<a href="#${x.id}">${x.nav}</a>`)

  const heroHtml = `<section class="hero${p.shot || p.facts ? ' split' : ''}"><div class="w"><div>${base === 'restaurant' && str(s.cuisineType) ? `<p class="kick">${esc(s.cuisineType, 80)}</p>` : ''}<h1>${esc(s.tagline, 200) || p.name}</h1>${str(s.description) ? `<p class="lead">${esc(s.description, 1500)}</p>` : ''}<div class="acts"><a class="btn" href="${main.href}"${main.ext}>${p.cta}</a>${p.phone ? `<a class="btn quiet" href="tel:${esc(p.tel)}">Call ${esc(p.phone)}</a>` : ''}</div></div>${p.shot ? `<div class="shot"><img src="${esc(p.shot, 600)}" alt="${p.name}"></div>` : p.facts ? `<dl class="facts">${p.facts}</dl>` : ''}</div></section>`
  const strip = base === 'trades' && s.emergencyAvailable ? `<div class="strip"><div class="w"><span>Emergency call-outs available</span>${p.phone ? `<a href="tel:${esc(p.tel)}">${esc(p.phone)}</a>` : ''}</div></div>` : ''

  let body: Part[]
  if (!multi) body = [...p.sections, p.contact]
  else if (!page) {
    // Home: the parts with no page of their own, then a taste of the first page and the reviews.
    const first = p.sections.find((x) => x.nav), reviews = p.sections.find((x) => x.id === 'reviews')
    body = p.sections.filter((x) => !x.nav || x === first || x === reviews)
  } else if (page === 'contact') body = [...p.sections.filter((x) => x.id === 'hours' || x.id === 'area'), p.contact].reverse()
  else body = p.sections.filter((x) => x.id === page)
  const h1 = (html: string) => html.replace('<h2>', '<h1 style="font-size:clamp(2rem,5vw,3.2rem);margin-bottom:32px">').replace('</h2>', '</h1>')
  const sections = body.map((x, i) => `<section class="sec${i % 2 ? '' : ' band'}" id="${x.id}"><div class="w">${multi && page && i === 0 ? h1(x.html) : x.html}</div></section>`).join('\n')
  const more = multi && page !== 'contact' && page ? `<section class="sec"><div class="w"><h2>Ready to talk?</h2><p class="acts"><a class="btn" href="${main.href}"${main.ext}>${p.cta}</a></p></div></section>` : ''

  const plainName = str(s.businessName, 120) || 'Your business'
  const title = page ? `${here!.title} | ${plainName}` : [plainName, str(s.tagline, 90)].filter(Boolean).join(' | ')
  const desc = str(s.description, 158) || `${plainName}${str(s.contact?.location, 60) ? `, ${str(s.contact.location, 60)}` : ''}. Services, prices and how to get in touch.`
  const url = o.subdomain ? `https://${o.subdomain}.${SITE_DOMAIN}/${page}` : ''
  const socials = [['Instagram', safeUrl(s.social?.instagram, 'instagram.com')], ['Facebook', safeUrl(s.social?.facebook, 'facebook.com')], ['X', safeUrl(s.social?.twitter, 'x.com')]].filter((x) => x[1])
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@type': base === 'restaurant' ? 'Restaurant' : 'LocalBusiness', name: plainName, description: desc, ...(url ? { url: `https://${o.subdomain}.${SITE_DOMAIN}/` } : {}), ...(p.phone ? { telephone: p.phone } : {}), ...(p.email ? { email: p.email } : {}), ...(str(s.contact?.location) ? { address: str(s.contact.location, 200) } : {}), ...(socials.length ? { sameAs: socials.map((x) => x[1]) } : {}) }).replace(/</g, '\\u003c')
  const send = o.subdomain
    ? `const f=document.querySelector('[data-form]');if(f)f.addEventListener('submit',async e=>{e.preventDefault();const n=f.querySelector('.note'),b=f.querySelector('button'),d=Object.fromEntries(new FormData(f));b.disabled=true;n.textContent='Sending...';try{const r=await fetch('https://${SITE_DOMAIN}/api/form-submit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...d,subdomain:${JSON.stringify(o.subdomain)}})});if(!r.ok)throw 0;f.reset();n.textContent='Thank you. Your message has been sent.'}catch{n.textContent=${JSON.stringify(p.phone || p.email ? `That did not send. Please ${p.phone ? 'call' : 'email'} instead.` : 'That did not send. Please try again in a minute.').replace(/</g, '\\u003c')}}b.disabled=false})`
    : `const f=document.querySelector('[data-form]');if(f)f.addEventListener('submit',e=>{e.preventDefault();f.querySelector('.note').textContent='This is an example. Messages reach you once your site is live.'});${o.linkBase ? '' : PREVIEW_JS}`

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title, 240)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="${c.bg}">
${url ? `<link rel="canonical" href="${url}">\n<meta property="og:url" content="${url}">` : '<meta name="robots" content="noindex">'}
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title, 240)}">
<meta property="og:description" content="${esc(desc)}">${p.shot ? `\n<meta property="og:image" content="${esc(p.shot, 600)}">` : ''}
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${c.button}"/><text x="32" y="44" font-family="Georgia,serif" font-size="36" text-anchor="middle" fill="${c.onButton}">${esc((plainName.match(/[\p{L}\p{N}]/u) || ['•'])[0].toUpperCase())}</text></svg>`)}">
<script type="application/ld+json">${ld}</script>
<style>${css(c, base, theme)}</style>
</head>
<body${multi ? ' class="multi"' : ''}>
<a class="skip" href="#main">Skip to content</a>
${o.exampleNote ? `<p class="ex">${esc(o.exampleNote)}</p>` : ''}
<header class="top"><div class="w"><a class="brand" href="${multi ? `${root}/` : '#main'}">${p.name}</a><nav class="links" aria-label="Main">${nav.join('')}</nav><a class="btn" href="${main.href}"${main.ext}>${p.cta}</a></div></header>
<main id="main">
${page ? '' : strip + heroHtml}
${sections}
${more}
</main>
<footer><div class="w"><span>&copy; ${o.year || new Date().getFullYear()} ${p.name}</span>${socials.map((x) => `<a href="${esc(x[1], 600)}" rel="noopener" target="_blank">${x[0]}</a>`).join('')}${o.showBranding === false ? '' : `<a href="https://${SITE_DOMAIN}">Made with CraftMyPage</a>`}</div></footer>
<script>${send}</script>${o.analyticsToken && /^[a-f0-9]{16,64}$/i.test(o.analyticsToken) ? `\n<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${o.analyticsToken}"}'></script>` : ''}
</body>
</html>`
}
