import { chromium } from 'playwright'

const BASE = 'http://localhost:5199/?share=message'
const OUT = 'scripts'

async function main() {
  const browser = await chromium.launch({ channel: 'chrome' })
  const page = await browser.newPage({ viewport: { width: 1500, height: 1000 } })
  await page.goto(BASE, { waitUntil: 'networkidle' })
  await page.getByText('素材库', { exact: false }).first().click()
  await page.waitForTimeout(1200)

  // ========== A. 素材列表「适用部门」列 ==========
  const headers = await page.locator('thead th').allInnerTexts()
  const deptColIdx = headers.findIndex((h) => h.trim() === '适用部门')
  const rows = page.locator('tbody tr')
  const rowCount = await rows.count()
  console.log('[A] 行数=', rowCount, '| 适用部门列 idx=', deptColIdx)
  const deptCells = []
  for (let i = 0; i < rowCount; i++) {
    const cell = (await rows.nth(i).locator('td').nth(deptColIdx).innerText()).trim()
    deptCells.push(cell)
  }
  console.log('[A] 适用部门单元格=', JSON.stringify(deptCells))
  await page.screenshot({ path: `${OUT}/out-dept-list.png` })

  // ========== B. 切「图片」tab → 点「新增」 ==========
  await page.locator('.el-tabs__item').filter({ hasText: '图片' }).first().click()
  await page.waitForTimeout(800)
  await page.getByRole('button', { name: '新增', exact: true }).first().click()
  await page.waitForTimeout(900)
  const dialogTitles = await page
    .locator('.el-dialog:visible .el-dialog__title')
    .allInnerTexts()
    .catch(() => [])
  console.log('\n[B] 弹窗标题=', JSON.stringify(dialogTitles))

  // ========== C. 上传提示文案 ==========
  const hints = await page
    .locator('.el-dialog:visible .upload-format-hint')
    .allInnerTexts()
    .catch(() => [])
  console.log('[C] 上传提示=', JSON.stringify(hints))
  const dlgText = await page.locator('.el-dialog:visible').innerText().catch(() => '')
  console.log('[C] 含「尚未上传图片素材」=', dlgText.includes('尚未上传图片素材'))
  console.log('[C] 含「支持上传 1 张」=', dlgText.includes('支持上传 1 张'))
  console.log('[C] 含「支持上传 5 张」=', dlgText.includes('支持上传 5 张'))
  await page.screenshot({ path: `${OUT}/out-dept-image-dialog.png` })

  // ========== D. 打开适用部门树，检查「本部」节点 + 级联 ==========
  const deptItem = page
    .locator('.el-dialog:visible .el-form-item')
    .filter({ hasText: '适用部门' })
    .first()
  console.log('\n[D] 适用部门字段 count=', await deptItem.count())
  await deptItem.locator('.picker-trigger').first().click()
  await page.waitForTimeout(1000)
  // 全部展开，才能看到注入的「本部」子节点
  await page
    .locator('.dept-tree-picker-popper .panel-toolbar .el-button')
    .filter({ hasText: '全部展开' })
    .first()
    .click()
    .catch(() => {})
  await page.waitForTimeout(700)

  const treeLabels = await page
    .locator('.dept-tree-picker-popper .tree-node .node-label')
    .allInnerTexts()
    .catch(() => [])
  console.log('[D] 树节点=', JSON.stringify(treeLabels))
  console.log(
    '[D] 本部节点=',
    JSON.stringify(treeLabels.filter((t) => t.includes('本部')))
  )

  // 勾选「业务一部」根节点 → 期望其子节点（含「业务一部本部」）一并勾选
  const rootNode = page
    .locator('.dept-tree-picker-popper .el-tree-node')
    .filter({ hasText: '业务一部' })
    .first()
  const rootCb = rootNode.locator('> .el-tree-node__content .el-checkbox').first()
  await rootCb.click()
  await page.waitForTimeout(600)

  // 收集所有被勾选节点
  const checkedLabels = await page
    .locator('.dept-tree-picker-popper .el-tree-node.is-checked > .el-tree-node__content .node-label')
    .allInnerTexts()
    .catch(() => [])
  console.log('[D] 勾选「业务一部」后被选节点=', JSON.stringify(checkedLabels))
  console.log('[D] 含「业务一部本部」=', checkedLabels.includes('业务一部本部'))
  await page.screenshot({ path: `${OUT}/out-dept-tree.png` })

  await browser.close()
}

main().catch((e) => {
  console.error('FAILED', e)
  process.exit(1)
})
