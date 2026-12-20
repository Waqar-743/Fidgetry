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
  await expect(page.locator('.project-card')).toHaveCount(25)
  await search.fill('mahr')
  await expect(page.locator('#mehr')).toBeVisible()
  await search.fill('p\u00edne')
  await expect(page.locator('#pine-tide')).toBeVisible()
})

test('gallery remains navigable when its data script fails', async ({ page }) => {
  await page.route('**/projects.js', route => route.abort())
  await page.goto('./templates.html')
  const directory = page.locator('.catalog-fallback')
  await expect(directory.locator('li a')).toHaveCount(32)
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
