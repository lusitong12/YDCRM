import * as XLSX from 'xlsx'

/**
 * 执行报表列表导出为 xlsx（表头用中文列名）。
 */
export function exportSopReportSheet(
  fileName: string,
  rows: Record<string, string | number>[],
  sheetName = '执行报表'
) {
  const sheet = XLSX.utils.json_to_sheet(rows)
  const book = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(book, sheet, sheetName.slice(0, 31))
  XLSX.writeFile(book, fileName)
}

export function sopExportStamp() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}${m}${day}`
}
