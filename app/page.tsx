import Link from 'next/link'
import { PricingSection } from '@/components/PricingSection'
import { getTemplate, templates, templateShot } from '@/lib/template-data'
import { PLANS } from '@/lib/plans'

const kitTemplates = templates.filter((t) => t.kit && t.preview)

const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'CraftMyPage',
    url: 'https://craftmypage.com',
    description: 'Create a professional website for your business in minutes. No coding required. Hosting and a web address are included.',
    applicationCategory: 'WebApplication',
    operatingSystem: 'Web',
    offers: {
      '@type': 'Offer',
      price: String(PLANS.starter.monthly),
      priceCurrency: 'GBP',
      description: `Free to build and preview. £${PLANS.starter.monthly} a month to put your site live.`,
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: ['US', 'GB', 'AU', 'CA', 'IE', 'NZ'],
        returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
        merchantReturnDays: 30,
                refundType: 'https://schema.org/FullRefund',
      },
    },
    featureList: [
      'No coding required',
      'Mobile-ready websites',
      'Hosting included',
      'Live in minutes',
      '30-day money-back guarantee',
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'How long does it take to build a website with CraftMyPage?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'A few minutes for a simple site. You choose a design, fill in your details and publish. There is no coding and nothing to install.',
        },
      },
      {
        '@type': 'Question',
        name: 'Do I need any technical knowledge to use CraftMyPage?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No. CraftMyPage is built for business owners, not developers. If you can fill in a form, you can build a professional website.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is hosting included?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. Hosting is part of your plan, along with a secure web address ending in craftmypage.com.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is there a money-back guarantee?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. Press the refund button in your dashboard within 30 days of paying and you get all of it back.',
        },
      },
      {
        '@type': 'Question',
        name: 'Does CraftMyPage work for businesses outside the UK?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. Anyone can use it, and your site opens anywhere in the world. Prices are in pounds.',
        },
      },
    ],
  },
]

const showcase = ['trades', 'hair-beauty', 'food-drink', 'professional'].map((type) => getTemplate(type)!)

const businessTypes = [
  {
    title: 'Builders and Trades',
    description: 'List your services and prices, the areas you cover and your accreditations, with your number at the top.',
  },
  {
    title: 'Hair and Beauty',
    description: 'Share your price list and your team, with a button to the booking page you already use.',
  },
  {
    title: 'Restaurants and Cafes',
    description: 'Put your menu, opening hours and address where people can read them on a phone.',
  },
  {
    title: 'Consultants and Coaches',
    description: 'Say what you help with, how it works and what it costs, in your own words.',
  },
]

export default function Home() {
  return (
    <main>
      {/* JSON-LD structured data — hardcoded, no user input, safe */}
      {/* eslint-disable-next-line react/no-danger */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd[0]) }} />
      {/* eslint-disable-next-line react/no-danger */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd[1]) }} />
      {/* Hero */}
      <section className="bg-white">
        <div className="mx-auto max-w-5xl px-6 py-24 md:py-32 text-center">
          <p className="text-brand-600 font-semibold text-sm tracking-wide uppercase mb-4">
            Professional websites for local businesses
          </p>
          <h1 className="text-4xl md:text-6xl font-bold text-neutral-900 leading-tight tracking-tight">
            Your business deserves a website.
            <br className="hidden md:block" />
            {' '}Get one in 5 minutes.
          </h1>
          <p className="mt-6 text-lg md:text-xl text-neutral-500 max-w-2xl mx-auto">
            Fill in your details, watch the site appear, and go live when you like it. Free to build.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/generate"
              className="inline-flex items-center justify-center rounded-lg bg-brand-600 px-8 py-3.5 text-base font-semibold text-white shadow-sm hover:bg-brand-700 transition-colors"
            >
              Build your site now
            </Link>
            <Link
              href="/templates"
              className="inline-flex items-center justify-center rounded-lg border border-neutral-300 bg-white px-8 py-3.5 text-base font-semibold text-neutral-700 shadow-sm hover:bg-neutral-50 transition-colors"
            >
              Browse templates
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="bg-neutral-50">
        <div className="mx-auto max-w-5xl px-6 py-20 md:py-24">
          <h2 className="text-3xl md:text-4xl font-bold text-neutral-900 text-center tracking-tight">
            Three steps. That is it.
          </h2>
          <p className="mt-4 text-neutral-500 text-center text-lg max-w-xl mx-auto">
            Answer a few questions and see your site change as you type.
          </p>
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
            {[
              {
                step: '1',
                title: 'Fill in your details',
                description: 'Business name, what you do, contact info. The basics you already know.',
              },
              {
                step: '2',
                title: 'Pick a style',
                description: 'Choose a colour palette that fits your brand. Every option looks professional.',
              },
              {
                step: '3',
                title: 'Go live instantly',
                description: 'Choose a plan and publish. Share the link and add it to your Google profile.',
              },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-white text-xl font-bold">
                  {item.step}
                </div>
                <h3 className="mt-5 text-lg font-semibold text-neutral-900">{item.title}</h3>
                <p className="mt-2 text-neutral-500 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Template showcase */}
      <section className="bg-white">
        <div className="mx-auto max-w-5xl px-6 py-20 md:py-24">
          <h2 className="text-3xl md:text-4xl font-bold text-neutral-900 text-center tracking-tight">
            See a finished one
          </h2>
          <p className="mt-4 text-neutral-500 text-center text-lg max-w-xl mx-auto">
            These are working example sites. Yours is made the same way.
          </p>
          <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {showcase.map((t) => (
              <Link
                key={t.type}
                href={`/templates/${t.type}`}
                className="group rounded-xl border border-neutral-200 overflow-hidden hover:border-neutral-300 hover:shadow-md transition-all"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={templateShot(t.type)} alt={`${t.name} example website`} width={1200} height={750} loading="lazy" className="w-full aspect-[16/10] object-cover object-top" />
                <div className="p-5">
                  <h3 className="text-lg font-semibold text-neutral-900 group-hover:text-brand-600 transition-colors">{t.name}</h3>
                  <p className="mt-1 text-neutral-500 text-sm leading-relaxed">{t.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Who it's for */}
      <section className="bg-neutral-50">
        <div className="mx-auto max-w-5xl px-6 py-20 md:py-24">
          <h2 className="text-3xl md:text-4xl font-bold text-neutral-900 text-center tracking-tight">
            Built for businesses like yours
          </h2>
          <p className="mt-4 text-neutral-500 text-center text-lg max-w-xl mx-auto">
            Whether you work with your hands or your head, your customers are searching for you online.
          </p>
          <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {businessTypes.map((type) => (
              <div
                key={type.title}
                className="rounded-xl bg-white border border-neutral-200 p-6"
              >
                <h3 className="text-lg font-semibold text-neutral-900">{type.title}</h3>
                <p className="mt-2 text-neutral-500 text-sm leading-relaxed">{type.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Finished templates you can buy once */}
      {kitTemplates.length > 0 && (
        <section className="bg-white" aria-labelledby="kits-title">
          <div className="mx-auto max-w-5xl px-6 py-20 md:py-24">
            <p className="text-brand-600 font-semibold text-sm tracking-wide uppercase mb-3 text-center">New: buy once, host anywhere</p>
            <h2 id="kits-title" className="text-3xl md:text-4xl font-bold text-neutral-900 text-center tracking-tight">
              Finished templates, ready to download
            </h2>
            <p className="mt-4 text-neutral-500 text-center text-lg max-w-2xl mx-auto">
              Hand-built HTML templates with light and dark mode, live demos and a setup guide. Pay once, edit in any text editor, host free.
            </p>
            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
              {kitTemplates.map((t) => (
                <Link
                  key={t.type}
                  href={`/templates/${t.type}`}
                  className="group rounded-xl border border-neutral-200 overflow-hidden hover:border-neutral-300 hover:shadow-md transition-all"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={t.preview!.cover} alt={`${t.name} template`} width={1280} height={720} loading="lazy" className="w-full aspect-video object-cover" />
                  <div className="p-5">
                    <p className="text-sm text-neutral-500">{t.bestFor.split(',').slice(0, 2).join(',')}</p>
                    <h3 className="mt-1 text-lg font-semibold text-neutral-900 group-hover:text-brand-600 transition-colors">{t.name}</h3>
                    <p className="mt-2 text-sm font-semibold text-neutral-900">£{t.price} <span className="font-normal text-neutral-500">one-off</span></p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Pricing */}
      <PricingSection />

      {/* SEO section */}
      <section className="bg-white">
        <div className="mx-auto max-w-5xl px-6 py-20 md:py-24">
          <h2 className="text-3xl md:text-4xl font-bold text-neutral-900 text-center tracking-tight">
            Built for Google
          </h2>
          <p className="mt-4 text-neutral-500 text-center text-lg max-w-xl mx-auto">
            No one can promise you a ranking. These are the basics Google asks for, done for you.
          </p>
          <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                title: 'Proper meta tags',
                description: 'Title, description, and Open Graph tags are generated automatically from your business details.',
              },
              {
                title: 'Semantic HTML',
                description: 'Clean, meaningful markup that search engines understand. No div soup.',
              },
              {
                title: 'Fast loading',
                description: 'Plain, light pages with nothing loaded from anywhere else.',
              },
              {
                title: 'Mobile-first design',
                description: 'Every template is responsive by default. Google prioritises mobile-friendly sites.',
              },
              {
                title: 'Structured data',
                description: 'Your business name, place and phone number, written in the format search engines read.',
              },
              {
                title: 'No bloat',
                description: 'No page builders, no WordPress plugins, no JavaScript frameworks slowing you down.',
              },
            ].map((feature) => (
              <div key={feature.title} className="rounded-xl bg-white border border-neutral-200 p-6">
                <h3 className="text-base font-semibold text-neutral-900">{feature.title}</h3>
                <p className="mt-2 text-neutral-500 text-sm leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA footer */}
      <section className="bg-neutral-900">
        <div className="mx-auto max-w-5xl px-6 py-20 md:py-24 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
            Ready to get online?
          </h2>
          <p className="mt-4 text-neutral-400 text-lg max-w-lg mx-auto">
            Your competitors already have a website. It takes 5 minutes to join them.
          </p>
          <Link
            href="/generate"
            className="mt-10 inline-flex items-center justify-center rounded-lg bg-brand-600 px-8 py-3.5 text-base font-semibold text-white shadow-sm hover:bg-brand-700 transition-colors"
          >
            Build your site now
          </Link>
        </div>
      </section>

      {/* Site footer */}
      <footer className="bg-neutral-950 border-t border-neutral-800">
        <div className="mx-auto max-w-5xl px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-neutral-500">&copy; {new Date().getFullYear()} CraftMyPage. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/templates" className="text-sm text-neutral-500 hover:text-neutral-300 transition-colors">Templates</Link>
            <Link href="/terms" className="text-sm text-neutral-500 hover:text-neutral-300 transition-colors">Terms of service</Link>
            <Link href="/privacy" className="text-sm text-neutral-500 hover:text-neutral-300 transition-colors">Privacy</Link>
          </div>
        </div>
      </footer>
    </main>
  )
}
