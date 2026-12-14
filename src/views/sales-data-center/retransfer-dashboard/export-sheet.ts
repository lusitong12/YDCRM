import * as XLSX from 'xlsx'

/**
 * 把当前表格导出成 xlsx。表头用中文列名。
 */
export function exportSheet(fileName: string, rows: Record<string, string | number>[]) {
  const sheet = XLSX.utils.json_to_sheet(rows)
  const book = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(book, sheet, '再转看板')
  XLSX.writeFile(book, fileName)
}
