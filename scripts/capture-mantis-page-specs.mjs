/**
 * 实机抓取螳螂营销云各菜单页的筛选/表头/按钮（凭证仅通过环境变量传入，勿写入仓库）
 * Usage:
 *   MANTIS_USER=xxx MANTIS_PASS=xxx node scripts/capture-mantis-page-specs.mjs
 */
import { chromium } from 'playwright'
import { existsSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const BASE = process.env.MANTIS_BASE || 'https://zsjm.n5.bjmantis.cn'
const USER = process.env.MANTIS_USER
const PASS = process.env.MANTIS_PASS

const __dir = dirname(fileURLToPath(import.meta.url))
const STATE = join(__dir, '.mantis-auth/storageState.json')
const useStorage = existsSync(STATE)

if (!useStorage && (!USER || !PASS)) {
  console.error('请先 pnpm mantis:login 保存会话，或设置 MANTIS_USER / MANTIS_PASS')
  process.exit(1)
}

const OUT_JSON = join(__dir, '../src/views/mantis-crm/schema/page-specs.generated.json')

function uniq(arr) {
  return [...new Set(arr.filter(Boolean))]
}

async function extractPage(page) {
  await page.waitForTimeout(1200)
  return page.evaluate(() => {
    const th = [...document.querySelectorAll('th')].map((x) => x.innerText.trim()).filter(Boolean)
    const labels = [...document.querySelectorAll('.ant-form-item-label label')].map((x) =>
      x.innerText.trim().replace(/[:：]\s*$/, '')
    ).filter(Boolean)
    const btns = [...document.querySelectorAll('button.ant-btn, .ant-btn')].map((x) =>
      x.innerText.trim()
    ).filter((t) => t && t.length < 24)
    const tabs = [...document.querySelectorAll('.ant-tabs-tab')].map((x) => x.innerText.trim()).filter(Boolean)
    const activeTab = document.querySelector('.ant-tabs-tab-active')?.innerText?.trim() || ''
    const title =
      document.querySelector('.ant-card-head-title, .page-title, h1, h2')?.innerText?.trim() || ''
    return { th: [...new Set(th)], labels: [...new Set(labels)], btns: [...new Set(btns)], tabs, activeTab, title }
  })
}

async function login(page) {
  await page.goto(`${BASE}/mantis`, { waitUntil: 'domcontentloaded', timeout: 60000 })
  if (page.url().includes('/mantis')) {
    await page.waitForTimeout(2000)
    return
  }
  await page.waitForTimeout(5000)
  const pwdTab = page.locator('text=账号密码登录').first()
  if (await pwdTab.isVisible().catch(() => false)) await pwdTab.click()
  await page.waitForTimeout(800)
  const userInput = page.locator('input[placeholder*="用户名"]').first()
  await userInput.waitFor({ state: 'visible', timeout: 20000 })
  await userInput.fill(USER)
  await page.locator('input[type="password"]').fill(PASS)
  await page.locator('.ant-checkbox-input').first().check({ force: true }).catch(() => {})
  await page.locator('button:has-text("登")').first().click()
  await page.waitForURL(/\/mantis/, { timeout: 120000 }).catch(() => {})
  await page.waitForTimeout(3000)
}

const ONLINE_SALES_SUB = [
  '流量池', '客户', '我的客户', '客户群', '我的客户群', '客户回收站', '客户设置',
  '我的订单', '订单管理', '跟进记录', '我的跟进记录'
]

async function collectMenuLeaves(page) {
  return page.evaluate(() => {
    const titles = [...document.querySelectorAll('.ant-menu-submenu-title')]
      .map((el) => el.innerText?.trim())
      .filter((t) => t && t.length < 30)
    const items = [...document.querySelectorAll('.ant-menu-item')]
      .map((el) => el.innerText?.trim())
      .filter((t) => t && t.length < 30)
    return [...titles, ...items]
  })
}

async function captureCurrent(page) {
  return extractPage(page)
}

async function clickMenuByLabel(page, label) {
  const title = page
    .locator('.ant-menu-submenu-title')
    .filter({ hasText: new RegExp(`^${label}$`) })
    .first()
  if (await title.isVisible().catch(() => false)) {
    await title.click({ force: true })
    await page.waitForTimeout(800)
    return true
  }
  const item = page.locator('.ant-menu-item').filter({ hasText: new RegExp(`^${label}$`) }).last()
  if (await item.isVisible().catch(() => false)) {
    await item.click({ force: true })
    await page.waitForTimeout(800)
    return true
  }
  return false
}

async function main() {
  const browser = await chromium.launch({ headless: true })
  const context = await browser.newContext({
    viewport: { width: 1600, height: 900 },
    storageState: useStorage ? STATE : undefined
  })
  const page = await context.newPage()

  await login(page)

  const menuLabels = uniq(await collectMenuLeaves(page))
  const specs = {}
  const failures = []

  const visit = async (label) => {
    const ok = await clickMenuByLabel(page, label)
    if (!ok) {
      failures.push({ label, reason: 'menu not found' })
      return
    }
    try {
      const data = await captureCurrent(page)
      specs[label] = { label, ...data, capturedAt: new Date().toISOString() }
      process.stdout.write(`OK ${label} cols=${data.th.length} filters=${data.labels.length}\n`)
    } catch (e) {
      failures.push({ label, reason: String(e) })
    }
  }

  for (const label of menuLabels) {
    await visit(label)
    if (label === '网销客户管理') {
      for (const sub of ONLINE_SALES_SUB) {
        await visit(sub)
      }
    }
  }

  mkdirSync(dirname(OUT_JSON), { recursive: true })
  writeFileSync(OUT_JSON, JSON.stringify({ menuLabels, specs, failures }, null, 2), 'utf8')
  console.log(`Wrote ${OUT_JSON}, pages=${Object.keys(specs).length}, failures=${failures.length}`)

  await browser.close()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
