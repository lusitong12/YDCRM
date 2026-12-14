/**
 *  headed 浏览器手动登录后保存会话，供 capture 脚本使用（凭证不入库）
 * Usage: pnpm mantis:login
 */
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const BASE = process.env.MANTIS_BASE || 'https://zsjm.n5.bjmantis.cn'
const __dir = dirname(fileURLToPath(import.meta.url))
const AUTH_DIR = join(__dir, '.mantis-auth')
const STATE = join(AUTH_DIR, 'storageState.json')

async function main() {
  mkdirSync(AUTH_DIR, { recursive: true })
  const browser = await chromium.launch({ headless: false })
  const context = await browser.newContext({ viewport: { width: 1600, height: 900 } })
  const page = await context.newPage()
  await page.goto(BASE, { waitUntil: 'domcontentloaded' })
  console.log('请在打开的浏览器中完成账号密码登录与滑块验证，进入 /mantis 后回到终端按 Enter…')
  await new Promise((resolve) => {
    process.stdin.once('data', resolve)
  })
  await context.storageState({ path: STATE })
  console.log(`已保存会话：${STATE}`)
  await browser.close()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
