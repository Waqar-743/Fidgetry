import { test,expect } from '@playwright/test'
import process from 'node:process'
for(const [width,height] of [[1440,900],[768,1024],[390,844],[844,390]]){
 test('scene '+width,async({page})=>{
 const errors=[]
 page.on('pageerror',e=>errors.push(String(e)))
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 await page.setViewportSize({width,height})
 await page.goto('./?preview=1')
 await page.waitForFunction(()=>window.__heroScene?.getState().ready)
 await expect(page.locator('h1')).toBeVisible()
 await page.screenshot({path:(process.env.HERO_QA_DIR||'test-results/hero')+'/'+width+'.png'})
 await page.getByLabel('Pause').click()
 await page.waitForFunction(()=>window.__heroScene.getState().paused)
 await page.getByLabel('Play').click()
 await page.waitForFunction(()=>!window.__heroScene.getState().paused)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width)
 expect(errors).toEqual([])
 })
}
test('reduced motion',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto('./')
 await page.waitForFunction(()=>window.__heroScene?.getState().ready)
 expect(await page.evaluate(()=>window.__heroScene.getState().paused)).toBe(true)
})
