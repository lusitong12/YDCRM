import { chromium } from 'playwright'

const BASE = 'http://localhost:5199/?share=message'

async function main() {
  const browser = await chromium.launch({ channel: 'chrome' })
  const page = await browser.newPage({ viewport: { width: 1500, height: 1000 } })
  await page.goto(BASE, { waitUntil: 'networkidle' })
  await page.getByText('素材库', { exact: false }).first().click()
  await page.waitForTimeout(1200)
  await page.locator('.el-tabs__item').filter({ hasText: '动态文案' }).first().click()
  await page.waitForTimeout(900)

  const rows = page.locator('tbody tr')
  const rowCount = await rows.count()
  console.log('[列表] 动态文案行数=', rowCount)
  const titles = []
  for (let i = 0; i < rowCount; i++) {
    titles.push((await rows.nth(i).locator('td').nth(1).innerText()).trim())
  }
  console.log('[列表] 标题=', JSON.stringify(titles))

  // ===== 1. 编辑被引用文案 → 期望出现引用告警 + 保存二次确认 =====
  const refTitle = '主策略名'
  const targetRow = rows.filter({ hasText: refTitle }).first()
  console.log('\n[1-编辑] 目标行 count=', await targetRow.count())
  await targetRow.getByRole('button', { name: '编辑', exact: true }).click()
  await page.waitForTimeout(1000)
  const alertText = await page
    .locator('.el-dialog:visible .ref-alert')
    .innerText()
    .catch(() => '')
  console.log('[1-编辑] 引用告警=', JSON.stringify(alertText))

  // 点保存 → 期望弹出确认框
  await page
    .locator('.el-dialog:visible .el-dialog__footer button')
    .filter({ hasText: '保存' })
    .first()
    .click()
  await page.waitForTimeout(800)
  const confirmBox = await page
    .locator('.el-message-box')
    .innerText()
    .catch(() => '')
  console.log('[1-编辑] 保存确认框=', JSON.stringify(confirmBox))
  const confirmBtn = page
    .locator('.el-message-box__btns button')
    .filter({ hasText: '确认保存' })
  console.log('[1-编辑] 存在「确认保存」按钮=', (await confirmBtn.count()) > 0)
  // 取消掉
  await page
    .locator('.el-message-box__btns button')
    .filter({ hasText: '取消' })
    .first()
    .click()
    .catch(() => {})
  await page.waitForTimeout(400)
  await page
    .locator('.el-dialog:visible .el-dialog__footer button')
    .filter({ hasText: '取消' })
    .first()
    .click()
    .catch(() => {})
  await page.waitForTimeout(500)

  // ===== 2. 删除被引用文案 → 期望阻断 =====
  await targetRow.getByRole('button', { name: '删除', exact: true }).click()
  await page.waitForTimeout(800)
  const delMsgs = await page.locator('.el-message').allInnerTexts().catch(() => [])
  console.log('\n[2-删除] 提示=', JSON.stringify(delMsgs.filter((m) => m.includes('无法删除'))))

  // ===== 3. 禁用被引用文案 → 期望提示「包含已被 文本话术素材引用的动态文案，无法禁用」 =====
  await targetRow.locator('.el-checkbox').first().click()
  await page.waitForTimeout(300)
  await page.getByRole('button', { name: '批量禁用', exact: true }).click()
  await page.waitForTimeout(900)
  const disMsgs = await page.locator('.el-message').allInnerTexts().catch(() => [])
  console.log(
    '\n[3-禁用] 提示=',
    JSON.stringify(disMsgs.filter((m) => m.includes('无法禁用')))
  )
  await page.screenshot({ path: 'scripts/out-phrase-guard.png' })

  await browser.close()
}

main().catch((e) => {
  console.error('FAILED', e)
  process.exit(1)
})
