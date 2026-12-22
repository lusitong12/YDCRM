import { chromium } from 'playwright'

const BASE = 'http://localhost:5199/YDCRM/?share=message'

async function main() {
  const browser = await chromium.launch({ channel: 'chrome' })
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  await page.goto(BASE, { waitUntil: 'networkidle' })
  await page.getByText('素材库', { exact: false }).first().click()
  await page.waitForTimeout(1200)
  await page.getByRole('tab', { name: '动态文案' }).click()
  await page.waitForTimeout(900)

  const rows = page.locator('tbody tr')
  const target = rows.filter({ hasText: '主策略名' }).first()
  console.log('[目标行] 主策略名 count=', await target.count())

  // 勾选被引用的「主策略名」行
  await target.locator('.el-checkbox').first().click()
  await page.waitForTimeout(300)

  // 点「批量禁用」
  await page.getByRole('button', { name: '批量禁用', exact: true }).click()
  await page.waitForTimeout(900)
  const confirmBtn = page.locator('.el-message-box__btns button').filter({ hasText: '确定' })
  if (await confirmBtn.count()) {
    await confirmBtn.first().click()
    await page.waitForTimeout(800)
  }
  const msgs = await page.locator('.el-message').allInnerTexts().catch(() => [])
  console.log('[批量禁用后提示] ', JSON.stringify(msgs))
  await page.screenshot({ path: 'scripts/out-guard-batch-disable.png' })

  await browser.close()
}

main().catch((e) => {
  console.error('FAILED', e)
  process.exit(1)
})
