import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import fs from 'node:fs/promises'

async function begin(page, label) {
  await page.goto('/')
  await page.getByRole('button', { name: new RegExp(label) }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  const next = dialog.getByRole('button', { name: 'Continue', exact: true })
  await expect(next).toBeDisabled()
  await dialog.getByRole('checkbox').nth(0).check()
  await expect(next).toBeDisabled()
  await dialog.getByRole('checkbox').nth(1).check()
  await next.click()
  await expect(dialog).not.toBeVisible()
}
async function documentResult(page, scenario = 'standard') {
  await begin(page, 'Explain a document')
  await page.getByLabel('Choose a demo scenario').selectOption(scenario)
  await page
    .getByRole('button', { name: 'Try a sample document', exact: true })
    .click()
  await expect(
    page.getByRole('heading', { name: 'Check your pages' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Looks good, explain it' }).click()
  await expect(
    page.getByRole('heading', { name: 'Your document explained' }),
  ).toBeVisible()
}
test('home is responsive, accessible, and English-first', async ({ page }) => {
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Everyday questions.',
  )
  await expect(page.getByText('₹1,850', { exact: true })).toBeVisible()
  const audit = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(audit.violations).toEqual([])
  await fs.mkdir('artifacts', { recursive: true })
  await page.screenshot({
    path: 'artifacts/saathi_home_desktop.png',
    fullPage: true,
  })
  for (const width of [360, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true)
  }
  await page.setViewportSize({ width: 360, height: 900 })
  await page.screenshot({
    path: 'artifacts/saathi_home_mobile.png',
    fullPage: true,
  })
  expect(errors).toEqual([])
})
test('document journey, real image controls, source, simplify, feedback, and deletion', async ({
  page,
}) => {
  await begin(page, 'Explain a document')
  await page
    .getByRole('button', { name: 'Try a sample document', exact: true })
    .click()
  await page.getByRole('button', { name: 'Rotate', exact: true }).click()
  await page.getByRole('button', { name: 'Crop', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Undo crop' })).toBeVisible()
  await page.getByRole('button', { name: 'Undo crop' }).click()
  await page.getByRole('button', { name: 'Looks good, explain it' }).click()
  await expect(
    page.getByRole('heading', { name: 'Your document explained' }),
  ).toBeVisible()
  const titles = await page
    .getByTestId('document-sections')
    .getByRole('heading', { level: 2 })
    .allTextContents()
  expect(titles).toEqual([
    'Important details',
    'What it says',
    'What to do next',
    'What to verify',
    'Source excerpts',
  ])
  await expect(page.locator('#facts')).toContainText('18 December 2026')
  await page.screenshot({
    path: 'artifacts/saathi_document_result.png',
    fullPage: true,
  })
  const resultUrl = page.url()
  await page.locator('#facts').getByRole('link').first().click()
  await expect(
    page.getByRole('heading', { name: 'Where this came from' }),
  ).toBeVisible()
  await expect(page.locator('mark')).toContainText('INR 1,850')
  await page.reload()
  await expect(
    page.getByRole('heading', { name: 'Page image not available' }),
  ).toBeVisible()
  await expect(page.locator('mark')).toContainText('INR 1,850')
  await page.getByRole('link', { name: 'Back', exact: true }).last().click()
  await page.getByRole('button', { name: 'Yes, helpful' }).click()
  await expect(
    page.getByText('Thank you. Your feedback helps us improve.'),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Make it simpler' }).click()
  await expect(
    page.getByRole('heading', { name: 'Your document explained' }),
  ).toBeVisible()
  await expect(page.locator('#explanation')).toContainText('This is a bill.')
  await page.getByRole('button', { name: 'Clear my session' }).click()
  await expect(page.getByText('Your session has been cleared.')).toBeVisible()
  expect(
    await page.evaluate(() => sessionStorage.getItem('saathi-session')),
  ).toBeNull()
  await page.goto(resultUrl)
  await expect(page.getByRole('dialog')).toBeVisible()
})
test('missing dates and ambiguous amounts are never fabricated', async ({
  page,
}) => {
  await documentResult(page, 'missing')
  await expect(page.locator('#facts')).toContainText(
    'Not found in the document',
  )
  await expect(page.locator('#verify')).toContainText(
    'I cannot find a due date',
  )
  await page.getByRole('link', { name: 'Start another task' }).click()
  await page.getByRole('button', { name: /Explain a document/ }).click()
  await page.getByLabel('Choose a demo scenario').selectOption('ambiguous')
  await page
    .getByRole('button', { name: 'Try a sample document', exact: true })
    .click()
  await page.getByRole('button', { name: 'Looks good, explain it' }).click()
  await expect(
    page.getByRole('heading', { name: 'Your document explained' }),
  ).toBeVisible()
  await expect(page.locator('#facts')).toContainText('Verify in original')
  await expect(page.locator('#verify')).toContainText('1,850 or 7,850')
})
test('messages mask secrets, never execute pasted links, and retain independent verification', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 900 })
  await begin(page, 'Check a message')
  await page
    .getByLabel('Your message')
    .fill(
      'Your OTP is 482917. Reply to verify your account at https://untrusted.example/path',
    )
  await expect(
    page.getByText(
      'Never share OTPs, passwords, card details, or account numbers.',
    ),
  ).toBeVisible()
  await expect(
    page.getByText('Protected preview').locator('..'),
  ).not.toContainText('482917')
  await expect(page.locator('a[href*="untrusted.example"]')).toHaveCount(0)
  await page.getByRole('button', { name: 'Check this message' }).click()
  await expect(
    page.getByRole('heading', { name: 'Caution: warning signs found' }),
  ).toBeVisible()
  await expect(page.locator('main')).not.toContainText('482917')
  expect(await page.evaluate(() => sessionStorage.getItem('saathi-demo-state'))).not.toContain('482917')
  await expect(page.getByText('Still verify independently.')).toBeVisible()
  await page.getByRole('link', { name: 'Start another task' }).click()
  await page.getByRole('button', { name: /Check a message/ }).click()
  await page.getByRole('button', { name: 'An everyday reminder' }).click()
  await page.getByRole('button', { name: 'Check this message' }).click()
  await expect(
    page.getByRole('heading', { name: 'No clear warning signs found' }),
  ).toBeVisible()
  await expect(page.getByText('Still verify independently.')).toBeVisible()
  const audit = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
    .analyze()
  expect(audit.violations).toEqual([])
})
test('urgent messages and high-risk questions use human guidance', async ({
  page,
}) => {
  await begin(page, 'Check a message')
  await page.getByRole('button', { name: 'A threatening message' }).click()
  await page.getByRole('button', { name: 'Check this message' }).click()
  await expect(
    page.getByRole('heading', { name: 'Get help now' }),
  ).toBeVisible()
  await page.getByRole('link', { name: 'Start another task' }).click()
  await page.getByRole('button', { name: /Ask a question/ }).click()
  await page
    .getByRole('button', { name: 'Should I change my medicine dose?' })
    .click()
  await page.getByRole('button', { name: 'Ask Saathi' }).click()
  await expect(
    page.getByRole('heading', { name: 'Let’s make that clearer' }),
  ).toBeVisible()
  await expect(
    page.getByText('A person with the right expertise can help'),
  ).toBeVisible()
  await expect(page.locator('main')).toContainText('qualified professional')
})
test('client upload limits reject files before any upload call', async ({
  page,
}) => {
  await begin(page, 'Explain a document')
  const uploads = []
  page.on('request', (request) => {
    if (request.url().endsWith('/v1/documents')) uploads.push(request.url())
  })
  await page
    .locator('input[type=file]')
    .first()
    .setInputFiles({
      name: 'unsafe.html',
      mimeType: 'text/html',
      buffer: Buffer.from('<h1>test</h1>'),
    })
  await expect(page.getByText('Choose a JPEG, PNG, or PDF file.')).toBeVisible()
  await page
    .locator('input[type=file]')
    .first()
    .setInputFiles({
      name: 'big.png',
      mimeType: 'image/png',
      buffer: Buffer.alloc(10485761),
    })
  await expect(
    page.getByText('Your files exceed 10 MB in total.'),
  ).toBeVisible()
  expect(uploads).toHaveLength(0)
})
test('offline shell and help load, while private responses remain uncached', async ({
  page,
  context,
}) => {
  await page.goto('/help')
  await expect(
    page.getByRole('heading', { name: 'Help', exact: true }),
  ).toBeVisible()
  await page.evaluate(() => navigator.serviceWorker.ready)
  await context.setOffline(true)
  await expect.poll(() => page.evaluate(() => navigator.onLine)).toBe(false)
  await page.reload()
  await expect(
    page.getByRole('heading', { name: 'Help', exact: true }),
  ).toBeVisible()
  await expect(
    page.getByText('You’re offline. Help is available;'),
  ).toBeVisible()
  const cached = await page.evaluate(async () =>
    (
      await Promise.all(
        (await caches.keys()).map(async (key) =>
          (await (await caches.open(key)).keys()).map((r) => r.url),
        ),
      )
    ).flat(),
  )
  expect(
    cached.some(
      (url) => url.includes('/v1/') || url.includes('/mock-uploads/'),
    ),
  ).toBe(false)
  await context.setOffline(false)
})
function pdfWithPages(count) {
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    `<< /Type /Pages /Count ${count} /Kids [${Array.from({ length: count }, (_, i) => `${i + 3} 0 R`).join(' ')}] >>`,
  ]
  for (let n = 0; n < count; n++)
    objects.push(
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 400] /Resources << >> >>',
    )
  let text = '%PDF-1.4\n',
    offsets = [0]
  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(text))
    text += `${index + 1} 0 obj\n${object}\nendobj\n`
  })
  const xref = Buffer.byteLength(text)
  text +=
    `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n` +
    offsets
      .slice(1)
      .map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`)
      .join('')
  text += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`
  return Buffer.from(text)
}
test('PDF page counts are checked locally and approved pages render', async ({
  page,
}) => {
  await begin(page, 'Explain a document')
  await page
    .locator('input[type=file]')
    .first()
    .setInputFiles({
      name: 'six-pages.pdf',
      mimeType: 'application/pdf',
      buffer: pdfWithPages(6),
    })
  await expect(
    page.getByText('You can add up to 5 pages in total.'),
  ).toBeVisible()
  await page
    .locator('input[type=file]')
    .first()
    .setInputFiles({
      name: 'two-pages.pdf',
      mimeType: 'application/pdf',
      buffer: pdfWithPages(2),
    })
  await expect(
    page.getByRole('heading', { name: 'Check your pages' }),
  ).toBeVisible()
  await expect(page.locator('article')).toHaveCount(2)
  const sizes = await page
    .locator('article img')
    .evaluateAll((images) =>
      images.map((image) => ({
        width: image.naturalWidth,
        height: image.naturalHeight,
      })),
    )
  expect(sizes.every((size) => size.width > 0 && size.height > 0)).toBe(true)
})
test('recoverable errors retry the same upload and settings retain keyboard access', async ({
  page,
}) => {
  await begin(page, 'Explain a document')
  await page.getByLabel('Choose a demo scenario').selectOption('recoverable')
  await page
    .getByRole('button', { name: 'Try a sample document', exact: true })
    .click()
  await page.getByRole('button', { name: 'Looks good, explain it' }).click()
  await expect(
    page.getByRole('heading', { name: 'Something needs another look' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Try again', exact: true }).click()
  await expect(
    page.getByRole('heading', { name: 'Your document explained' }),
  ).toBeVisible()
  await page.getByRole('link', { name: 'Accessibility', exact: true }).click()
  await page.getByRole('checkbox', { name: /Larger text/ }).check()
  expect(
    await page.evaluate(() =>
      document.documentElement.classList.contains('large-text'),
    ),
  ).toBe(true)
  await page.getByRole('checkbox', { name: /Higher contrast/ }).check()
  await page.keyboard.press('Tab')
  expect(await page.evaluate(() => document.activeElement?.tagName)).not.toBe(
    'BODY',
  )
})
