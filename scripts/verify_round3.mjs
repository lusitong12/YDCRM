import { chromium } from 'playwright'
const BASE = 'http://localhost:3007'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1700, height: 1100 } })
const errs = []
page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)) })

await page.goto(`${BASE}/auth/login`, { waitUntil: 'networkidle', timeout: 60000 })
await page.waitForTimeout(1000)
await page.locator('input').first().fill('admin')
await page.locator('input[type="password"]').first().fill('123456')
await page.getByRole('button', { name: /登录/ }).first().click()
await page.waitForTimeout(2500)
await page.goto(`${BASE}/intelligent-sop/sop`, { waitUntil: 'networkidle', timeout: 60000 })
await page.waitForTimeout(2500)

const btn = page.getByRole('button', { name: /新建私聊SOP/ })
console.log('新建按钮数:', await btn.count())
await btn.first().click()
await page.waitForTimeout(3000)
console.log('点击后 URL:', page.url())

const labels = await page.locator('.el-form-item__label').allInnerTexts().catch(() => [])
console.log('[label 列表]:', JSON.stringify(labels))
let t = await page.locator('body').innerText()
console.log('含"是否完期":', t.includes('是否完期'))

// 切换课程类型到 实战掘金
const courseItem = page.locator('.el-form-item').filter({ hasText: '课程类型' }).first()
const sel = courseItem.locator('.el-select').first()
await sel.click()
await page.waitForTimeout(800)
const opts = await page.locator('.el-select-dropdown:visible .el-select-dropdown__item').allInnerTexts().catch(() => [])
console.log('[课程类型选项]:', JSON.stringify(opts))
// 选非训练营
const target = opts.find((o) => o.includes('实战掘金')) || opts.find((o) => !o.includes('训练营'))
console.log('将选择:', target)
await page.locator('.el-select-dropdown:visible .el-select-dropdown__item').filter({ hasText: target }).first().click()
await page.waitForTimeout(1500)

const labels2 = await page.locator('.el-form-item__label').allInnerTexts().catch(() => [])
console.log('[切换后 label 列表]:', JSON.stringify(labels2))
t = await page.locator('body').innerText()
console.log('[切换后] 含"是否完期":', t.includes('是否完期'))
console.log('[切换后] 含"适用期型":', t.includes('适用期型'))

await page.screenshot({ path: '/tmp/round3_after_course.png', fullPage: false })
await browser.close()
if (errs.length) console.log('[console errors]:', errs.slice(0, 5))
