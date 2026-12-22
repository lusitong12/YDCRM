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

  const tb = page.locator('.table-toolbar').first()
  console.log('[toolbar] 文本=', JSON.stringify((await tb.innerText()).replace(/\n+/g, ' | ')))
  const placeholders = await tb.locator('input').evaluateAll((els) =>
    els.map((e) => e.getAttribute('placeholder') || '(none)')
  )
  console.log('[toolbar] input placeholders=', JSON.stringify(placeholders))

  await page.screenshot({ path: 'scripts/out-phrase-toolbar.png', fullPage: false })

  // 展开状态下拉并截图
  const statusSel = tb.locator('.el-select').filter({ hasText: '状态' }).first()
  console.log('[状态下拉] count=', await statusSel.count())
  if (await statusSel.count()) {
    await statusSel.click()
    await page.waitForTimeout(500)
    const opts = await page.locator('.el-select-dropdown:visible .el-select-dropdown__item').allInnerTexts()
    console.log('[状态下拉] 选项=', JSON.stringify(opts))
    await page.keyboard.press('Escape')
  }

  // 编辑第 1 行，看引用提示
  await page.locator('tbody tr').first().getByText('编辑').click()
  await page.waitForTimeout(700)
  const alertText = await page.locator('.el-dialog:visible .el-alert').allInnerTexts().catch(() => [])
  console.log('[编辑弹窗] 引用提示=', JSON.stringify(alertText))
  await page.screenshot({ path: 'scripts/out-phrase-edit.png' })
  await browser.close()
}

main().catch((e) => {
  console.error('FAILED', e)
  process.exit(1)
})
