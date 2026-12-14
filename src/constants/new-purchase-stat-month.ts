/** 新购销售看板 · 统计月份与周期范围（对齐目标管理系统-周期管理 Mock） */

/** 数仓渠道数据自该月起统计 */
export const NEW_PURCHASE_STAT_MONTH_MIN = '2026-04'

/** 月份选择器：不可选 2026-04 之前 */
export function isStatMonthBeforeMin(ym: string): boolean {
  return ym < NEW_PURCHASE_STAT_MONTH_MIN
}

/**
 * 展示用周期范围（示例：2026-10（2026-09-14 18:00:00-2026-10-14 18:00:00））
 * 实机由 CRM 目标管理系统-周期管理按财源返回。
 */
export function formatStatMonthCycleLabel(ym: string | null | undefined): string {
  if (!ym) return ''
  const [y, m] = ym.split('-').map(Number)
  if (!y || !m) return ym
  const prev = m === 1 ? { y: y - 1, m: 12 } : { y, m: m - 1 }
  const pad = (n: number) => String(n).padStart(2, '0')
  const start = `${prev.y}-${pad(prev.m)}-14 18:00:00`
  const end = `${y}-${pad(m)}-14 18:00:00`
  return `${ym}（${start}-${end}）`
}