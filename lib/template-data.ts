// ---------------------------------------------------------------------------
// Shared template and palette data used by the gallery and detail pages
// ---------------------------------------------------------------------------

export type PageType = 'single' | 'multi'
export type CategoryType = 'all' | 'services' | 'food-hospitality' | 'creative' | 'professional' | 'health-wellness' | 'retail' | 'tech'

export interface Palette {
  id: string
  name: string
  category: string
  darkBg: string
  lightBg: string
  accent: string
  darkText: string
  lightText: string
}

export interface Template {
  type: string
  name: string
  description: string
  bestFor: string
  pages: PageType
  pageCount?: number
  mockupStyle: string
  category: CategoryType
  buyUrl?: string   // Lemon Squeezy product URL — set once store is live
  price?: number    // Price in GBP
  /** Slug of a finished, sellable kit in /template-kits. Templates with a kit
   *  download as that kit; templates without one download the generic page. */
  kit?: string
  /** Real screenshots of the kit, served from /public/templates/<type>/ */
  preview?: { light: string; dark: string; mobile: string; mobileDark: string; cover: string; og: string }
  /** Live demo of the kit, served from /public/demos/<kit>/ */
  demoUrl?: string
  /** Short product name used in listings, e.g. "Haven" */
  productName?: string
}

export interface TemplateDetail {
  name: string
  description: string
  longDescription: string
  bestFor: string
  features: { title: string; description: string }[]
  layoutSections: string[]  // Used for single-page templates (or default page for multi)
  pages?: { name: string; sections: string[] }[]  // For multi-page templates
  /** What's in the download, shown on the detail page for kit templates */
  included?: string[]
  /** SEO title and description for the detail page */
  seoTitle?: string
  seoDescription?: string
}

// ---------------------------------------------------------------------------
// Industry categories
// ---------------------------------------------------------------------------

export const categories: { key: CategoryType; label: string }[] = [
  { key: 'all', label: 'All industries' },
  { key: 'services', label: 'Services' },
  { key: 'food-hospitality', label: 'Food and hospitality' },
  { key: 'creative', label: 'Creative' },
  { key: 'professional', label: 'Professional' },
  { key: 'health-wellness', label: 'Health and wellness' },
  { key: 'retail', label: 'Retail' },
  { key: 'tech', label: 'Tech' },
]

// ---------------------------------------------------------------------------
// Colour palettes
// ---------------------------------------------------------------------------

export const palettes: Palette[] = [
  // Celestial / spiritual
  { id: 'dark-celestial', name: 'Dark Celestial', category: 'celestial', darkBg: '#0D0B1A', lightBg: '#F5F0E8', accent: '#C9A84C', darkText: '#F5F0E8', lightText: '#1a1a2e' },
  { id: 'ethereal-light', name: 'Ethereal Light', category: 'celestial', darkBg: '#1B1833', lightBg: '#F8F6FC', accent: '#9B8EC4', darkText: '#E8E4F0', lightText: '#2D2B3D' },
  { id: 'crystal-rose', name: 'Crystal Rose', category: 'celestial', darkBg: '#1A1517', lightBg: '#FDF2F4', accent: '#D4A0A0', darkText: '#F0E6E8', lightText: '#2d1f23' },
  // Nature / organic
  { id: 'earthy-sage', name: 'Earthy Sage', category: 'nature', darkBg: '#1A1F1A', lightBg: '#F0EDE4', accent: '#8B9A6B', darkText: '#E8E0D4', lightText: '#1a1f1a' },
  { id: 'warm-amber', name: 'Warm Amber', category: 'nature', darkBg: '#1F1710', lightBg: '#F5EDE0', accent: '#D4943A', darkText: '#F0E8DC', lightText: '#1f1710' },
  // Professional / corporate
  { id: 'steel-blue', name: 'Steel Blue', category: 'professional', darkBg: '#0F1923', lightBg: '#EEF2F7', accent: '#4A90D9', darkText: '#E8EDF2', lightText: '#0f1923' },
  { id: 'slate-grey', name: 'Slate Grey', category: 'professional', darkBg: '#18181B', lightBg: '#F4F4F5', accent: '#71717A', darkText: '#E4E4E7', lightText: '#27272A' },
  { id: 'navy-gold', name: 'Navy Gold', category: 'professional', darkBg: '#0C1220', lightBg: '#F0F2F8', accent: '#B8860B', darkText: '#E0E4ED', lightText: '#1a2035' },
  // Bold / modern
  { id: 'electric-coral', name: 'Electric Coral', category: 'bold', darkBg: '#1A1118', lightBg: '#FFF5F5', accent: '#FF6B6B', darkText: '#F0E4E8', lightText: '#2d1b28' },
  { id: 'fresh-mint', name: 'Fresh Mint', category: 'bold', darkBg: '#0F1A17', lightBg: '#F0FAF7', accent: '#34D399', darkText: '#D1FAE5', lightText: '#064E3B' },
  { id: 'vivid-indigo', name: 'Vivid Indigo', category: 'bold', darkBg: '#110F24', lightBg: '#F0EEFF', accent: '#6366F1', darkText: '#E0E0FF', lightText: '#1e1b4b' },
  // Warm / welcoming
  { id: 'terracotta', name: 'Terracotta', category: 'warm', darkBg: '#1C1410', lightBg: '#FDF6F0', accent: '#C2703E', darkText: '#F0E0D0', lightText: '#3b2518' },
]

// ---------------------------------------------------------------------------
// Templates (gallery list)
// ---------------------------------------------------------------------------

function kitPreview(type: string): Template['preview'] {
  const base = `/templates/${type}`
  return {
    light: `${base}/desktop-light.webp`,
    dark: `${base}/desktop-dark.webp`,
    mobile: `${base}/mobile-light.webp`,
    mobileDark: `${base}/mobile-dark.webp`,
    cover: `${base}/cover.webp`,
    og: `${base}/og.png`,
  }
}

export const templates: Template[] = [
  // Finished kits — real, distinct templates with live demos (see /template-kits)
  { type: 'therapist', name: 'Haven: Therapist & Counsellor', productName: 'Haven', description: 'A calm one-page site for private practice. Who you help, how you work, fees, what to expect and a gentle booking form.', bestFor: 'Therapists, counsellors, psychotherapists, coaches', pages: 'single', mockupStyle: 'grid-3', category: 'health-wellness', price: 29, kit: 'haven-therapist', demoUrl: '/demos/haven-therapist/index.html', preview: kitPreview('therapist') },
  { type: 'app-launch', name: 'Launchpad: Indie App Launch', productName: 'Launchpad', description: 'A launch page for an iPhone or Android app, with the Support and Privacy Policy pages App Store Connect asks for.', bestFor: 'Indie app developers, solo founders, small studios', pages: 'single', mockupStyle: 'hero-wide', category: 'tech', price: 24, kit: 'launchpad-app', demoUrl: '/demos/launchpad-app/index.html', preview: kitPreview('app-launch') },
  { type: 'cleaning', name: 'Spotless: Cleaning Company', productName: 'Spotless', description: 'A bright site for cleaning businesses with an instant price estimate, room-by-room checklist and postcode checker.', bestFor: 'Home cleaners, end-of-tenancy and office cleaning companies', pages: 'single', mockupStyle: 'grid-3', category: 'services', price: 24, kit: 'spotless-cleaning', demoUrl: '/demos/spotless-cleaning/index.html', preview: kitPreview('cleaning') },
  // Single-page — £15 each
  { type: 'standard', name: 'Standard', description: 'A simple one-page site for any business: what you do, what it costs, and how to reach you.', bestFor: 'Any business', pages: 'single', mockupStyle: 'grid-3', category: 'services', price: 15 },
  { type: 'trades', name: 'Trades and Services', description: 'For people who work with their hands. Services with prices, accreditations, the areas you cover and an emergency call-out bar.', bestFor: 'Plumbers, builders, electricians, roofers', pages: 'single', mockupStyle: 'split-gallery', category: 'services', price: 15 },
  { type: 'hair-beauty', name: 'Hair and Beauty', description: 'A clear price list, your team and a booking button that goes to the page you already use.', bestFor: 'Salons, spas, barbers, nail techs', pages: 'single', mockupStyle: 'gallery-4', category: 'health-wellness', price: 15 },
  { type: 'food-drink', name: 'Food and Drink', description: 'Your menu as real text, opening hours and a way to ask for a table.', bestFor: 'Restaurants, cafes, pubs, bakeries', pages: 'single', mockupStyle: 'menu-list', category: 'food-hospitality', price: 15 },
  { type: 'portfolio', name: 'Portfolio', description: 'Your projects first, then your packages and prices, in a quiet design that stays out of the way.', bestFor: 'Photographers, designers, artists, videographers', pages: 'single', mockupStyle: 'grid-6', category: 'creative', price: 15 },
  { type: 'professional', name: 'Professional', description: 'What you help with, how it works and what it costs, for people who sell their expertise.', bestFor: 'Consultants, coaches, accountants, solicitors', pages: 'single', mockupStyle: 'grid-3', category: 'professional', price: 15 },
  { type: 'health-fitness', name: 'Health and Fitness', description: 'Classes and sessions with prices and times, plus the people who teach them.', bestFor: 'Personal trainers, gyms, yoga studios, sports coaches', pages: 'single', mockupStyle: 'timetable', category: 'health-wellness', price: 15 },
  { type: 'events', name: 'Events and Entertainment', description: 'Packages with prices, recent events and a simple way to ask about a date.', bestFor: 'DJs, entertainers, venues, event planners', pages: 'single', mockupStyle: 'hero-wide', category: 'food-hospitality', price: 15 },
  { type: 'pet-services', name: 'Pet Services', description: 'Services with prices, the areas you cover and kind words from owners.', bestFor: 'Dog groomers, walkers, vets, pet sitters', pages: 'single', mockupStyle: 'gallery-4', category: 'services', price: 15 },
  { type: 'automotive', name: 'Automotive', description: 'MOT, servicing and repairs with prices, your guarantees and your opening hours.', bestFor: 'Garages, detailers, car dealers, mechanics', pages: 'single', mockupStyle: 'split-gallery', category: 'services', price: 15 },
  { type: 'education', name: 'Education and Tutoring', description: 'Lessons with prices, the subjects you teach and how it all works.', bestFor: 'Tutors, training providers, music teachers, driving instructors', pages: 'single', mockupStyle: 'grid-3', category: 'professional', price: 15 },
  { type: 'property', name: 'Property and Lettings', description: 'What you offer, what you charge and an easy way to ask for a valuation.', bestFor: 'Estate agents, landlords, property managers', pages: 'single', mockupStyle: 'listings', category: 'professional', price: 15 },
  { type: 'medical', name: 'Medical and Dental', description: 'Treatments and fees, your team and your opening hours, set out plainly for patients.', bestFor: 'Clinics, dentists, physios, opticians', pages: 'single', mockupStyle: 'grid-3', category: 'health-wellness', price: 15 },
  { type: 'creative-agency', name: 'Creative Agency', description: 'Recent work with a short story each, then what you do and what it costs.', bestFor: 'Design studios, marketing agencies, dev shops', pages: 'single', mockupStyle: 'hero-wide', category: 'creative', price: 15 },
  { type: 'shop', name: 'Shop', description: 'What you sell, where you are and when you are open. For shops people visit or ring, not online checkouts.', bestFor: 'Boutiques, gift shops, artisan sellers, online stores', pages: 'single', mockupStyle: 'product-grid', category: 'retail', price: 15 },
  // Multi-page — £29 each
  { type: 'business-pro', name: 'Business Pro', description: 'Separate pages for services, how it works, your team and reviews.', bestFor: 'Established businesses, agencies, consultancies', pages: 'multi', pageCount: 6, mockupStyle: 'multi-tabs', category: 'professional', price: 29 },
  { type: 'startup', name: 'Startup', description: 'Separate pages for what your product does, how it works and the people behind it.', bestFor: 'SaaS startups, tech companies, app launches', pages: 'multi', pageCount: 5, mockupStyle: 'multi-tabs', category: 'tech', price: 29 },
  { type: 'restaurant-full', name: 'Restaurant Full', description: 'Separate pages for the menu, private dining and reviews, with your opening hours on the home page.', bestFor: 'Restaurants, bars, hotels, catering businesses', pages: 'multi', pageCount: 5, mockupStyle: 'multi-tabs', category: 'food-hospitality', price: 29 },
  { type: 'portfolio-full', name: 'Portfolio Full', description: 'Separate pages for your work, services, how you work and reviews.', bestFor: 'Freelancers, architects, interior designers', pages: 'multi', pageCount: 6, mockupStyle: 'multi-tabs', category: 'creative', price: 29 },
  { type: 'clinic', name: 'Clinic', description: 'Separate pages for treatments and fees, services, your team and reviews.', bestFor: 'Dental practices, physio clinics, veterinary surgeries', pages: 'multi', pageCount: 6, mockupStyle: 'multi-tabs', category: 'health-wellness', price: 29 },
  { type: 'property-full', name: 'Property Full', description: 'Separate pages for services, how you sell, your team and reviews.', bestFor: 'Estate agents, letting agencies, property developers', pages: 'multi', pageCount: 6, mockupStyle: 'multi-tabs', category: 'professional', price: 29 },
]

// ---------------------------------------------------------------------------
// Template detail data (for the [type] detail page)
// ---------------------------------------------------------------------------

export const templateDetails: Record<string, TemplateDetail> = {
  therapist: {
    name: 'Haven: Therapist & Counsellor',
    description: 'A calm, trustworthy website for your private practice.',
    longDescription: 'Haven is built around the questions people ask before they book a first call with a therapist: who do you help, how do you work, what does it cost and what happens next. Warm typography, a fees section with reduced-fee spaces, a gentle booking form, crisis signposting and no testimonials, because many professional bodies restrict them. Light and dark mode, accessible to WCAG 2.1 AA.',
    bestFor: 'Therapists, counsellors, psychotherapists, coaches',
    seoTitle: 'Therapist Website Template (HTML, light & dark): Haven',
    seoDescription: 'A calm one-page website template for therapists and counsellors in private practice. Fees, approach, FAQ, booking form, privacy notice and crisis signposting. Instant download, £29.',
    features: [
      { title: 'Written for therapy', description: 'Sections for who you help, your approach, credentials, fees and what to expect, in the order clients look for them.' },
      { title: 'No testimonials, on purpose', description: 'Builds trust with credentials and a “check my registration” link instead, in line with common professional-body guidance.' },
      { title: 'Fees up front', description: 'Session fee, free intro call, reduced-fee spaces and cancellation policy, so fewer back-and-forth emails.' },
      { title: 'Gentle booking form', description: 'Asks for very little, tells people not to share sensitive details, and links to a ready-to-adapt privacy notice.' },
      { title: 'Crisis signposting', description: 'A footer note with emergency and helpline numbers, for anyone who finds your site at a hard moment.' },
      { title: 'Light, dark, accessible', description: 'Follows the visitor’s system theme, with a toggle. Checked with axe-core to WCAG 2.1 AA in every palette.' },
    ],
    included: ['index.html, thank-you.html, privacy.html and 404.html', 'styles.css and main.js (no frameworks, no build step)', '3 colour palettes, light and dark mode', 'README with setup, form and free-hosting guide', 'Standard licence for one website'],
    layoutSections: ['nav', 'hero', 'credentials', 'testimonials', 'lead-form', 'footer'],
  },
  'app-launch': {
    name: 'Launchpad: Indie App Launch',
    description: 'A launch page that looks as good as your app.',
    longDescription: 'Launchpad is a landing page for an indie iPhone or Android app, made by someone who ships apps. A pure-CSS phone mockup, a features bento, a privacy label section, pricing, changelog and FAQ, plus the Support and Privacy Policy pages App Store Connect and Google Play ask for. Flip one attribute to switch to pre-launch mode with a waitlist form.',
    bestFor: 'Indie app developers, solo founders, small studios',
    seoTitle: 'App Landing Page Template with Support & Privacy Pages: Launchpad',
    seoDescription: 'An HTML landing page template for indie iOS and Android apps. Phone mockup, features, privacy label, pricing, changelog, plus App Store-ready support and privacy policy pages. £24.',
    features: [
      { title: 'App Store-ready pages', description: 'Includes the Support URL and Privacy Policy URL pages that App Store Connect and Google Play require.' },
      { title: 'Pre-launch mode', description: 'Change one attribute and the store buttons become a waitlist form. Switch back on launch day.' },
      { title: 'Pure-CSS phone mockup', description: 'Sharp on every screen and editable as HTML, or drop in your own screenshots.' },
      { title: 'Privacy label section', description: 'Show what you collect (ideally nothing) in a format App Store shoppers already recognise.' },
      { title: 'Pricing and changelog', description: 'Free, subscription and lifetime plans, and a changelog that proves the app is alive.' },
      { title: 'Light, dark, accessible', description: 'Follows the visitor’s system theme, with a toggle. Checked with axe-core to WCAG 2.1 AA in every palette.' },
    ],
    included: ['index.html, support.html, privacy.html and 404.html', 'styles.css and main.js (no frameworks, no build step)', '3 colour palettes, light and dark, live and pre-launch modes', 'README with badge, Smart App Banner and hosting guide', 'Standard licence for one website'],
    layoutSections: ['nav', 'hero', 'credentials', 'testimonials', 'contact', 'footer'],
  },
  cleaning: {
    name: 'Spotless: Cleaning Company',
    description: 'Show a price in 30 seconds. Get the booking while they’re keen.',
    longDescription: 'Spotless is a website for cleaning businesses with an instant estimate built into the hero. Visitors pick the type of clean, bedrooms, bathrooms, frequency and extras and see a price range straight away. Then they book it with the estimate copied into the form. Also includes a room-by-room checklist, postcode checker, guarantee band and FAQ.',
    bestFor: 'Home cleaners, end-of-tenancy and office cleaning companies',
    seoTitle: 'Cleaning Business Website Template with Instant Quote: Spotless',
    seoDescription: 'A cleaning company website template with a built-in instant price estimate, room-by-room checklist, postcode checker and booking form. HTML, light and dark. £24.',
    features: [
      { title: 'Instant estimate', description: 'Prices, extras and frequency discounts live in one small config block. The estimate is copied into the booking form.' },
      { title: 'What’s included, room by room', description: 'An accessible tabbed checklist that answers “what do you actually do?” before anyone asks.' },
      { title: 'Postcode checker', description: 'Visitors check whether you cover them. It reads the same list as your areas section.' },
      { title: 'Real-reviews guidance', description: 'Example reviews are labelled, with guidance on replacing them with real ones (fake reviews are illegal in the UK and US).' },
      { title: 'Booking form that converts', description: 'Short, mobile-friendly and ready for Formspree, Basin or Netlify Forms.' },
      { title: 'Light, dark, accessible', description: 'Follows the visitor’s system theme, with a toggle. Checked with axe-core to WCAG 2.1 AA in every palette.' },
    ],
    included: ['index.html, thank-you.html, privacy.html and 404.html', 'styles.css, main.js and estimator.js (your prices)', '3 colour palettes, light and dark mode', 'README with pricing, form and free-hosting guide', 'Standard licence for one website'],
    layoutSections: ['nav', 'hero', 'services-grid', 'testimonials', 'quote-form', 'footer'],
  },
}

// Helper to find a template by type
export function getTemplateByType(type: string): Template | undefined {
  return templates.find((t) => t.type === type)
}

/** Kits have their own write-up. Builder templates describe themselves in one honest line; what they do comes from lib/template-facts.ts. */
export function getTemplateDetail(type: string): TemplateDetail {
  if (templateDetails[type]) return templateDetails[type]
  const t = templates.find((x) => x.type === type) || templates.find((x) => x.type === 'standard')!
  return {
    name: t.name,
    description: `${t.name} website`,
    longDescription: t.description,
    bestFor: t.bestFor,
    features: [],
    layoutSections: [],
  }
}

/** A real picture of the example site for a builder template. Made by scripts/template-shots.mjs. */
export const templateShot = (type: string) => `/template-shots/${type}.jpg`

/** Templates the site builder makes, as opposed to the kits people download. */
export const builderTemplates = templates.filter((t) => !t.kit)

/** Only finished kits are sold as downloads. The others all share one generic page, so selling it under each name would mislead buyers. */
export function downloadPrice(t: Pick<Template, 'price' | 'kit'>): number | null {
  return t.kit && t.price ? t.price : null
}

export function getTemplate(type: string): Template | undefined {
  return templates.find((t) => t.type === type)
}
