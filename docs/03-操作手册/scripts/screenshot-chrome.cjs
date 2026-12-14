#!/usr/bin/env node
/**
 * 使用本机 Google Chrome（playwright channel）按 screenshot-plan.json 截图
 */
const fs = require('fs')
const path = require('path')
const { chromium } = require('playwright')

const configPath = process.argv[process.argv.indexOf('--config') + 1]
if (!configPath || !fs.existsSync(configPath)) {
  console.error('用法: node screenshot-chrome.cjs --config docs/screenshot-plan.json')
  process.exit(1)
}

const config = JSON.parse(fs.readFileSync(configPath, 'utf8'))
const {
  baseUrl = 'http://localhost:3006',
  outputDir = 'docs/images/screenshots',
  loginUrl = '/auth/login',
  loginCredentials = {},
  pages = [],
  viewport = { width: 1440, height: 900 }
} = config

async function main() {
  fs.mkdirSync(outputDir, { recursive: true })
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage']
  })
  const ctx = await browser.newContext({
    viewport,
    locale: 'zh-CN',
    extraHTTPHeaders: { 'Accept-Language': 'zh-CN,zh;q=0.9' }
  })
  const page = await ctx.newPage()
  let isLoggedIn = false

  for (const pc of pages) {
    const { name, url, description, waitFor, skipLogin = false, fullPage = false } = pc
    console.log(`\n处理: ${description} → ${url}`)
    try {
      if (!skipLogin && !isLoggedIn && loginCredentials.username) {
        console.log('  → 登录中...')
        await page.goto(`${baseUrl}${loginUrl}`, { waitUntil: 'domcontentloaded' })
        await page.waitForTimeout(1500)
        await page.fill('input:not([type="password"])', loginCredentials.username)
        await page.fill('input[type="password"]', loginCredentials.password)
        await page.click('.login-btn')
        await page.waitForSelector('.login-page', { state: 'detached', timeout: 20000 }).catch(() => {})
        await page.waitForTimeout(2000)
        isLoggedIn = true
        console.log('  → 登录成功:', page.url())
      }

      await page.goto(`${baseUrl}${url}`, { waitUntil: 'domcontentloaded' })
      await page.waitForTimeout(1800)
      if (waitFor) {
        await page.waitForSelector(waitFor, { timeout: 12000 }).catch(() => {})
      }
      await page.waitForTimeout(800)

      const outPath = path.join(outputDir, `${name}.png`)
      await page.screenshot({ path: outPath, fullPage })
      console.log(`  ✅ ${outPath}`)
    } catch (e) {
      console.error(`  ❌ ${name}:`, e.message)
    }
  }

  await browser.close()
  console.log('\n全部完成')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
