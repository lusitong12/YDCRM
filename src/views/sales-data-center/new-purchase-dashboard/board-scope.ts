import type { PageStatFilter, StatCaliber } from '@/types/new-purchase-dimension-stats'
import type { NpbBoardData, NpbWecomInboundRow, ReceiveStatus } from '@/types/new-purchase-board'
import type { PersonalDashboardData } from '@/types/sales-dashboard'
import type { DimensionDictItem, DimensionStaffItem } from '@/types/new-purchase-dimension-stats'

const DEPT_FACTOR: Record<string, number> = { d1: 0.48, d2: 0.33, d3: 0.19 }
const TERM_FACTOR: Record<string, number> = { t1: 0.46, t2: 0.31, t3: 0.22 }
const TERM_NAME: Record<string, string> = {
  t1: '新购社群特训班',
  t2: '新购社群提升班',
  t3: '新购开户跟进班'
}
const STATUS_CYCLE: ReceiveStatus[] = ['receiving', 'receiving', 'full', 'paused']
const CALIBER_BIAS: Record<StatCaliber, number> = {
  term_complete: 1,
  current_month: 1.05,
  overall: 0.92
}

export function statCaliberBias(caliber: StatCaliber | undefined): number {
  return CALIBER_BIAS[caliber || 'current_month']
}

/** @deprecated 使用 statCaliberBias */
export function resourceShare(_type?: unknown): number {
  return 1
}

/** @deprecated 使用 statCaliberBias */
export function resourceRateBias(caliber: StatCaliber | undefined): number {
  return statCaliberBias(caliber)
}

export function pageScopeFactor(filter: PageStatFilter): number {
  const dept = filter.deptId ? (DEPT_FACTOR[filter.deptId] ?? 0.4) : 1
  const center = filter.centerId ? 0.55 : 1
  const group = filter.groupId ? 0.48 : 1
  const team = filter.teamId ? 0.35 : 1
  const staff = filter.staffId ? 0.22 : 1
  const term =
    filter.queryScope === 'by_term' && filter.termId
      ? (TERM_FACTOR[filter.termId] ?? 0.4)
      : 1
  const date =
    filter.queryScope === 'by_date_range'
      ? dateFactor(filter.startDate, filter.endDate)
      : 1
  return center * dept * group * team * staff * term * date * statCaliberBias(filter.statCaliber)
}

function dateFactor(startDate: string | null, endDate: string | null): number {
  if (!startDate || !endDate) return 1
  const days =
    Math.round((new Date(endDate).getTime() - new Date(startDate).getTime()) / 86400000) + 1
  return Math.min(1, Math.max(1, days) / 15)
}

function scaleToken(token: string, factor: number): string {
  const amount = token.startsWith('¥')
  const value = Number(token.replace(/[¥,]/g, ''))
  if (!Number.isFinite(value)) return token
  const next = Math.max(value === 0 ? 0 : 1, Math.round(value * factor))
  const formatted = next.toLocaleString('zh-CN')
  return amount ? `¥${formatted}` : formatted
}

function scaleCountText(text: string, factor: number): string {
  if (factor === 1 || text.includes('%')) return text
  return text.replace(/¥?[\d,]+/g, (token) => scaleToken(token, factor))
}

function scalePercentText(text: string, bias: number): string {
  if (bias === 1 || !text.includes('%')) return text
  return text.replace(/(\d+(?:\.\d+)?)%/g, (_, raw: string) => {
    const next = Math.min(99.9, Math.round(Number(raw) * bias * 10) / 10)
    return `${next}%`
  })
}

function scaleKpis<T extends { value: string; sub?: string }>(
  items: T[],
  factor: number,
  bias: number
): T[] {
  return items.map((item) => ({
    ...item,
    value: scalePercentText(scaleCountText(item.value, factor), bias),
    sub: item.sub ? scalePercentText(scaleCountText(item.sub, factor), bias) : item.sub
  }))
}

export function applyPersonalScope(
  data: PersonalDashboardData,
  filter: PageStatFilter,
  ownerName: string
): PersonalDashboardData {
  const factor = pageScopeFactor(filter)
  const bias = statCaliberBias(filter.statCaliber)
  const next = structuredClone(data)
  next.courses = next.courses.map((item, index) => ({
    ...item,
    termName: index === 0 ? TERM_NAME.t1 : TERM_NAME.t3
  }))
  if (factor === 1 && bias === 1 && !ownerName) return next
  next.todayConvertKpis = scaleKpis(next.todayConvertKpis, factor, bias)
  next.moreKpis = scaleKpis(next.moreKpis, factor, bias)
  next.heroKpis = scaleKpis(next.heroKpis, factor, bias)
  next.convertFunnel = next.convertFunnel.map((step) => ({
    ...step,
    value: Math.max(1, Math.round(step.value * factor))
  }))
  next.convertCompare = next.convertCompare.map((row) => ({
    ...row,
    current: Math.max(1, Math.round(row.current * factor)),
    previous: Math.max(1, Math.round(row.previous * factor)),
    selfValue: Math.max(1, Math.round(row.selfValue * factor)),
    teamAvg: Math.max(1, Math.round(row.teamAvg * factor))
  }))
  next.trend = next.trend.map((point) => ({
    ...point,
    follow: Math.round(point.follow * factor),
    bubble: Math.round(point.bubble * factor),
    attend: Math.round(point.attend * factor),
    deal: Math.round(point.deal * factor)
  }))
  next.detailCustomers = next.detailCustomers.map((row) => ({
    ...row,
    ownerName: ownerName || row.ownerName,
    amount: scaleCountText(row.amount ?? '', factor)
  }))
  next.riskCustomers = next.riskCustomers.map((row) => ({
    ...row,
    ownerName: ownerName || row.ownerName
  }))
  next.orgCompare = next.orgCompare.map((item) => ({
    ...item,
    selfValue: Math.round(Math.min(99.9, item.selfValue * bias) * 10) / 10,
    teamAvg: Math.round(Math.min(99.9, item.teamAvg * bias) * 10) / 10,
    deptAvg: Math.round(Math.min(99.9, item.deptAvg * bias) * 10) / 10
  }))
  const termName = filter.termId ? TERM_NAME[filter.termId] : ''
  if (termName) {
    const matched = next.courses.filter((item) => item.termName === termName)
    if (matched.length) next.courses = matched
  }
  return next
}

function inboundCount(index: number, factor: number): number {
  return Math.max(1, Math.round((18 + (index % 5) * 7) * factor))
}

function toInboundRow(
  person: DimensionStaffItem,
  depts: DimensionDictItem[],
  periodId: string,
  index: number,
  factor: number
): NpbWecomInboundRow {
  return {
    id: `${periodId}-${person.id}`,
    periodId,
    employeeId: person.id,
    employeeName: person.name,
    deptName: depts.find((item) => item.id === person.deptId)?.name ?? '',
    wecomCorp: '源达教育',
    wecomAccount: `${person.id}_yd`,
    receiveStatus: STATUS_CYCLE[index % STATUS_CYCLE.length],
    actualCount: inboundCount(index, factor),
    ratioText: ''
  }
}

export function applyInboundScope(
  board: NpbBoardData,
  staffs: DimensionStaffItem[],
  depts: DimensionDictItem[],
  filter: PageStatFilter,
  periodId: string,
  receiveStatus: ReceiveStatus | ''
): NpbBoardData {
  const people = staffs.filter((item) => {
    if (filter.deptId && item.deptId !== filter.deptId) return false
    if (filter.teamId && item.teamId !== filter.teamId) return false
    if (filter.staffId && item.id !== filter.staffId) return false
    return true
  })
  const typedFactor = pageScopeFactor({ ...filter, staffId: null })
  const fullFactor = pageScopeFactor({ ...filter, staffId: null, statCaliber: 'overall' })
  const rows = people
    .map((person, index) => toInboundRow(person, depts, periodId, index, typedFactor))
    .filter((row) => !receiveStatus || row.receiveStatus === receiveStatus)
  const actual = rows.reduce((sum, row) => sum + row.actualCount, 0)
  const fullActual = people.reduce((sum, _, index) => sum + inboundCount(index, fullFactor), 0)
  const target = Math.max(fullActual, actual, rows.length * 40)
  return {
    ...board,
    wecomRows: rows.map((row) => ({
      ...row,
      ratioText: actual ? `${((row.actualCount / actual) * 100).toFixed(1)}%` : '0.0%'
    })),
    overview: {
      ...board.overview,
      actualCount: actual,
      targetCount: target || 1,
      progressPercent: target ? Math.round((actual / target) * 1000) / 10 : 0
    }
  }
}
