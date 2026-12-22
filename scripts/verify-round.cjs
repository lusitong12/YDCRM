/* 本轮 9 项改动 · 关键页 Playwright 校验 */
const { chromium } = require('playwright')

const BASE = 'http://localhost:3007'
const OUT = '/tmp/sop-verify'

async function shot(page, name) {
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true })
  console.log(`[shot] ${name}`)
}

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } })
  const errors = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(`PAGEERROR ${e.message}`))

  // 登录（项目路由有守卫）
  await page.goto(`${BASE}/auth/login`, { waitUntil: 'networkidle', timeout: 60000 })
  await page.waitForTimeout(1200)
  await page.locator('input').first().fill('admin')
  await page.locator('input[type="password"]').first().fill('123456')
  await page.getByRole('button', { name: /登录/ }).first().click()
  await page.waitForTimeout(2500)
  console.log('LOGIN URL', page.url())

  // 1) 原型总览：泳道图
  await page.goto(`${BASE}/intelligent-sop/overview`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(1200)
  await shot(page, '01-overview')
  const swimlane = await page.evaluate(() => {
    const wrap = document.querySelector('.swimlane-preview')
    const img = document.querySelector('.swimlane-preview img')
    const hint = document.querySelector('.swimlane-hint')
    return {
      wrapW: wrap?.clientWidth || 0,
      wrapH: wrap?.clientHeight || 0,
      imgW: img?.clientWidth || 0,
      imgH: img?.clientHeight || 0,
      naturalW: img?.naturalWidth || 0,
      naturalH: img?.naturalHeight || 0,
      cursor: wrap ? getComputedStyle(wrap).cursor : '',
      hintText: hint?.textContent?.trim() || ''
    }
  })
  console.log('SWIMLANE', JSON.stringify(swimlane))

  // 2) 素材库 · 动态文案 tab
  await page.goto(`${BASE}/intelligent-sop/materials`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(1500)
  console.log('MATERIAL URL', page.url())
  const tab = page.locator('.el-tabs__item:has-text("动态文案")').first()
  console.log('TAB_COUNT', await page.locator('.el-tabs__item:has-text("动态文案")').count())
  if (await tab.count()) {
    await tab.click()
    await page.waitForTimeout(1500)
  }
  await shot(page, '02-phrase-tab')
  const phraseHeaders = await page.evaluate(() => {
    const heads = [...document.querySelectorAll('.el-table__header th .cell')].map((el) =>
      el.textContent.trim()
    )
    const firstRow = [...document.querySelectorAll('.el-table__body tr')].slice(0, 2).map((tr) =>
      [...tr.querySelectorAll('td .cell')].map((el) => el.textContent.trim())
    )
    return { heads, firstRow }
  })
  console.log('PHRASE', JSON.stringify(phraseHeaders))

  // 3) 新建 SOP 模板：客户条件筛选区
  await page.goto(`${BASE}/intelligent-sop/sop`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(1000)
  await shot(page, '03-sop-list')

  const createBtn = page.locator('button:has-text("新建")').first()
  if (await createBtn.count()) {
    await createBtn.click()
    await page.waitForTimeout(2500)
    await shot(page, '04-sop-create')
    const audience = await page.evaluate(() => {
      const text = document.body.innerText
      return {
        hasFullTermTab: text.includes('全部在期客户'),
        hasConditionTab: text.includes('按条件选择'),
        hasClientRange: text.includes('客户范围'),
        hasAudienceDivider: text.includes('客户条件筛选'),
        hasSegmented: !!document.querySelector('.mode-seg')
      }
    })
    console.log('AUDIENCE', JSON.stringify(audience))

    // 展开触发条件气泡
    const helpIcons = page.locator('.plan-start-label__help')
    if (await helpIcons.count()) {
      await helpIcons.first().hover()
      await page.waitForTimeout(900)
      const bubble = await page.evaluate(() => {
        const el = document.querySelector('.plan-start-help-popper')
        return el ? el.innerText.replace(/\s+/g, ' ').trim().slice(0, 600) : ''
      })
      console.log('TRIGGER_BUBBLE', bubble)
      await shot(page, '05-trigger-bubble')
    }
  }

  console.log('CONSOLE_ERRORS', JSON.stringify(errors.slice(0, 12)))
  await browser.close()
})().catch((e) => {
  console.error('FAILED', e)
  process.exit(1)
})
