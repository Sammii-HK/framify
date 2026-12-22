// Run with: node --test lib/template-sales.test.mts
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { downloadPrice, templates } from './template-data.ts'
import { templateKitFiles } from './template-kits.generated.ts'

test('only finished kits are sold as downloads, and each one has its files', () => {
  const sold = templates.filter((t) => downloadPrice(t))
  assert.deepEqual(sold.map((t) => t.type).sort(), ['app-launch', 'cleaning', 'therapist'])
  for (const t of sold) {
    const files = templateKitFiles[t.kit!]
    for (const need of ['index.html', 'README.md', 'LICENSE.md', 'styles.css', 'main.js', 'privacy.html', '404.html']) {
      const f = files.find((x) => x.path === need)
      assert.ok(f && f.content.length > 500, `${t.kit} is missing ${need}`)
      assert.equal(f.content, readFileSync(`template-kits/${t.kit}/${need}`, 'utf8'))
    }
  }
})

test('the checkout refuses a template with no kit, and no page promises an email that is not sent', () => {
  assert.equal(downloadPrice({ price: 15 }), null)
  assert.match(readFileSync('app/api/checkout/route.ts', 'utf8'), /downloadPrice\(galleryTemplate\)/)
  assert.doesNotMatch(readFileSync('app/templates/[type]/TemplateDetailClient.tsx', 'utf8'), /Download the HTML/)
  assert.doesNotMatch(readFileSync('app/download/page.tsx', 'utf8'), /emailed you a link/)
})
