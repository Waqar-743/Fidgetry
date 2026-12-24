import { expect, test } from '@playwright/test'

test.use({ reducedMotion: 'reduce' })

test('search handles partial slugs, unordered terms, accents and category aliases', async ({ page }) => {
  await page.goto('./templates.html')
  const search = page.locator('#search')
  for (const q of ['pine-ti', 'WOODBLOCK   coast', 'tide pine', 'Pine Tide']) {
    await search.fill(q)
    await expect(page.locator('.project-card')).toHaveCount(1)
    await expect(page.locator('#pine-tide')).toBeVisible()
  }
  await search.fill('heroes')
  await expect(page.locator('.project-card')).toHaveCount(42)
  await search.fill('mahr')
  await expect(page.locator('#mehr')).toBeVisible()
  await search.fill('p\u00edne')
  await expect(page.locator('#pine-tide')).toBeVisible()
})

test('gallery remains navigable when its data script fails', async ({ page }) => {
  await page.route('**/projects.js', route => route.abort())
  await page.goto('./templates.html')
  const directory = page.locator('.catalog-fallback')
  await expect(directory.locator('li a')).toHaveCount(50)
  await directory.getByText('Pine Tide', { exact: true }).click()
  await expect(page.locator('.hero')).toHaveAttribute('data-ready', 'true')
})

for (const asset of ['assets/*.js', 'art/view.webp']) {
  test('failed ' + asset + ' keeps the poster available for retry', async ({ page }) => {
    const pattern = '**/projects/pine-tide/' + asset
    await page.route(pattern, route => route.abort())
    const requests = []
    page.on('request', request => {
      if (request.url().endsWith('/projects/pine-tide/')) requests.push(request.method())
    })
    await page.goto('./templates.html?q=pine-tide')
    const card = page.locator('#pine-tide')
    await card.locator('.lp-play').click()
    await expect(card.locator('.lp-retry')).toBeVisible({ timeout: 10000 })
    await expect(card.locator('iframe')).toHaveCount(0)
    await expect(card.locator('img')).toBeVisible()
    await page.unroute(pattern)
    await card.locator('.lp-retry').click()
    await expect(card.locator('.live-preview')).toHaveAttribute('data-preview-state', 'playing')
    expect(requests).toEqual(['GET', 'GET'])
  })
}

test('demo actions open local content and Escape closes the panel before the viewer', async ({ page }) => {
  await page.goto('./templates.html?q=pine-tide')
  await page.locator('#pine-tide [aria-haspopup=dialog]').click()
  const viewer = page.getByRole('dialog')
  const scene = viewer.locator('iframe').contentFrame()
  await scene.locator('.cta').first().click()
  const panel = scene.getByRole('dialog')
  await expect(panel).toContainText('cannot reserve')
  await panel.getByRole('button', { name: 'Tea', exact: true }).click()
  await expect(panel).toContainText('matcha')
  await page.keyboard.press('Escape')
  await expect(panel).toBeHidden()
  await expect(viewer).toBeVisible()
  await expect(scene.locator('.actions .cta')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(viewer).toBeHidden()
})
