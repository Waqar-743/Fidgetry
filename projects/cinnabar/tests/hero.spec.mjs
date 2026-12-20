import { test, expect } from '@playwright/test'
import process from 'node:process'

for (const [width, height] of [[1440, 900], [768, 1024], [390, 844], [844, 390]]) {
  test('scene ' + width, async ({ page }) => {
    const errors = []
    page.on('pageerror', error => errors.push(String(error)))
    page.on('response', response => { if (response.status() >= 400) errors.push(response.url()) })
    await page.setViewportSize({ width, height })
    await page.goto('./?preview=1')
    await page.waitForFunction(() => window.__heroScene?.getState().ready)
    const title = page.locator('h1')
    await expect(title).toBeVisible()
    await page.waitForTimeout(1800)
    const box = await title.boundingBox()
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(width + 1)
    expect(box.y).toBeGreaterThanOrEqual(0)
    await page.mouse.move(width * 0.7, height * 0.6)
    await page.mouse.move(width * 0.75, height * 0.65, { steps: 6 })
    await page.screenshot({ path: (process.env.HERO_QA_DIR || 'test-results/hero') + '/' + width + '.png' })
    await page.getByLabel('Pause motion').click()
    await page.waitForFunction(() => window.__heroScene.getState().paused)
    await page.getByLabel('Play motion').click()
    await page.waitForFunction(() => !window.__heroScene.getState().paused)
    const toggle = page.locator('.controls .toggle').first()
    const pressed = await toggle.getAttribute('aria-pressed')
    await toggle.click()
    await expect(toggle).not.toHaveAttribute('aria-pressed', pressed)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    expect(errors).toEqual([])
  })
}

test('motion advances', async ({ page }) => {
  await page.goto('./')
  await page.waitForFunction(() => window.__heroScene?.getState().ready)
  const first = await page.evaluate(() => window.__heroScene.getState().frame)
  await page.waitForFunction(start => window.__heroScene.getState().frame > start + 5, first)
})

test('reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  await page.waitForFunction(() => window.__heroScene?.getState().ready)
  expect(await page.evaluate(() => window.__heroScene.getState().paused)).toBe(true)
})
