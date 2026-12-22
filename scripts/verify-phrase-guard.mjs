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

  // 统计表格行与文案标题列
  const rows = page.locator('tbody tr')
  const rowCount = await rows.count()
  console.log('[列表] 动态文案行数=', rowCount)
  for (let i = 0; i < rowCount; i++) {
    const title = (await rows.nth(i).locator('td').nth(0).innerText()).trim()
    console.log(`  row${i} 标题= ${title}`)
  }

  // 找到「主策略名」这一行（被 m-camp-text-1 引用）
  const target = rows.filter({ hasText: '主策略名' }).first()
  console.log('\n[目标行] count=', await target.count())

  // 1) 编辑 → 期望出现引用提示 ElAlert
  await target.getByText('编辑').click()
  await page.waitForTimeout(800)
  const alertText = await page.locator('.el-dialog:visible .el-alert').allInnerTexts().catch(() => [])
  console.log('[编辑弹窗] 引用提示=', JSON.stringify(alertText))
  await page.screenshot({ path: 'scripts/out-guard-edit.png' })
  // 关闭弹窗
  await page.locator('.el-dialog:visible .el-dialog__headerbtn').first().click()
  await page.waitForTimeout(500)

  // 2) 试图禁用该行 → 期望被阻断并提示
  const msgBefore = await page.locator('.el-message').count()
  await target.getByText('禁用').click().catch(() => {})
  await page.waitForTimeout(800)
  // 若弹二次确认
  const confirmBtn = page.locator('.el-message-box__btns button').filter({ hasText: '确定' })
  if (await confirmBtn.count()) {
    await confirmBtn.first().click()
    await page.waitForTimeout(700)
  }
  const msgs = await page.locator('.el-message').allInnerTexts().catch(() => [])
  console.log('[禁用后提示] ', JSON.stringify(msgs))
  await page.screenshot({ path: 'scripts/out-guard-disable.png' })

  // 3) 试图删除该行
  await page.waitForTimeout(400)
  await target.getByText('删除').click().catch(() => {})
  await page.waitForTimeout(700)
  const confirmBtn2 = page.locator('.el-message-box__btns button').filter({ hasText: '确定' })
  if (await confirmBtn2.count()) {
    await confirmBtn2.first().click()
    await page.waitForTimeout(800)
  }
  const msgs2 = await page.locator('.el-message').allInnerTexts().catch(() => [])
  console.log('[删除后提示] ', JSON.stringify(msgs2))

  await browser.close()
}

main().catch((e) => {
  console.error('FAILED', e)
  process.exit(1)
})
