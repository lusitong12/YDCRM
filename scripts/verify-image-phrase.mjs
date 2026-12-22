import { chromium } from 'playwright'

const BASE = 'http://localhost:5199/YDCRM/?share=message'

async function main() {
  const browser = await chromium.launch({ channel: 'chrome' })
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const log = []
  page.on('pageerror', (e) => log.push('PAGEERROR: ' + e.message))
  await page.goto(BASE, { waitUntil: 'networkidle' })

  // 进入素材库
  await page.getByText('素材库', { exact: false }).first().click()
  await page.waitForTimeout(1200)

  // --- 图片 tab ---
  await page.getByRole('tab', { name: '图片' }).click()
  await page.waitForTimeout(600)
  await page.getByRole('button', { name: '新增', exact: true }).click()
  await page.waitForTimeout(600)

  const dlg = page.locator('.el-dialog:visible').last()
  const labels = await dlg.locator('.el-form-item__label').allInnerTexts()
  const hasMaterialLabel = labels.some((t) => t.includes('图片素材'))
  const hasRefLabel = labels.some((t) => t.includes('参考图'))
  const hasOldLabel = labels.some((t) => t.trim() === '图片')
  const uploadTexts = await dlg.locator('button').allInnerTexts()
  const hasUploadMaterial = uploadTexts.some((t) => t.includes('上传图片素材'))
  const hasUploadRef = uploadTexts.some((t) => t.includes('上传参考图'))
  const aiBtn = uploadTexts.filter((t) => t.includes('一键生成并填入'))
  console.log('[图片弹窗] labels=', JSON.stringify(labels))
  console.log('[图片弹窗] 图片素材字段=', hasMaterialLabel, '参考图字段=', hasRefLabel, '旧“图片”字段=', hasOldLabel)
  console.log('[图片弹窗] 上传图片素材按钮=', hasUploadMaterial, '上传参考图按钮=', hasUploadRef)
  console.log('[图片弹窗] 一键生成并填入 按钮数=', aiBtn.length)

  await dlg.locator('.el-dialog__headerbtn').click()
  await page.waitForTimeout(500)

  // --- 动态文案 tab ---
  await page.getByRole('tab', { name: '动态文案' }).click()
  await page.waitForTimeout(800)
  const toolbarText = await page.locator('.table-toolbar').first().innerText()
  const addBtnText = await page.locator('.table-toolbar button').last().innerText()
  const statusSelect = await page.locator('.table-toolbar').getByPlaceholder('状态').count()
  console.log('[动态文案] 新增按钮文案=', JSON.stringify(addBtnText.trim()))
  console.log('[动态文案] 状态筛选下拉存在=', statusSelect > 0)

  await page.screenshot({ path: 'scripts/out-phrase-toolbar.png' })

  console.log('--- pageerrors ---')
  console.log(log.length ? log.join('\n') : '(none)')
  await browser.close()
}

main().catch((e) => {
  console.error('FAILED', e)
  process.exit(1)
})
