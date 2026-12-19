import { test, expect } from '@playwright/test'
for (const [width, height] of [
  [1440, 900],
  [768, 1024],
  [390, 844],
  [844, 390],
])
  test('viewport ' + width, async ({ page }) => {
    let errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url())
    })
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto((process.env.HERO_QA_URL || './') + '?preview=1')
    await page.waitForFunction(() => window.__heroScene?.getState().ready)
    await expect(page.locator('h1')).toBeVisible()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width)
    await page.screenshot({
      path:
        (process.env.HERO_QA_DIR || 'test-results/hero') + '/' + width + '.png',
    })
    await page.getByLabel('Pause').click()
    expect(
      await page.evaluate(() => window.__heroScene.getState().paused),
    ).toBe(true)
    await page.getByLabel('Play').click()
    expect(
      await page.evaluate(() => window.__heroScene.getState().paused),
    ).toBe(false)
    expect(errors).toEqual([])
  })
test('reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(process.env.HERO_QA_URL || './')
  await page.waitForFunction(() => window.__heroScene?.getState().ready)
  expect(await page.evaluate(() => window.__heroScene.getState().paused)).toBe(
    true,
  )
})
