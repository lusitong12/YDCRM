#!/usr/bin/env node
/**
 * 新购销售看板 · 从 Mock CRM 截取产品原型（业绩/跟踪为核心）
 */
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const PROJECT_ROOT = join(__dirname, '..')
const BASE_URL = process.env.PROTOTYPE_BASE_URL || 'http://127.0.0.1:3006'
const STATS_PATH = '/sales-data-center/new-purchase-dashboard?prototype=stats'

const OUT_DIR = join(
  PROJECT_ROOT,
  'docs/01-产品需求文件/产品原型/2026-10-26-新购销售看板-系统截图原型'
)

function dimTab(page, label) {
  return page.locator('.dimension-stats .dim-tabs').first().locator('.el-radio-button').filter({ hasText: label })
}

/** @type {{ slug: string, title: string, path: string, module: string, before?: (page: import('playwright').Page) => Promise<void> }[]} */
const PAGES = [
  {
    slug: '01-np-by-month-staff',
    title: '业绩指标 · 按月份统计 · 员工',
    path: STATS_PATH,
    module: '新购销售看板'
  },
  {
    slug: '02-np-by-month-dept',
    title: '业绩指标 · 按月份统计 · 部门',
    path: STATS_PATH,
    module: '新购销售看板',
    async before(page) {
      await page.locator('.filter-row--dimension .dim-tabs').getByText('部门').click()
      await page.waitForTimeout(500)
    }
  },
  {
    slug: '03-np-by-term',
    title: '业绩指标 · 按期次统计',
    path: STATS_PATH,
    module: '新购销售看板',
    async before(page) {
      await page.locator('.stat-scope-select').click()
      await page.getByRole('option', { name: '按期次统计' }).click()
      await page.waitForTimeout(600)
    }
  },
  {
    slug: '04-np-by-month-channel',
    title: '业绩指标 · 区分渠道',
    path: STATS_PATH,
    module: '新购销售看板',
    async before(page) {
      await page.getByText('区分渠道', { exact: true }).click()
      await page.getByRole('button', { name: '查询' }).click()
      await page.waitForTimeout(600)
    }
  },
  {
    slug: '05-np-metric-tooltip',
    title: '指标定义 · 表头气泡',
    path: STATS_PATH,
    module: '新购销售看板',
    async before(page) {
      const header = page.locator('.stat-table').first().locator('.tip-icon').first()
      await header.hover()
      await page.waitForTimeout(600)
    }
  },
  {
    slug: '06-np-full-dashboard',
    title: '完整看板（含进线与转化模块）',
    path: '/sales-data-center/new-purchase-dashboard',
    module: '新购销售看板'
  }
]

async function login(page) {
  await page.goto(`${BASE_URL}/auth/login`, { waitUntil: 'networkidle' })
  await page.fill('input[type="text"], input[placeholder*="用户"], input[placeholder*="账号"]', 'admin')
  await page.fill('input[type="password"]', '123456')
  await page.getByRole('button', { name: /登录|登 录/ }).click()
  await page.waitForURL((url) => !url.pathname.includes('/auth/login'), { timeout: 30000 })
  await page.waitForTimeout(800)
}

function buildIndexHtml(items) {
  const nav = items
    .map(
      (i) =>
        `<li><a href="screenshots/${i.slug}.png" target="_blank">${i.title}</a> · <a href="pages/${i.slug}.html">预览</a></li>`
    )
    .join('')

  return `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="UTF-8"/><title>新购销售看板 · 系统截图原型</title>
<style>
body{font-family:"PingFang SC","Microsoft YaHei",sans-serif;margin:24px;background:#f5f7fa;color:#303133}
h1{font-size:20px} ul{line-height:2.2}
.note{background:#ecf5ff;border:1px solid #b3d8ff;padding:12px 16px;border-radius:6px;font-size:13px;margin:16px 0}
</style></head><body>
<h1>新购销售看板 · 系统截图原型（2026-10-26）</h1>
<p class="note">截取自 Mock CRM 真实页面，与线上一致。核心为「筛选 + 业绩指标 + 跟踪指标」；Axure 11 可插入 <code>screenshots/</code> 下 PNG 整页铺底。</p>
<ul>${nav}</ul>
</body></html>`
}

function buildPageHtml(title, imageRel) {
  return `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="UTF-8"/><title>${title}</title>
<style>html,body{margin:0;background:#111;height:100%} img{display:block;width:100%;height:auto}</style>
</head><body><img src="${imageRel}" alt="${title}"/></body></html>`
}

async function main() {
  const shotDir = join(OUT_DIR, 'screenshots')
  const pageDir = join(OUT_DIR, 'pages')
  await mkdir(shotDir, { recursive: true })
  await mkdir(pageDir, { recursive: true })

  const browser = await chromium.launch({
    headless: true,
    channel: process.env.PW_CHANNEL || 'chrome'
  })
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await context.newPage()

  await login(page)

  for (const item of PAGES) {
    await page.goto(`${BASE_URL}${item.path}`, { waitUntil: 'networkidle' })
    await page.waitForSelector('.dimension-stats', { timeout: 20000 })
    await page.waitForTimeout(1000)
    if (item.before) await item.before(page)
    const pngPath = join(shotDir, `${item.slug}.png`)
    await page.screenshot({ path: pngPath, fullPage: true })
    await writeFile(
      join(pageDir, `${item.slug}.html`),
      buildPageHtml(item.title, `../screenshots/${item.slug}.png`),
      'utf8'
    )
    console.log('captured', item.slug)
  }

  await writeFile(join(OUT_DIR, 'index.html'), buildIndexHtml(PAGES), 'utf8')
  await browser.close()
  console.log('output', OUT_DIR)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
