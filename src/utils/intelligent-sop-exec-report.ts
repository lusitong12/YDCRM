import type {
  SopExecDisposition,
  SopExecOverviewData,
  SopExecSkipReason,
  SopExecTaskFact
} from '@/types/intelligent-sop'

export interface SopExecDaySummary {
  total: number
  onTime: number
  pending: number
  overdueSent: number
  overdueUnsent: number
  cancelled: number
  coverage: number | null
}

/** 执行报表 · 时间维度：统计区间汇总 */
export interface SopExecRangeSummary {
  generated: number
  /** 无需审核任务数 */
  notRequired: number
  reviewed: number
  reviewedRate: number | null
  pendingReview: number
  pendingExecute: number
  /** 逾期待执行数 */
  overduePendingExecute: number
  /** 取消任务数 */
  cancelled: number
  executed: number
  executedRate: number | null
  overdueExecuted: number
  overdueExecutedRate: number | null
  customerCoverageRate: number | null
  customerFailRate: number | null
  customerExpiredRate: number | null
}

export interface SopExecTermRow {
  termName: string
  phase: string
  staffName: string
  totalTasks: number
  generated: number
  reviewed: number
  reviewedRate: number | null
  executed: number
  executedRate: number | null
  unexecutedRate: number | null
  overdueExecRate: number | null
  overdueMissRate: number | null
  reviewMinutesAvg: number | null
  coverage: number | null
  modifyRate: number | null
  firstPassRate: number | null
  failRate: number | null
}

/** 执行总览 · 部门团队对比行 */
export interface SopExecTeamRow {
  deptName: string
  generated: number
  notRequired: number
  reviewed: number
  reviewedRate: number | null
  pendingReview: number
  pendingExecute: number
  overduePendingExecute: number
  cancelled: number
  executed: number
  executedRate: number | null
  overdueExecutedRate: number | null
  customerCoverageRate: number | null
  customerFailRate: number | null
  customerExpiredRate: number | null
  /** 相对上一等长区间执行率差值（百分点），null=无对照 */
  executedRateDelta: number | null
  /** up / down / flat / none */
  trend: 'up' | 'down' | 'flat' | 'none'
}

export interface SopExecGapRow {
  id: string
  termName: string
  staffName: string
  plannedSendAt: string
  reason: string
}

export interface SopExecDetailTask {
  id: string
  plannedSendAt: string
  reviewedAt: string
  disposition: Extract<SopExecDisposition, 'on_time' | 'overdue_sent'>
  modified: boolean
  promptNote: string
  contents: SopExecTaskFact['contents']
}

const SKIP_REASON: Record<SopExecSkipReason, string> = {
  manager_skip: '经理标记不发'
}

export function isExecuted(disposition: SopExecDisposition) {
  return disposition === 'on_time' || disposition === 'overdue_sent'
}

export function isReviewNotRequired(task: SopExecTaskFact) {
  return Boolean(task.reviewNotRequired)
}

export function isReviewed(task: SopExecTaskFact) {
  if (isReviewNotRequired(task)) return false
  // 已执行（准点/逾期已发）与已取消都算审核已闭环；待发与逾期未发才是待审核
  return isExecuted(task.disposition) || task.disposition === 'cancelled'
}

export function rateOf(num: number, den: number) {
  if (den <= 0) return null
  return Math.round((num / den) * 1000) / 10
}

export function formatRate(value: number | null) {
  if (value === null) return '—'
  return `${value}%`
}

export function formatMinutes(value: number | null) {
  if (value === null) return '—'
  return `${value} 分钟`
}

function filterTasksByRange(data: SopExecOverviewData, fromDate: string, toDate: string) {
  const from = fromDate.slice(0, 10)
  const to = toDate.slice(0, 10)
  return data.tasks.filter((item) => {
    const d = item.serviceDate.slice(0, 10)
    return d >= from && d <= to
  })
}

function summarizeTaskFacts(rows: SopExecTaskFact[]): SopExecRangeSummary {
  const generated = rows.length
  const notRequired = rows.filter((item) => isReviewNotRequired(item)).length
  const reviewedRows = rows.filter((item) => isReviewed(item))
  const reviewed = reviewedRows.length
  const pendingReview = rows.filter(
    (item) => !isReviewNotRequired(item) && !isReviewed(item)
  ).length
  const executedRows = rows.filter((item) => isExecuted(item.disposition))
  const executed = executedRows.length
  const overdueExecuted = executedRows.filter((item) => item.disposition === 'overdue_sent').length
  /** 待执行含逾期待发；逾期待执行数为其子集，与期次维度口径一致 */
  const overduePendingExecute = rows.filter((item) => item.disposition === 'overdue_unsent').length
  const pendingExecute =
    rows.filter((item) => item.disposition === 'pending').length + overduePendingExecute
  const cancelled = rows.filter((item) => item.disposition === 'cancelled').length
  const should = executedRows.reduce((sum, item) => sum + item.shouldCount, 0)
  const success = executedRows.reduce((sum, item) => sum + item.successCount, 0)
  const fail = executedRows.reduce((sum, item) => sum + item.failCount, 0)
  /** 已失效优先取显式计数；未落库时按四态口径反推：应发送 - 成功 - 失败 */
  const expired = executedRows.reduce(
    (sum, item) =>
      sum + Math.max(0, item.expiredCount ?? item.shouldCount - item.successCount - item.failCount),
    0
  )
  const reviewDen = Math.max(0, generated - notRequired)
  return {
    generated,
    notRequired,
    reviewed,
    reviewedRate: rateOf(reviewed, reviewDen),
    pendingReview,
    pendingExecute,
    overduePendingExecute,
    cancelled,
    executed,
    executedRate: rateOf(executed, generated),
    overdueExecuted,
    overdueExecutedRate: rateOf(overdueExecuted, executed),
    customerCoverageRate: rateOf(success, should),
    customerFailRate: rateOf(fail, should),
    customerExpiredRate: rateOf(expired, should)
  }
}

export function rangeSummary(
  data: SopExecOverviewData,
  fromDate: string,
  toDate: string
): SopExecRangeSummary {
  return summarizeTaskFacts(filterTasksByRange(data, fromDate, toDate))
}

/** 当前区间相对上一等长区间的起止日 */
export function previousEqualRange(fromDate: string, toDate: string): [string, string] {
  const from = new Date(fromDate.slice(0, 10).replace(/-/g, '/'))
  const to = new Date(toDate.slice(0, 10).replace(/-/g, '/'))
  const days = Math.round((to.getTime() - from.getTime()) / 86400000) + 1
  const prevTo = new Date(from)
  prevTo.setDate(prevTo.getDate() - 1)
  const prevFrom = new Date(prevTo)
  prevFrom.setDate(prevFrom.getDate() - (days - 1))
  const fmt = (d: Date) => {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  }
  return [fmt(prevFrom), fmt(prevTo)]
}

function buildTeamRowFromFacts(
  deptName: string,
  rows: SopExecTaskFact[]
): Omit<SopExecTeamRow, 'executedRateDelta' | 'trend'> {
  const s = summarizeTaskFacts(rows)
  return {
    deptName,
    generated: s.generated,
    notRequired: s.notRequired,
    reviewed: s.reviewed,
    reviewedRate: s.reviewedRate,
    pendingReview: s.pendingReview,
    pendingExecute: s.pendingExecute,
    overduePendingExecute: s.overduePendingExecute,
    cancelled: s.cancelled,
    executed: s.executed,
    executedRate: s.executedRate,
    overdueExecutedRate: s.overdueExecutedRate,
    customerCoverageRate: s.customerCoverageRate,
    customerFailRate: s.customerFailRate,
    customerExpiredRate: s.customerExpiredRate
  }
}

/**
 * 按部门聚合团队任务情况，并对比上一等长区间执行率升降。
 */
export function teamRowsByDept(
  data: SopExecOverviewData,
  fromDate: string,
  toDate: string
): SopExecTeamRow[] {
  const current = filterTasksByRange(data, fromDate, toDate)
  const [prevFrom, prevTo] = previousEqualRange(fromDate, toDate)
  const previous = filterTasksByRange(data, prevFrom, prevTo)
  const deptSet = new Set([...current, ...previous].map((item) => item.deptName || '未分配部门'))
  return [...deptSet]
    .map((deptName) => {
      const curRows = current.filter((item) => (item.deptName || '未分配部门') === deptName)
      const prevRows = previous.filter((item) => (item.deptName || '未分配部门') === deptName)
      const base = buildTeamRowFromFacts(deptName, curRows)
      const prevSummary = summarizeTaskFacts(prevRows)
      if (base.executedRate == null || prevSummary.executedRate == null || !prevRows.length) {
        return { ...base, executedRateDelta: null, trend: 'none' as const }
      }
      const delta = Math.round((base.executedRate - prevSummary.executedRate) * 10) / 10
      const trend: SopExecTeamRow['trend'] = delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat'
      return { ...base, executedRateDelta: delta, trend }
    })
    .filter((row) => row.generated > 0 || row.executedRateDelta != null)
    .sort((a, b) => (b.executedRate ?? -1) - (a.executedRate ?? -1))
}

export function formatTrendLabel(row: Pick<SopExecTeamRow, 'trend' | 'executedRateDelta'>) {
  if (row.trend === 'none' || row.executedRateDelta == null) return '—'
  const abs = Math.abs(row.executedRateDelta)
  if (row.trend === 'up') return `↑ ${abs}pp`
  if (row.trend === 'down') return `↓ ${abs}pp`
  return '— 持平'
}

function parseDay(date: string) {
  return new Date(date.slice(0, 10).replace(/-/g, '/'))
}

function fmtDay(d: Date) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function shiftDate(base: string, delta: number) {
  const d = parseDay(base)
  d.setDate(d.getDate() + delta)
  return fmtDay(d)
}

function monthStart(ym: string) {
  const raw = ym.length >= 7 ? ym.slice(0, 7) : ym
  return `${raw}-01`
}

function monthEnd(ym: string) {
  const start = parseDay(monthStart(ym))
  const end = new Date(start.getFullYear(), start.getMonth() + 1, 0)
  return fmtDay(end)
}

function shiftMonth(ym: string, delta: number) {
  const start = parseDay(monthStart(ym))
  start.setMonth(start.getMonth() + delta)
  const y = start.getFullYear()
  const m = String(start.getMonth() + 1).padStart(2, '0')
  return `${y}-${m}`
}

export type SopExecPeriodKind = 'day' | 'week' | 'month'

export interface SopExecPeriodWindow {
  label: string
  from: string
  to: string
}

/** 按统计预设生成近 N 个等长周期（含当前周期，时间升序） */
export function buildRecentPeriods(
  kind: SopExecPeriodKind,
  anchor: string,
  count = 7
): SopExecPeriodWindow[] {
  const n = Math.max(1, count)
  if (kind === 'day') {
    const end = anchor.slice(0, 10)
    return Array.from({ length: n }, (_, i) => {
      const day = shiftDate(end, -(n - 1 - i))
      return { label: day.slice(5), from: day, to: day }
    })
  }
  if (kind === 'week') {
    const end = anchor.slice(0, 10)
    return Array.from({ length: n }, (_, i) => {
      const offset = n - 1 - i
      const to = shiftDate(end, -offset * 7)
      const from = shiftDate(to, -6)
      return {
        label: `${from.slice(5)}~${to.slice(5)}`,
        from,
        to
      }
    })
  }
  const ym = anchor.length >= 7 ? anchor.slice(0, 7) : anchor
  return Array.from({ length: n }, (_, i) => {
    const month = shiftMonth(ym, -(n - 1 - i))
    return {
      label: month,
      from: monthStart(month),
      to: monthEnd(month)
    }
  })
}

/** 月度筛选：某月起止日 */
export function monthDateRange(ym: string): [string, string] {
  return [monthStart(ym), monthEnd(ym)]
}

export type SopExecBarMetricKey = 'taskCount' | 'executedRate' | 'overdueExecutedRate'

export interface SopExecBarTrendData {
  periods: SopExecPeriodWindow[]
  depts: string[]
  /** 各周期一条系列；values 与 depts 对齐，无任务为 null */
  series: Record<SopExecBarMetricKey, { periodLabel: string; values: (number | null)[] }[]>
}

function metricFromSummary(
  metric: SopExecBarMetricKey,
  s: ReturnType<typeof summarizeTaskFacts>
): number | null {
  if (metric === 'taskCount') return s.generated
  if (metric === 'executedRate') return s.executedRate
  return s.overdueExecutedRate
}

/**
 * 近 N 周期对比柱图：横轴部门，系列=各周期（默认近 2 周期）
 */
export function periodDeptBarTrend(
  data: SopExecOverviewData,
  periods: SopExecPeriodWindow[]
): SopExecBarTrendData {
  const spanFrom = periods[0]?.from || ''
  const spanTo = periods[periods.length - 1]?.to || ''
  const inSpan = data.tasks.filter((item) => {
    const d = item.serviceDate.slice(0, 10)
    return d >= spanFrom && d <= spanTo
  })
  const depts = [...new Set(inSpan.map((item) => item.deptName || '未分配部门'))].sort((a, b) =>
    a.localeCompare(b, 'zh-CN')
  )
  const metrics: SopExecBarMetricKey[] = ['taskCount', 'executedRate', 'overdueExecutedRate']
  const series = Object.fromEntries(
    metrics.map((metric) => [
      metric,
      periods.map((period) => {
        const values = depts.map((deptName) => {
          const rows = inSpan.filter((item) => {
            const d = item.serviceDate.slice(0, 10)
            return (
              d >= period.from && d <= period.to && (item.deptName || '未分配部门') === deptName
            )
          })
          if (!rows.length) return null
          return metricFromSummary(metric, summarizeTaskFacts(rows))
        })
        return { periodLabel: period.label, values }
      })
    ])
  ) as SopExecBarTrendData['series']
  return { periods, depts, series }
}

export function daySummary(data: SopExecOverviewData, date: string): SopExecDaySummary {
  const rows = data.tasks.filter((item) => item.serviceDate === date)
  const sent = rows.filter((item) => isExecuted(item.disposition))
  const should = sent.reduce((sum, item) => sum + item.shouldCount, 0)
  const success = sent.reduce((sum, item) => sum + item.successCount, 0)
  return {
    total: rows.length,
    onTime: rows.filter((item) => item.disposition === 'on_time').length,
    pending: rows.filter((item) => item.disposition === 'pending').length,
    overdueSent: rows.filter((item) => item.disposition === 'overdue_sent').length,
    overdueUnsent: rows.filter((item) => item.disposition === 'overdue_unsent').length,
    cancelled: rows.filter((item) => item.disposition === 'cancelled').length,
    coverage: rateOf(success, should)
  }
}

export function termRows(data: SopExecOverviewData, date: string): SopExecTermRow[] {
  const active = new Set(
    data.tasks.filter((item) => item.serviceDate === date).map((item) => item.termName)
  )
  return data.terms
    .filter((term) => active.has(term.termName))
    .map((term) => buildTermRow(data, term))
}

function buildTermRow(
  data: SopExecOverviewData,
  term: SopExecOverviewData['terms'][number]
): SopExecTermRow {
  const rows = data.tasks.filter((item) => item.termName === term.termName)
  const executed = rows.filter((item) => isExecuted(item.disposition))
  const reviewed = rows.filter((item) => isReviewed(item))
  const overdueSent = executed.filter((item) => item.disposition === 'overdue_sent')
  const overdueMiss = rows.filter((item) => item.disposition === 'overdue_unsent')
  const modified = executed.filter((item) => item.modified)
  const timed = executed.filter((item) => item.reviewMinutes >= 0)
  const should = executed.reduce((sum, item) => sum + item.shouldCount, 0)
  const success = executed.reduce((sum, item) => sum + item.successCount, 0)
  const fail = executed.reduce((sum, item) => sum + item.failCount, 0)
  const minutes = timed.reduce((sum, item) => sum + item.reviewMinutes, 0)
  const generated = rows.length
  return {
    termName: term.termName,
    phase: term.phase,
    staffName: term.staffName,
    totalTasks: term.totalTasks,
    generated,
    reviewed: reviewed.length,
    reviewedRate: rateOf(reviewed.length, generated),
    executed: executed.length,
    executedRate: rateOf(executed.length, generated),
    unexecutedRate: rateOf(generated - executed.length, generated),
    overdueExecRate: rateOf(overdueSent.length, executed.length),
    overdueMissRate: rateOf(overdueMiss.length, generated),
    reviewMinutesAvg: timed.length ? Math.round((minutes / timed.length) * 10) / 10 : null,
    coverage: rateOf(success, should),
    modifyRate: rateOf(modified.length, executed.length),
    firstPassRate: rateOf(executed.length - modified.length, executed.length),
    failRate: rateOf(fail, should)
  }
}

export function gapRows(
  data: SopExecOverviewData,
  date: string,
  kind: 'overdue_unsent' | 'cancelled'
): SopExecGapRow[] {
  return data.tasks
    .filter((item) => item.serviceDate === date && item.disposition === kind)
    .map((item) => ({
      id: item.id,
      termName: item.termName,
      staffName: item.staffName,
      plannedSendAt: item.plannedSendAt,
      reason: gapReason(item, kind)
    }))
}

function gapReason(task: SopExecTaskFact, kind: 'overdue_unsent' | 'cancelled') {
  if (kind === 'overdue_unsent') return '逾期未审核'
  if (task.skipReason) return SKIP_REASON[task.skipReason]
  return '经理标记不发'
}

export function detailTasks(data: SopExecOverviewData, date: string, termName: string) {
  return data.tasks
    .filter(
      (item) =>
        item.serviceDate === date && item.termName === termName && isExecuted(item.disposition)
    )
    .map((item) => ({
      id: item.id,
      plannedSendAt: item.plannedSendAt,
      reviewedAt: item.reviewedAt,
      disposition: item.disposition as SopExecDetailTask['disposition'],
      modified: item.modified,
      promptNote: item.promptNote,
      contents: item.contents
    }))
}

export function sortByRate(key: keyof SopExecTermRow) {
  return (left: SopExecTermRow, right: SopExecTermRow) => {
    const a = left[key]
    const b = right[key]
    const av = typeof a === 'number' ? a : 101
    const bv = typeof b === 'number' ? b : 101
    return av - bv
  }
}
