import { test, expect } from '@playwright/test'

test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })

test('phone gallery and lightweight 3D preview stay within transfer budgets', async ({ page, baseURL }) => {
  page.setDefaultTimeout(15000)
  const network = await page.context().newCDPSession(page)
  const local = new Set()
  const largePosters = []
  const projects = []
  let bytes = 0
  await network.send('Network.enable')
  network.on('Network.requestWillBeSent', ({ request, requestId }) => {
    if (!request.url.startsWith(baseURL)) return
    local.add(requestId)
    if (request.url.startsWith(baseURL + 'assets/previews/') && !/-(480|768)\.webp$/.test(request.url)) largePosters.push(request.url)
    if (request.url.startsWith(baseURL + 'projects/')) projects.push(request.url)
  })
  network.on('Network.loadingFinished', ({ requestId, encodedDataLength }) => {
    if (local.delete(requestId)) bytes += encodedDataLength
  })
  network.on('Network.loadingFailed', ({ requestId }) => local.delete(requestId))

  await page.goto('./templates.html')
  const cards = page.locator('#project-grid article.project-card')
  await expect(cards.first()).toBeVisible()
  await cards.first().locator('img').first().evaluate(image => image.decode())
  await page.waitForLoadState('networkidle')
  await expect.poll(() => local.size).toBe(0)
  console.log('Initial gallery bytes', bytes)
  expect(bytes).toBeLessThan(1_000_000)
  for (let i = 0; i < 12; i++) {
    const card = cards.nth(i)
    await card.scrollIntoViewIfNeeded()
    await card.locator('img').first().evaluate(image => image.decode())
  }
  expect(projects).toEqual([])
  await expect.poll(() => local.size).toBe(0)
  // Count filtering too, so late requests for removed cards cannot escape the budget.
  bytes = 0
  await page.locator('#search').fill('kharpocho')
  const fort = page.locator('[data-project-slug="kharpocho"]')
  const mobile = fort.getByRole('button', { name: /mobile preview/i })
  await expect(mobile).toBeVisible()
  await expect.poll(() => local.size).toBe(0)
  expect(projects).toEqual([])
  await mobile.tap()
  const frame = fort.locator('iframe')
  const state = () => frame.evaluate(el => el.contentWindow.kharpocho?.state)
  await expect.poll(async () => (await state())?.ready, { timeout: 60000 }).toBe(true)
  expect((await state()).quality).toBe('low')
  await page.setViewportSize({ width: 844, height: 390 })
  await expect(frame).toBeVisible()
  await expect.poll(async () => (await state())?.quality).toBe('low')
  await expect.poll(() => local.size).toBe(0)
  expect(largePosters).toEqual([])
  expect(projects.length).toBeGreaterThan(0)
  console.log('Search and lightweight preview bytes', bytes)
  expect(bytes).toBeLessThan(3_000_000)
})
