import { test, expect } from '@playwright/test'
import axe from 'axe-core'

for (const [width, height] of [[320, 640], [768, 1024], [1440, 900]]) {
  test.describe('Layout at ' + width, () => {
    test.use({ viewport: { width, height }, hasTouch: width < 1000, reducedMotion: 'reduce' })
    test('homepage and gallery accessibility', async ({ page }) => {
      const errors = []
      for (const path of ['./', './templates.html']) {
        await page.goto(path)
        await page.addScriptTag({ content: axe.source })
        await page.evaluate(() => document.fonts.ready)
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
        const findings = await page.evaluate(async () => {
          const { violations } = await window.axe.run(document, {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
          })
          return violations.map(v => [v.id, v.nodes.length, v.nodes.slice(0, 5).map(n => n.target), v.nodes[0].failureSummary])
        })
        if (findings.length) errors.push({ path, findings })
      }
      expect(errors).toEqual([])
    })
  })
}
