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
