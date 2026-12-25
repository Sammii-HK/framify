// Run with: npm test
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { contrast, isProTemplate, renderSite, siteColours, sitePages, VALID_PALETTES, type SiteContent } from './site-html.ts'
import { demoSite, withExample } from './demo-sites.ts'
import { builderTemplates, palettes, templateShot } from './template-data.ts'
import { readHost } from './hosts.ts'
import { appUrl, PLANS, subdomainProblem, toSubdomain } from './plans.ts'
import { fitWithin, isImageKey, MAX_UPLOAD_BYTES } from './images.ts'
import { isOwner, paidSubscription, publishState, readCustomerId, refundablePayments } from './subscription-rules.ts'

const words = (html: string) => html.replace(/<(style|script)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
const nasty = `"><script>alert(1)</script><img src=x onerror=alert(1)>`

test('every template makes a full page of real words, with nothing loaded from anywhere else', () => {
  assert.equal(builderTemplates.length, 21)
  for (const t of builderTemplates) {
    const site = demoSite(t.type)
    assert.ok(site, `${t.type} has no example`)
    const multiPage = t.pages === 'multi'
    const html = renderSite(site, { multiPage })!
    assert.ok(words(html).length > 200, `${t.type} is nearly blank`)
    assert.doesNotMatch(html, /<script[^>]+src=|unpkg|cdn\.|text\/babel|@import|<link[^>]+stylesheet/i, `${t.type} depends on an outside file`)
    if (multiPage) {
      assert.ok(isProTemplate(t.type))
      assert.equal(sitePages(site).length, t.pageCount, `${t.type} advertises the wrong number of pages`)
      for (const p of sitePages(site)) assert.ok(renderSite(site, { multiPage, page: p.slug }), `${t.type}/${p.slug} is missing`)
      assert.equal(renderSite(site, { multiPage, page: 'nope' }), null)
    }
  }
})

test('what a customer types can never run as code on their site', () => {
  const site: SiteContent = JSON.parse(JSON.stringify(demoSite('hair-beauty')))
  const poison = (v: unknown): unknown => (typeof v === 'string' ? nasty : Array.isArray(v) ? v.map(poison) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, poison(x)])) : v)
  const html = renderSite({ ...(poison(site) as SiteContent), templateType: 'hair-beauty', palette: 'steel-blue', bookingUrl: 'javascript:alert(1)' }, { subdomain: 'x-y-z' })!
  assert.doesNotMatch(html, /<script>alert|<img src=x|href="javascript:/i)
})

test('a site with only a name still draws, and bad saved data does not crash it', () => {
  for (const c of [{}, { services: null, teamMembers: 'x', menuCategories: [null], contact: null }]) {
    const html = renderSite({ businessName: 'Zed', templateType: 'trades', palette: 'gone', ...c } as unknown as SiteContent)
    assert.match(html!, /Zed/)
  }
})

test('text and buttons are readable in every palette, light and dark', () => {
  assert.equal(VALID_PALETTES.length, palettes.length)
  for (const p of palettes) for (const theme of ['light', 'dark'] as const) {
    const c = siteColours(p, theme)
    assert.ok(contrast(c.text, c.bg) >= 7, `${p.id} ${theme} text`)
    assert.ok(contrast('#ffffff', c.button) >= 4.5 || contrast('#000000', c.button) >= 4.5, `${p.id} ${theme} button`)
  }
})

test('the live preview fills gaps with example words but keeps what they typed', () => {
  const { content, borrowed } = withExample({ businessName: 'Zed', templateType: 'clinic', palette: 'steel-blue' } as SiteContent)
  assert.equal(content.businessName, 'Zed')
  assert.ok(borrowed)
})

test('every template has its picture', () => {
  for (const t of builderTemplates) {
    const file = `public${templateShot(t.type)}`
    assert.ok(existsSync(file) && statSync(file).size > 10_000, `run scripts/template-shots.mjs: ${file}`)
  }
})

test('web addresses reach the right place', () => {
  assert.deepEqual(readHost('craftmypage.com'), { kind: 'main' })
  assert.deepEqual(readHost('WWW.craftmypage.com:443'), { kind: 'www' })
  assert.deepEqual(readHost('bloom.craftmypage.com'), { kind: 'site', subdomain: 'bloom' })
  assert.deepEqual(readHost('uploads.craftmypage.com'), { kind: 'uploads' })
  assert.deepEqual(readHost('framify-abc.vercel.app'), { kind: 'main' })
  assert.deepEqual(readHost('notcraftmypage.com'), { kind: 'main' })
})

test('customer addresses are safe and tidy', () => {
  for (const bad of ['www', 'uploads', 'ab', '-abc', 'a.b.c', 'A B', '../x', null, 'x'.repeat(41)]) assert.ok(subdomainProblem(bad), String(bad))
  assert.equal(subdomainProblem('bloom-hair'), null)
  assert.equal(toSubdomain("Crêpes & Zoë's Café!"), 'crepes-zoes-cafe')
})

test('buyers are never sent back to localhost', () => {
  assert.equal(appUrl({ NODE_ENV: 'production' }), 'https://craftmypage.com')
  assert.equal(appUrl({ NODE_ENV: 'development' }), 'http://localhost:3000')
})

test('only a finished, paid plan checkout unlocks an account', () => {
  const ok = { mode: 'subscription', status: 'complete', payment_status: 'paid', metadata: { type: 'subscription', tier: 'pro', userId: 'u1' }, customer: 'cus_1', subscription: { id: 'sub_1' } }
  assert.deepEqual(paidSubscription(ok), { userId: 'u1', tier: 'pro', customerId: 'cus_1', subscriptionId: 'sub_1' })
  for (const change of [{ payment_status: 'unpaid' }, { status: 'open' }, { mode: 'payment' }, { metadata: { type: 'branding_removal', userId: 'u1' } }, { metadata: { type: 'subscription' } }]) assert.equal(paidSubscription({ ...ok, ...change }), null)
  assert.equal(readCustomerId('cus_1', () => 'wrong'), 'cus_1')
  assert.equal(readCustomerId('aa:bb:cc', () => 'cus_2'), 'cus_2')
})

test('who can publish', () => {
  assert.equal(publishState({ plan: 'free' }, false), 'subscription_required')
  assert.equal(publishState({ plan: 'pro', subscriptionStatus: 'past_due' }, false), 'subscription_inactive')
  assert.equal(publishState({ plan: 'starter', subscriptionStatus: 'active' }, false), 'ok')
  assert.equal(isOwner({ email: 'o@example.test', email_verified: false }, 'o@example.test'), false)
  assert.equal(isOwner({ email: 'o@example.test', email_verified: true }, 'x@example.test, o@example.test'), true)
})

test('a refund gives back every payment, including an upgrade', () => {
  const inv = (pi: string | null) => ({ payments: { data: [{ is_default: true, payment: { payment_intent: pi } }] } })
  assert.deepEqual(refundablePayments([inv('pi_upgrade'), inv(null), inv('pi_first'), {}]), ['pi_upgrade', 'pi_first'])
})

test('no page types its own price, or promises what the sites do not do', () => {
  const files = ['app/page.tsx', 'components/PricingSection.tsx', 'app/dashboard/page.tsx', 'app/generate/page.tsx', 'lib/template-data.ts', 'app/layout.tsx', 'app/opengraph-image.tsx', 'app/templates/page.tsx', 'app/templates/layout.tsx', 'app/templates/[type]/TemplateDetailClient.tsx']
  for (const f of files) {
    const s = readFileSync(f, 'utf8')
    assert.doesNotMatch(s, /£(9|19|79|89|169|179)\b/, `${f} types a price: use PLANS`)
    assert.doesNotMatch(s, /up to 7 pages|priority support|global CDN|engineered to rank|no questions asked/i, f)
  }
  assert.ok(PLANS.starter.yearly < PLANS.starter.monthly * 12)
  assert.ok(readdirSync('app/api').length)
})

test('photos: only our own file names can be fetched, and big phone photos are shrunk', () => {
  assert.ok(isImageKey('cmy3btvye0001/1798223000000-my-shop.jpg'))
  for (const bad of ['', 'x', '../secret', 'a/1-../b', 'a/b/1-x.jpg', '_check/1-x.txt', 'a/1-x y.jpg']) assert.ok(!isImageKey(bad), bad)
  assert.deepEqual(fitWithin(4032, 3024), { width: 2000, height: 1500 })
  assert.deepEqual(fitWithin(800, 600), { width: 800, height: 600 })
  assert.ok(MAX_UPLOAD_BYTES < 4.5 * 1024 * 1024)
})
