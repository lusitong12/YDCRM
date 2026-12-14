/** 将「适用部门」展示串拆成列表 */
export function splitDeptNames(raw?: string | string[] | null): string[] {
  if (Array.isArray(raw)) return raw.map((s) => String(s).trim()).filter(Boolean)
  if (!raw) return []
  return String(raw)
    .split(/[、,，]/)
    .map((s) => s.trim())
    .filter(Boolean)
}

/** 展示：至多两个部门，超出加「等N个」 */
export function formatDeptNamesDisplay(raw?: string | string[] | null): string {
  const names = splitDeptNames(raw)
  if (!names.length) return '—'
  if (names.length <= 2) return names.join('、')
  return `${names.slice(0, 2).join('、')} 等${names.length}个`
}

/** 筛选项命中：行部门与所选部门有交集即保留；拆行数据优先用 deptScope */
export function matchesDeptFilter(
  rowDepts: string | string[] | null | undefined,
  selected: string[],
  deptScope?: string
): boolean {
  if (!selected.length) return true
  if (deptScope) return selected.includes(deptScope)
  const list = splitDeptNames(rowDepts)
  if (!list.length) return false
  return selected.some((d) => list.includes(d))
}

/** 列表行展示：拆行时只展示本行负责部门 */
export function formatPlanRowDeptDisplay(row: {
  deptScope?: string
  deptNameList?: string[]
  deptNames?: string
}) {
  if (row.deptScope) return row.deptScope
  return formatDeptNamesDisplay(row.deptNameList || row.deptNames)
}
