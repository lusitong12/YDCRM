/**
 * 预测白名单 · 商分分组 Excel 解析与匹配
 */
import * as XLSX from 'xlsx'
import type {
  SalesGroupType,
  WhitelistImportFailItem,
  WhitelistImportPreview,
  WhitelistImportRow,
  WhitelistSalesRow
} from '@/types/predict-level'

const HEADER_EMPLOYEE = '工号'
const HEADER_NAME = '姓名'
const HEADER_GROUP = '分组'

const GROUP_LABEL_MAP: Record<string, SalesGroupType> = {
  实验组: 'experiment',
  对照组: 'control'
}

function cellText(value: unknown): string {
  if (value === null || value === undefined) return ''
  return String(value).trim()
}

/**
 * 解析商分分组 Excel，得到数据行（不含表头）
 */
export function parseWhitelistGroupExcel(file: ArrayBuffer): WhitelistImportRow[] {
  const workbook = XLSX.read(file, { type: 'array' })
  const sheetName = workbook.SheetNames[0]
  if (!sheetName) throw new Error('文件中无工作表')
  const sheet = workbook.Sheets[sheetName]
  const matrix = XLSX.utils.sheet_to_json<(string | number)[]>(sheet, {
    header: 1,
    defval: ''
  }) as unknown[][]

  if (!matrix.length) throw new Error('文件为空')

  const header = (matrix[0] || []).map((c) => cellText(c))
  const idxEmp = header.indexOf(HEADER_EMPLOYEE)
  const idxName = header.indexOf(HEADER_NAME)
  const idxGroup = header.indexOf(HEADER_GROUP)
  if (idxEmp < 0 || idxName < 0 || idxGroup < 0) {
    throw new Error('表头须包含：工号、姓名、分组')
  }

  const rows: WhitelistImportRow[] = []
  for (let i = 1; i < matrix.length; i++) {
    const line = matrix[i] || []
    const employeeNo = cellText(line[idxEmp])
    const salesName = cellText(line[idxName])
    const groupLabel = cellText(line[idxGroup])
    if (!employeeNo && !salesName && !groupLabel) continue
    rows.push({
      rowNo: i + 1,
      employeeNo,
      salesName,
      groupLabel
    })
  }
  if (!rows.length) throw new Error('文件无有效数据行')
  return rows
}

/**
 * 与销售池按工号匹配；任一行失败则 ok=false，不产生可写入分组
 */
export function matchWhitelistImportRows(
  importRows: WhitelistImportRow[],
  salesPool: WhitelistSalesRow[]
): WhitelistImportPreview {
  const byNo = new Map(salesPool.map((s) => [s.employeeNo, s]))
  const fails: WhitelistImportFailItem[] = []
  const nameWarnings: WhitelistImportFailItem[] = []
  const seen = new Map<string, number>()
  const groupByEmployeeNo: Record<string, SalesGroupType> = {}

  for (const row of importRows) {
    if (!row.employeeNo) {
      fails.push({
        rowNo: row.rowNo,
        employeeNo: row.employeeNo,
        salesName: row.salesName,
        reason: '工号不能为空'
      })
      continue
    }
    if (seen.has(row.employeeNo)) {
      fails.push({
        rowNo: row.rowNo,
        employeeNo: row.employeeNo,
        salesName: row.salesName,
        reason: `工号与第 ${seen.get(row.employeeNo)} 行重复`
      })
      continue
    }
    seen.set(row.employeeNo, row.rowNo)

    const group = GROUP_LABEL_MAP[row.groupLabel]
    if (!group) {
      fails.push({
        rowNo: row.rowNo,
        employeeNo: row.employeeNo,
        salesName: row.salesName,
        reason: '分组仅允许「实验组」或「对照组」'
      })
      continue
    }

    const sales = byNo.get(row.employeeNo)
    if (!sales) {
      fails.push({
        rowNo: row.rowNo,
        employeeNo: row.employeeNo,
        salesName: row.salesName,
        reason: '工号在当期销售池中不存在'
      })
      continue
    }

    if (row.salesName && row.salesName !== sales.salesName) {
      nameWarnings.push({
        rowNo: row.rowNo,
        employeeNo: row.employeeNo,
        salesName: row.salesName,
        reason: `姓名与系统不一致（系统：${sales.salesName}），已按工号匹配`
      })
    }
    groupByEmployeeNo[row.employeeNo] = group
  }

  const ok = fails.length === 0
  return {
    ok,
    matchedCount: ok ? Object.keys(groupByEmployeeNo).length : 0,
    groupByEmployeeNo: ok ? groupByEmployeeNo : {},
    nameWarnings,
    fails
  }
}

/**
 * 整批覆盖：文件内写入实验组/对照组，其余销售改为不参与
 */
export function applyImportGroupsToSalesList(
  salesList: WhitelistSalesRow[],
  groupByEmployeeNo: Record<string, SalesGroupType>
): void {
  salesList.forEach((s) => {
    s.group = groupByEmployeeNo[s.employeeNo] ?? 'none'
  })
}

/** 下载导入模板 */
export function downloadWhitelistGroupTemplate(): void {
  const data = [
    [HEADER_EMPLOYEE, HEADER_NAME, HEADER_GROUP],
    ['10001', '张伟', '实验组'],
    ['10002', '李娜', '对照组']
  ]
  const sheet = XLSX.utils.aoa_to_sheet(data)
  const book = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(book, sheet, '分组数据')
  XLSX.writeFile(book, '预测白名单-分组导入模板.xlsx')
}
