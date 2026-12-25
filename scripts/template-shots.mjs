// Pictures of each example site for the gallery. Run against a local or live server after changing lib/site-html.ts:
//   node scripts/template-shots.mjs http://localhost:3000
// Needs Playwright, which is not a dependency of the site: set PLAYWRIGHT to its path if it is installed elsewhere.
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || '@playwright/test')
const base = process.argv[2] || 'http://localhost:3000'
const src = readFileSync(new URL('../lib/template-data.ts', import.meta.url), 'utf8')
const list = src.slice(src.indexOf('export const templates'), src.indexOf('export const templateDetails'))
const types = list.split('\n').filter((l) => l.includes("{ type: '") && !l.includes('kit: ')).map((l) => l.match(/type: '([^']+)'/)[1])

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 786 } })
for (const type of types) {
  const res = await page.goto(`${base}/demo-site/${type}`)
  if (!res.ok()) throw new Error(`${type}: ${res.status()}`)
  // Leave out the "example site" line at the very top.
  await page.addStyleTag({ content: '.ex{display:none}' })
  await page.screenshot({ path: `public/template-shots/${type}.jpg`, type: 'jpeg', quality: 78, clip: { x: 0, y: 0, width: 1200, height: 750 } })
}
await browser.close()
console.log(`${types.length} pictures saved`)
