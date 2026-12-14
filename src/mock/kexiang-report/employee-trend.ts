/**
 * 客响报表 - 员工回复统计 & 整体趋势分析 Mock
 */

import type {
  EmployeeReplyMetrics,
  EmployeeStatDimension,
  EmployeeStatRow,
  KexiangFilterQuery,
  RankItem,
  TimeoutDistItem,
  TrendPoint,
  UrgeEffectItem
} from '@/types/kexiang-report'

const LAST_UPDATE = '2026-08-12 10:30:00'

interface RawEmployeeStat {
  id: string
  name: string
  deptPath: string
  employeeId: string
  deptId: string
  groupId: string
  teamId: string
  groupName: string
  teamName: string
  totalResourceCount: number
  pendingCustomerCount: number
  timeoutCustomerCount: number
  repliedCustomerCount: number
  avgResponseMinutes: number
  noNeedReplyCount: number
  urgeCount: number
  timeoutMessageCount: number
  periodName: string
}

const employeeRawList: RawEmployeeStat[] = [
  {
    id: 'e1',
    name: '张销售',
    deptPath: '营销中心-销售一组',
    employeeId: 'e1',
    deptId: 'd1',
    groupId: 'g1',
    teamId: 't1',
    groupName: '销售一组',
    teamName: '一组2小组',
    totalResourceCount: 42,
    pendingCustomerCount: 3,
    timeoutCustomerCount: 2,
    repliedCustomerCount: 28,
    avgResponseMinutes: 38,
    noNeedReplyCount: 1,
    urgeCount: 1,
    timeoutMessageCount: 4,
    periodName: '量化三星2班（新购）'
  },
  {
    id: 'e2',
    name: '李销售',
    deptPath: '营销中心-销售二组',
    employeeId: 'e2',
    deptId: 'd2',
    groupId: 'g2',
    teamId: 't2',
    groupName: '销售二组',
    teamName: '二组1小组',
    totalResourceCount: 36,
    pendingCustomerCount: 2,
    timeoutCustomerCount: 1,
    repliedCustomerCount: 24,
    avgResponseMinutes: 45,
    noNeedReplyCount: 1,
    urgeCount: 0,
    timeoutMessageCount: 2,
    periodName: '六星服务A班（升级）'
  },
  {
    id: 'e3',
    name: '王客服',
    deptPath: '客服中心-客服一组',
    employeeId: 'e3',
    deptId: 'd3',
    groupId: 'g3',
    teamId: 't3',
    groupName: '客服一组',
    teamName: '客服A小组',
    totalResourceCount: 30,
    pendingCustomerCount: 1,
    timeoutCustomerCount: 0,
    repliedCustomerCount: 22,
    avgResponseMinutes: 28,
    noNeedReplyCount: 2,
    urgeCount: 0,
    timeoutMessageCount: 1,
    periodName: '八星实战追踪班（新购）'
  },
  {
    id: 'e4',
    name: '赵销售',
    deptPath: '营销中心-销售一组',
    employeeId: 'e4',
    deptId: 'd1',
    groupId: 'g1',
    teamId: 't1',
    groupName: '销售一组',
    teamName: '一组2小组',
    totalResourceCount: 20,
    pendingCustomerCount: 1,
    timeoutCustomerCount: 0,
    repliedCustomerCount: 12,
    avgResponseMinutes: 52,
    noNeedReplyCount: 0,
    urgeCount: 0,
    timeoutMessageCount: 0,
    periodName: '九星尊享班（升级）'
  }
]

const urgeCountMap: Record<string, number> = {
  e1: 1,
  e2: 0,
  e3: 0,
  e4: 0
}

function formatRate(numerator: number, denominator: number): string {
  if (!denominator) return '0.0%'
  return `${((numerator / denominator) * 100).toFixed(1)}%`
}

function consultCount(replied: number, pending: number, noNeed: number) {
  return replied + pending + noNeed
}

function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = Math.round(minutes % 60)
  if (h <= 0) return `${m}分`
  return `${h}小时${m}分`
}

function filterEmployees(query: KexiangFilterQuery) {
  return employeeRawList.filter((item) => {
    if (query.deptId && item.deptId !== String(query.deptId)) return false
    if (query.employeeName && !item.name.includes(query.employeeName.trim())) return false
    if (query.periodName && item.periodName !== query.periodName) return false
    return true
  })
}

function toRow(item: RawEmployeeStat, canUrge: boolean): EmployeeStatRow {
  const consult = consultCount(
    item.repliedCustomerCount,
    item.pendingCustomerCount,
    item.noNeedReplyCount
  )
  const urgeTotal = urgeCountMap[item.employeeId] ?? item.urgeCount
  return {
    id: item.id,
    name: item.name,
    deptPath: item.deptPath,
    employeeId: item.employeeId,
    deptId: item.deptId,
    totalResourceCount: item.totalResourceCount,
    consultCustomerCount: consult,
    pendingCustomerCount: item.pendingCustomerCount,
    timeoutCustomerCount: item.timeoutCustomerCount,
    repliedCustomerCount: item.repliedCustomerCount,
    avgResponseDuration: formatDuration(item.avgResponseMinutes),
    avgResponseMinutes: item.avgResponseMinutes,
    noNeedReplyCount: item.noNeedReplyCount,
    timeoutRate: formatRate(item.timeoutCustomerCount, consult),
    replyRate: formatRate(item.repliedCustomerCount, consult),
    urgeRate: formatRate(urgeTotal, item.timeoutMessageCount),
    canUrge
  }
}

function aggregateRows(
  list: RawEmployeeStat[],
  dimension: EmployeeStatDimension
): EmployeeStatRow[] {
  if (dimension === 'employee') {
    return list.map((item) => toRow(item, item.timeoutCustomerCount > 0))
  }

  const keyFn = (item: RawEmployeeStat) => {
    if (dimension === 'dept') return item.deptId
    if (dimension === 'group') return item.groupId
    return item.teamId
  }
  const nameFn = (item: RawEmployeeStat) => {
    if (dimension === 'dept') return item.deptPath
    if (dimension === 'group') return item.groupName
    return item.teamName
  }

  const map = new Map<string, RawEmployeeStat[]>()
  list.forEach((item) => {
    const key = keyFn(item)
    const arr = map.get(key) || []
    arr.push(item)
    map.set(key, arr)
  })

  const rows: EmployeeStatRow[] = []
  map.forEach((items, key) => {
    const first = items[0]
    const totalResourceCount = items.reduce((s, i) => s + i.totalResourceCount, 0)
    const pendingCustomerCount = items.reduce((s, i) => s + i.pendingCustomerCount, 0)
    const timeoutCustomerCount = items.reduce((s, i) => s + i.timeoutCustomerCount, 0)
    const repliedCustomerCount = items.reduce((s, i) => s + i.repliedCustomerCount, 0)
    const noNeedReplyCount = items.reduce((s, i) => s + i.noNeedReplyCount, 0)
    const avgResponseMinutes =
      items.reduce((s, i) => s + i.avgResponseMinutes, 0) / Math.max(items.length, 1)
    const urgeCount = items.reduce((s, i) => s + (urgeCountMap[i.employeeId] ?? i.urgeCount), 0)
    const timeoutMessageCount = items.reduce((s, i) => s + i.timeoutMessageCount, 0)
    const consult = consultCount(repliedCustomerCount, pendingCustomerCount, noNeedReplyCount)
    rows.push({
      id: key,
      name: nameFn(first),
      deptPath: first.deptPath,
      deptId: first.deptId,
      totalResourceCount,
      consultCustomerCount: consult,
      pendingCustomerCount,
      timeoutCustomerCount,
      repliedCustomerCount,
      avgResponseDuration: formatDuration(avgResponseMinutes),
      avgResponseMinutes,
      noNeedReplyCount,
      timeoutRate: formatRate(timeoutCustomerCount, consult),
      replyRate: formatRate(repliedCustomerCount, consult),
      urgeRate: formatRate(urgeCount, timeoutMessageCount),
      canUrge: false
    })
  })
  return rows
}

/**
 * 员工回复统计 - 核心指标
 */
export function getEmployeeReplyMetricsMock(query: KexiangFilterQuery): EmployeeReplyMetrics {
  const list = filterEmployees(query)
  const pendingCustomerCount = list.reduce((s, i) => s + i.pendingCustomerCount, 0)
  const timeoutCustomerCount = list.reduce((s, i) => s + i.timeoutCustomerCount, 0)
  const repliedCustomerCount = list.reduce((s, i) => s + i.repliedCustomerCount, 0)
  const noNeedReplyCount = list.reduce((s, i) => s + i.noNeedReplyCount, 0)
  const totalResourceCount = list.reduce((s, i) => s + i.totalResourceCount, 0)
  const consultCustomerCount = consultCount(
    repliedCustomerCount,
    pendingCustomerCount,
    noNeedReplyCount
  )
  const avgResponseMinutes =
    list.reduce((s, i) => s + i.avgResponseMinutes, 0) / Math.max(list.length, 1)
  const pendingEmpCount = list.filter((i) => i.pendingCustomerCount > 0).length
  const timeoutEmployeeCount = list.filter((i) => i.timeoutCustomerCount > 0).length
  const urgedEmployeeCount = list.filter(
    (i) => (urgeCountMap[i.employeeId] ?? i.urgeCount) > 0 && i.timeoutCustomerCount > 0
  ).length
  return {
    totalResourceCount,
    consultCustomerCount,
    pendingCustomerCount,
    timeoutCustomerCount,
    timeoutRate: formatRate(timeoutCustomerCount, consultCustomerCount),
    repliedCustomerCount,
    replyRate: formatRate(repliedCustomerCount, consultCustomerCount),
    avgResponseDuration: formatDuration(avgResponseMinutes),
    noNeedReplyCount,
    lastUpdateTime: LAST_UPDATE,
    timeoutEmployeeCount,
    timeoutEmployeeRate: formatRate(timeoutEmployeeCount, pendingEmpCount),
    urgeRate: formatRate(urgedEmployeeCount, timeoutEmployeeCount)
  }
}

/**
 * 员工回复统计 - 列表
 */
export function getEmployeeStatListMock(
  query: KexiangFilterQuery & {
    dimension?: EmployeeStatDimension
    sortField?: string
    sortOrder?: 'asc' | 'desc'
  }
): { list: EmployeeStatRow[]; lastUpdateTime: string } {
  const dimension = query.dimension || 'dept'
  let list = aggregateRows(filterEmployees(query), dimension)
  if (query.sortField) {
    const field = query.sortField as keyof EmployeeStatRow
    const order = query.sortOrder === 'asc' ? 1 : -1
    list = [...list].sort((a, b) => {
      const av = a[field]
      const bv = b[field]
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * order
      const an = parseFloat(String(av))
      const bn = parseFloat(String(bv))
      if (!Number.isNaN(an) && !Number.isNaN(bn)) return (an - bn) * order
      return String(av).localeCompare(String(bv), 'zh') * order
    })
  }
  return { list, lastUpdateTime: LAST_UPDATE }
}

/**
 * 批量催办
 */
export function urgeEmployeesMock(employeeIds: string[]): { success: boolean; count: number } {
  let count = 0
  employeeIds.forEach((id) => {
    const emp = employeeRawList.find((i) => i.employeeId === id)
    if (!emp || emp.timeoutCustomerCount <= 0) return
    urgeCountMap[id] = (urgeCountMap[id] || 0) + 1
    count += 1
  })
  return { success: true, count }
}

/**
 * 整体趋势 - 指标（复用员工指标口径）
 */
export function getTrendMetricsMock(query: KexiangFilterQuery): EmployeeReplyMetrics {
  return getEmployeeReplyMetricsMock(query)
}

/**
 * 趋势折线/柱状数据
 */
export function getTrendChartMock(query: KexiangFilterQuery): TrendPoint[] {
  const end = query.dateEnd || '2026-08-12'
  const start = query.dateStart || end
  const endDate = new Date(end)
  const startDate = new Date(start)
  let days = Math.floor((endDate.getTime() - startDate.getTime()) / 86400000) + 1
  if (days < 1) days = 1
  if (query.timeType === 'today' || query.timeType === 'week' || query.timeType === '7d') {
    days = Math.max(days, 7)
  }
  if (query.timeType === '30d' || query.timeType === 'month') {
    days = Math.max(days, 30)
  }
  if (days > 60) days = 60
  const points: TrendPoint[] = []
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(endDate)
    d.setDate(endDate.getDate() - i)
    const pad = (n: number) => String(n).padStart(2, '0')
    const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
    const consult = 40 + ((days - i) % 6) * 3
    const repliedCount = 30 + ((days - i) % 6) * 2
    const timeoutCount = Math.max(2, consult - repliedCount - ((days - i) % 3))
    points.push({
      date,
      replyRate: Number(((repliedCount / consult) * 100).toFixed(1)),
      timeoutRate: Number(((timeoutCount / consult) * 100).toFixed(1)),
      shouldReplyCount: consult,
      repliedCount
    })
  }
  return points
}

/**
 * 超时分布
 */
export function getTimeoutDistMock(
  query: KexiangFilterQuery & { dimension?: EmployeeStatDimension }
): TimeoutDistItem[] {
  const rows = getEmployeeStatListMock({ ...query, dimension: query.dimension || 'dept' }).list
  const total = rows.reduce((s, r) => s + r.timeoutCustomerCount, 0) || 1
  return rows
    .map((r) => ({
      name: r.name,
      value: r.timeoutCustomerCount,
      ratio: Number(((r.timeoutCustomerCount / total) * 100).toFixed(1))
    }))
    .sort((a, b) => b.ratio - a.ratio)
}

/**
 * 催办效果
 */
export function getUrgeEffectMock(): UrgeEffectItem[] {
  return [
    { name: '催办前', beforeRate: 62.5, afterRate: 0 },
    { name: '催办后', beforeRate: 0, afterRate: 81.3 }
  ]
}

/**
 * 排行榜
 */
export function getRankListMock(
  query: KexiangFilterQuery & {
    dimension?: EmployeeStatDimension
    rankType?: 'reply' | 'timeout'
  }
): RankItem[] {
  const rows = getEmployeeStatListMock({
    ...query,
    dimension: query.dimension || 'employee'
  }).list
  const rankType = query.rankType || 'reply'
  const values = rows.map((r) => parseFloat(rankType === 'reply' ? r.replyRate : r.timeoutRate))
  const avg = values.reduce((s, v) => s + v, 0) / Math.max(values.length, 1)
  let sorted = rows.map((r) => {
    const value = parseFloat(rankType === 'reply' ? r.replyRate : r.timeoutRate)
    return {
      rank: 0,
      name: r.name,
      value,
      avg: Number(avg.toFixed(1)),
      diff: Number((avg - value).toFixed(1)),
      isCurrent: r.employeeId === 'e1' || r.id === 'd1'
    }
  })
  sorted = sorted.sort((a, b) => (rankType === 'reply' ? b.value - a.value : a.value - b.value))
  return sorted.slice(0, 10).map((item, index) => ({ ...item, rank: index + 1 }))
}
