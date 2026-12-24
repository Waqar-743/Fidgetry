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
    await page.waitForTimeout(1200)
    const box = await page.locator('h1').boundingBox()
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(width + 1)
    expect(box.y).toBeGreaterThanOrEqual(0)
    // Every control stays on screen, whatever its size.
    for (const control of await page.locator('button:visible, a:visible, input:visible').all()) {
      const area = await control.boundingBox()
      expect(area.x, await control.innerText()).toBeGreaterThanOrEqual(-1)
      expect(area.x + area.width).toBeLessThanOrEqual(width + 1)
      expect(area.y + area.height).toBeLessThanOrEqual(Math.max(height, 540) + 1)
    }
    await page.mouse.move(width * 0.7, height * 0.5, { steps: 6 })
    await page.screenshot({ path: (process.env.HERO_QA_DIR || 'test-results/hero') + '/' + width + '.png' })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    expect(errors).toEqual([])
  })
}

test('the scene answers a touch and can be paused', async ({ page }) => {
  await page.goto('./')
  await page.waitForFunction(() => window.__heroScene?.getState().ready)
  const first = await page.evaluate(() => window.__heroScene.getState().frame)
  await page.waitForFunction(start => window.__heroScene.getState().frame > start + 5, first)
  await page.locator('[data-act]').first().click()
  await page.waitForFunction(() => window.__heroScene.getState().taps > 0)
  await page.getByLabel('Pause motion').click()
  await page.waitForFunction(() => window.__heroScene.getState().paused)
  await page.getByLabel('Play motion').click()
  await page.waitForFunction(() => !window.__heroScene.getState().paused)
})

test('reduced motion starts paused and still responds', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  await page.waitForFunction(() => window.__heroScene?.getState().ready)
  expect(await page.evaluate(() => window.__heroScene.getState().paused)).toBe(true)
  const before = await page.evaluate(() => window.__heroScene.getState().frame)
  await page.locator('[data-act]').first().click()
  await page.waitForFunction(start => window.__heroScene.getState().frame > start, before)
})
