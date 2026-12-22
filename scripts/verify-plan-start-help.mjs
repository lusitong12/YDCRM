import { chromium } from 'playwright'

const BASE = 'http://localhost:3007'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1700, height: 1100 } })
page.on('console', (m) => {
  if (m.type() === 'error') console.log('[console.error]', m.text().slice(0, 160))
})

async function login() {
  await page.goto(`${BASE}/auth/login`, { waitUntil: 'networkidle', timeout: 60000 })
  await page.waitForTimeout(1000)
  await page.locator('input').first().fill('admin')
  await page.locator('input[type="password"]').first().fill('123456')
  await page.getByRole('button', { name: /登录/ }).first().click()
  await page.waitForTimeout(2500)
}

await login()
await page.goto(`${BASE}/intelligent-sop/sop`, { waitUntil: 'networkidle', timeout: 60000 })
await page.waitForTimeout(2000)
console.log('URL:', page.url())
let body = await page.locator('body').innerText()
console.log('含"模板名称":', body.includes('模板名称'), '| 含"操作":', body.includes('操作'))

// 找编辑按钮
const editBtns = page.getByRole('button', { name: /编辑/ })
console.log('编辑按钮数:', await editBtns.count())
if (await editBtns.count()) {
  await editBtns.first().click()
  await page.waitForTimeout(2500)
  console.log('编辑后 URL:', page.url())
  const t = await page.locator('body').innerText()
  console.log('含"开始执行时间":', t.includes('开始执行时间'))
  console.log('含"是否完期":', t.includes('是否完期'))

  // 找「开始执行时间」label 的帮助图标
  const helpIcons = await page.locator('.plan-start-label__help').count()
  console.log('[?] help icon 数:', helpIcons)
  if (helpIcons) {
    await page.locator('.plan-start-label__help').first().hover()
    await page.waitForTimeout(900)
    const tips = await page.locator('.el-popper:visible .tooltip-pre').allInnerTexts().catch(() => [])
    console.log('[?] 提示内容:', JSON.stringify(tips))
  }

  // 期次提示行
  const hint = await page.locator('.plan-start-hint').allInnerTexts().catch(() => [])
  console.log('[期次范围提示]:', JSON.stringify(hint))

  // 触发方式下拉选项
  const sel = page.locator('.plan-start__select').first()
  await sel.click()
  await page.waitForTimeout(800)
  const opts = await page.locator('.el-select-dropdown:visible .el-select-dropdown__item').allInnerTexts().catch(() => [])
  console.log('[触发方式选项]:', JSON.stringify(opts))
  await page.keyboard.press('Escape')
}

await browser.close()