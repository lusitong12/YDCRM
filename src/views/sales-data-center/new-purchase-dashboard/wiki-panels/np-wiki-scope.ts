import { listScopedOrgNamesMock } from '@/mock/new-purchase-dimension-stats'
import type { NpDialRow, NpWatchLessonRow } from '@/types/new-purchase-wiki-modules'
import type { PageStatFilter, SalesDimension } from '@/types/new-purchase-dimension-stats'
import {
  dateInClosedRange,
  resolveQuickDateRange,
  type NpQuickTimePreset
} from './np-time-quick'

/** 模块列表日期窗口 = 顶部周期 ∩ 快捷时间 */
export function moduleListDateBounds(
  filter: PageStatFilter,
  quick: NpQuickTimePreset
): { start: string; end: string } | null {
  if (!filter.startDate || !filter.endDate) return null
  const quickRange = resolveQuickDateRange(quick, filter.startDate, filter.endDate)
  if (!quickRange) {
    return { start: filter.startDate, end: filter.endDate }
  }
  const start = quickRange.start < filter.startDate ? filter.startDate : quickRange.start
  const end = quickRange.end > filter.endDate ? filter.endDate : quickRange.end
  return { start, end }
}

function scopedNames(filter: PageStatFilter, dimension: SalesDimension) {
  return listScopedOrgNamesMock({ ...filter, dimension, page: 1, pageSize: 1 })
}

function dialRowInOrgScope(
  row: NpDialRow,
  filter: PageStatFilter,
  dimension: SalesDimension
): boolean {
  const deptNames = new Set(scopedNames(filter, 'dept').dept)
  const staffNames = new Set(scopedNames(filter, 'staff').staff)
  if (filter.staffId) {
    return staffNames.has(row.staff)
  }
  if (dimension === 'staff') {
    return staffNames.size === 0 ? deptNames.has(row.dept) : staffNames.has(row.staff)
  }
  return deptNames.size === 0 ? true : deptNames.has(row.dept)
}

export function filterDialRows(
  rows: NpDialRow[],
  filter: PageStatFilter,
  dimension: SalesDimension,
  quick: NpQuickTimePreset
): NpDialRow[] {
  const bounds = moduleListDateBounds(filter, quick)
  return rows.filter((row) => {
    if (bounds && !dateInClosedRange(row.dialDate, bounds.start, bounds.end)) return false
    return dialRowInOrgScope(row, filter, dimension)
  })
}

export function filterWatchRows(
  rows: NpWatchLessonRow[],
  filter: PageStatFilter,
  quick: NpQuickTimePreset
): NpWatchLessonRow[] {
  const bounds = moduleListDateBounds(filter, quick)
  if (!bounds) return rows
  return rows.filter((row) => dateInClosedRange(row.courseDate, bounds.start, bounds.end))
}