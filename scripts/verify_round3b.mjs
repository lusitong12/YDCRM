import { chromium } from 'playwright'
const BASE = 'http://localhost:3007'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1700, height: 1100 } })
await page.goto(`${BASE}/auth/login`, { waitUntil: 'networkidle', timeout: 60000 })
await page.waitForTimeout(1000)
await page.locator('input').first().fill('admin')
await page.locator('input[type="password"]').first().fill('123456')
await page.getByRole('button', { name: /登录/ }).first().click()
await page.waitForTimeout(2500)
await page.goto(`${BASE}/intelligent-sop/sop`, { waitUntil: 'networkidle', timeout: 60000 })
await page.waitForTimeout(2500)
await page.getByRole('button', { name: /新建私聊SOP/ }).first().click()
await page.waitForTimeout(3000)

// 气泡 help icon
const icons = await page.locator('.plan-start-label__help').count()
console.log('help icon 数:', icons)
for (let i = 0; i < Math.min(icons, 6); i++) {
  await page.locator('.plan-start-label__help').nth(i).hover()
  await page.waitForTimeout(700)
  const tips = await page.locator('.el-popper:visible .tooltip-pre').allInnerTexts().catch(() => [])
  console.log(`--- icon ${i} ---`)
  console.log(JSON.stringify(tips, null, 1))
}

// 触发条件下拉切换每个选项
const sel = page.locator('.plan-start__select').first()
if (await sel.count()) {
  await sel.click()
  await page.waitForTimeout(800)
  const opts = await page.locator('.el-select-dropdown:visible .el-select-dropdown__item').allInnerTexts().catch(() => [])
  console.log('[触发条件选项]:', JSON.stringify(opts))
  await page.keyboard.press('Escape')
}
await browser.close()
