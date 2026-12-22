import { chromium } from 'playwright'
const BASE = 'http://localhost:5199/?share=message'
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
const errs = []
page.on('console', (m) => { if (m.type()==='error') errs.push(m.text()) })
await page.goto(BASE, { waitUntil: 'networkidle' })
await page.waitForTimeout(2500)
console.log('URL=', page.url())
console.log('TITLE=', await page.title())
const body = (await page.locator('body').innerText().catch(()=>'')).slice(0, 800)
console.log('BODY=', JSON.stringify(body))
console.log('ERRORS=', JSON.stringify(errs.slice(0,5)))
await page.screenshot({ path: '/tmp/dbg.png', fullPage: false })
await browser.close()
