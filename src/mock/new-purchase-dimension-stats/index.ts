import { formatStatMonthCycleLabel } from '@/constants/new-purchase-stat-month'
import type {
  DimensionDictItem,
  DimensionTermItem,
  DimensionStatQuery,
  DimensionStatResult,
  DimensionStatRow,
  PageStatFilter,
  ResourceMetricDualBundle,
  ResourceMetricSlice,
  SalesDimension,
  StatCaliber,
  ProcessSummarySlice,
  TrackingProcessSlice
} from '@/types/new-purchase-dimension-stats'

interface StatEntity {
  id: string
  dimension: SalesDimension | 'group'
  name: string
  seed: number
  centerId: string
  deptId: string
  groupId: string
  teamId: string
}

const CENTERS: DimensionDictItem[] = [
  { id: 'c1', name: '新购业务中心' },
  { id: 'c2', name: '华东拓展中心' }
]

function centerForDept(deptId: string): string {
  const n = Number(deptId.replace('d', '')) || 0
  return n <= 7 ? 'c1' : 'c2'
}

const TERMS: DimensionTermItem[] = [
  {
    id: 't1',
    name: '新购社群特训班',
    courseStatus: 'in_class',
    anchorMonth: '2026-10'
  },
  {
    id: 't2',
    name: '新购社群提升班',
    courseStatus: 'completed',
    anchorMonth: '2026-10'
  },
  {
    id: 't3',
    name: '新购开户跟进班',
    courseStatus: 'not_started',
    anchorMonth: '2026-11'
  }
]

const CHANNELS: DimensionDictItem[] = [
  { id: 'ch-dy', name: '抖音信息流-付费广告-表单' },
  { id: 'ch-360', name: '360搜索-关键词-品牌词' },
  { id: 'ch-tx', name: '腾讯广点通-朋友圈-留资' }
]

const CHANNEL_FACTOR: Record<string, number> = {
  'ch-dy': 0.38,
  'ch-360': 0.28,
  'ch-tx': 0.34
}

const TERM_FACTOR: Record<string, number> = { t1: 0.46, t2: 0.31, t3: 0.22 }
const DIM_SCALE: Record<SalesDimension, number> = {
  center: 2.4,
  dept: 1,
  group: 0.38,
  team: 0.18,
  staff: 0.07
}

/** 业绩口径 Mock 系数：上期库存侧重库存列，综合为全量周期开发 */
const CALIBER_SHIFT: Record<StatCaliber, number> = {
  term_complete: 1,
  current_month: 0.96,
  overall: 1.02
}

const ENTITIES: StatEntity[] = [
  { id: 'c1', dimension: 'center', name: '新购业务中心', seed: 16, centerId: 'c1', deptId: '', groupId: '', teamId: '' },
  { id: 'c2', dimension: 'center', name: '华东拓展中心', seed: 14, centerId: 'c2', deptId: '', groupId: '', teamId: '' },
  { id: 'd1', dimension: 'dept', name: '销售一部', seed: 8, centerId: 'c1', deptId: 'd1', groupId: '', teamId: '' },
  { id: 'd2', dimension: 'dept', name: '销售二部', seed: 6, centerId: 'c1', deptId: 'd2', groupId: '', teamId: '' },
  { id: 'd3', dimension: 'dept', name: '销售三部', seed: 4, centerId: 'c1', deptId: 'd3', groupId: '', teamId: '' },
  { id: 'd4', dimension: 'dept', name: '销售四部', seed: 5, centerId: 'c1', deptId: 'd4', groupId: '', teamId: '' },
  { id: 'd5', dimension: 'dept', name: '销售五部', seed: 9, centerId: 'c1', deptId: 'd5', groupId: '', teamId: '' },
  { id: 'd6', dimension: 'dept', name: '销售六部', seed: 3, centerId: 'c1', deptId: 'd6', groupId: '', teamId: '' },
  { id: 'd7', dimension: 'dept', name: '销售七部', seed: 11, centerId: 'c1', deptId: 'd7', groupId: '', teamId: '' },
  { id: 'd8', dimension: 'dept', name: '销售八部', seed: 7, centerId: 'c2', deptId: 'd8', groupId: '', teamId: '' },
  { id: 'd9', dimension: 'dept', name: '销售九部', seed: 2, centerId: 'c2', deptId: 'd9', groupId: '', teamId: '' },
  { id: 'd10', dimension: 'dept', name: '销售十部', seed: 10, centerId: 'c2', deptId: 'd10', groupId: '', teamId: '' },
  { id: 'd11', dimension: 'dept', name: '销售十一部', seed: 1, centerId: 'c2', deptId: 'd11', groupId: '', teamId: '' },
  { id: 'd12', dimension: 'dept', name: '销售十二部', seed: 12, centerId: 'c2', deptId: 'd12', groupId: '', teamId: '' },
  { id: 'd13', dimension: 'dept', name: '销售十三部', seed: 13, centerId: 'c2', deptId: 'd13', groupId: '', teamId: '' },
  { id: 'g1', dimension: 'group', name: '一部一组', seed: 7, centerId: 'c1', deptId: 'd1', groupId: 'g1', teamId: '' },
  { id: 'g2', dimension: 'group', name: '一部二组', seed: 5, centerId: 'c1', deptId: 'd1', groupId: 'g2', teamId: '' },
  { id: 'g3', dimension: 'group', name: '二部一组', seed: 6, centerId: 'c1', deptId: 'd2', groupId: 'g3', teamId: '' },
  { id: 'g4', dimension: 'group', name: '二部二组', seed: 4, centerId: 'c1', deptId: 'd2', groupId: 'g4', teamId: '' },
  {
    id: 'm1',
    dimension: 'team',
    name: '一部一组 · 一小组',
    seed: 8,
    centerId: 'c1',
    deptId: 'd1',
    groupId: 'g1',
    teamId: 'm1'
  },
  {
    id: 'm2',
    dimension: 'team',
    name: '一部一组 · 二小组',
    seed: 6,
    centerId: 'c1',
    deptId: 'd1',
    groupId: 'g1',
    teamId: 'm2'
  },
  {
    id: 'm3',
    dimension: 'team',
    name: '一部二组 · 一小组',
    seed: 5,
    centerId: 'c1',
    deptId: 'd1',
    groupId: 'g2',
    teamId: 'm3'
  },
  {
    id: 'm4',
    dimension: 'team',
    name: '二部一组 · 一小组',
    seed: 7,
    centerId: 'c1',
    deptId: 'd2',
    groupId: 'g3',
    teamId: 'm4'
  },
  {
    id: 'm5',
    dimension: 'team',
    name: '二部一组 · 二小组',
    seed: 4,
    centerId: 'c1',
    deptId: 'd2',
    groupId: 'g3',
    teamId: 'm5'
  },
  {
    id: 'm6',
    dimension: 'team',
    name: '二部二组 · 一小组',
    seed: 3,
    centerId: 'c1',
    deptId: 'd2',
    groupId: 'g4',
    teamId: 'm6'
  },
  {
    id: 's1',
    dimension: 'staff',
    name: '周宁',
    seed: 9,
    centerId: 'c1',
    deptId: 'd1',
    groupId: 'g1',
    teamId: 'm1'
  },
  {
    id: 's2',
    dimension: 'staff',
    name: '陈可',
    seed: 7,
    centerId: 'c1',
    deptId: 'd1',
    groupId: 'g1',
    teamId: 'm1'
  },
  {
    id: 's3',
    dimension: 'staff',
    name: '林晓',
    seed: 6,
    centerId: 'c1',
    deptId: 'd1',
    groupId: 'g1',
    teamId: 'm2'
  },
  {
    id: 's4',
    dimension: 'staff',
    name: '赵启明',
    seed: 8,
    centerId: 'c1',
    deptId: 'd1',
    groupId: 'g2',
    teamId: 'm3'
  },
  {
    id: 's5',
    dimension: 'staff',
    name: '孙悦',
    seed: 4,
    centerId: 'c1',
    deptId: 'd2',
    groupId: 'g3',
    teamId: 'm4'
  },
  {
    id: 's6',
    dimension: 'staff',
    name: '吴迪',
    seed: 5,
    centerId: 'c1',
    deptId: 'd2',
    groupId: 'g3',
    teamId: 'm4'
  },
  {
    id: 's7',
    dimension: 'staff',
    name: '郑岚',
    seed: 3,
    centerId: 'c1',
    deptId: 'd2',
    groupId: 'g3',
    teamId: 'm5'
  },
  {
    id: 's8',
    dimension: 'staff',
    name: '何川',
    seed: 6,
    centerId: 'c1',
    deptId: 'd2',
    groupId: 'g4',
    teamId: 'm6'
  }
]

function dayFactor(startDate: string | null, endDate: string | null): number {
  if (!startDate || !endDate) return 1
  const ms = new Date(endDate).getTime() - new Date(startDate).getTime()
  const days = Math.max(1, Math.round(ms / 86400000) + 1)
  return Math.min(1, days / 15)
}

function inScope(entity: StatEntity, query: DimensionStatQuery): boolean {
  if (query.centerId && entity.centerId !== query.centerId) return false
  if (query.deptId && entity.deptId !== query.deptId) return false
  if (query.groupId && entity.groupId !== query.groupId) return false
  if (query.teamId && entity.teamId !== query.teamId) return false
  if (query.staffId && entity.id !== query.staffId) return false
  return true
}

function inboundSplit(total: number) {
  const fresh = Math.round(total * 0.55)
  const repeat = Math.round(total * 0.28)
  const stock = Math.max(0, total - fresh - repeat)
  return { fresh, repeat, stock }
}

function sliceMetrics(
  entity: StatEntity,
  inbound: number,
  kind: 'total' | 'fresh' | 'stock' | 'repeat',
  caliber: StatCaliber
): ResourceMetricSlice {
  const shift = CALIBER_SHIFT[caliber]
  let kindRate =
    kind === 'fresh' ? 1.12 : kind === 'stock' ? 0.68 : kind === 'repeat' ? 0.74 : 1
  if (caliber === 'current_month') {
    kindRate =
      kind === 'stock' ? 1.35 : kind === 'fresh' ? 0.42 : kind === 'repeat' ? 0.38 : 0.55
  } else if (caliber === 'overall') {
    kindRate = kind === 'stock' ? 0.82 : kind === 'fresh' ? 1.05 : kind === 'repeat' ? 0.98 : 1
  }
  const developRate =
    Math.round(Math.min(92, (19 + (entity.seed % 6) * 2.8) * kindRate * shift) * 10) / 10
  const developCount = Math.max(0, Math.round((inbound * developRate) / 100))
  const avgBase =
    kind === 'fresh' ? 2180 : kind === 'stock' ? 1520 : kind === 'repeat' ? 960 : 1780
  const avgOrder = Math.round((avgBase + entity.seed * 70) * shift)
  const gmv = developCount * avgOrder
  const friends = Math.max(1, inbound)
  const adCostPerLead = 95 + (entity.seed % 7) * 18
  const spend = inbound > 0 ? inbound * adCostPerLead : 0
  const hasCost = entity.seed % 4 !== 0 && spend > 0
  let deleteResource: number | null = null
  let deleteRate: number | null = null
  if (kind === 'fresh') {
    deleteResource = Math.max(0, Math.round(inbound * (0.05 + (entity.seed % 4) * 0.015)))
    deleteRate =
      inbound > 0 ? Math.round((deleteResource / inbound) * 1000) / 10 : null
  } else if (kind === 'stock') {
    const lastMonthResource = inbound
    const lastMonthDel = Math.max(0, Math.round(lastMonthResource * 0.04))
    const thisMonthDel = Math.max(0, Math.round(lastMonthResource * 0.035))
    const denom = lastMonthResource - developCount
    deleteRate =
      denom > 0
        ? Math.round(((lastMonthDel + thisMonthDel) / denom) * 1000) / 10
        : null
  }
  const refundCount =
    developCount > 0 ? Math.max(0, Math.round(developCount * (0.008 + (entity.seed % 5) * 0.004))) : 0
  const refundAmount = Math.round(gmv * (0.006 + (entity.seed % 4) * 0.002))
  const refundRate = gmv > 0 ? Math.round((refundAmount / gmv) * 1000) / 10 : null
  const actualR = Math.round(gmv / friends)
  return {
    inbound,
    developCount,
    revenue: gmv,
    developRate,
    avgOrder,
    rValue: actualR,
    roi: hasCost ? Math.round((gmv / spend) * 1000) / 10 : null,
    deleteResource,
    deleteRate,
    refundCount: kind === 'total' || kind === 'fresh' ? refundCount : null,
    refundAmount: kind === 'total' || kind === 'fresh' ? refundAmount : null,
    refundRate: kind === 'total' || kind === 'fresh' ? refundRate : null,
    targetRValue: kind === 'total' ? Math.round((1.55 + (entity.seed % 9) * 0.08) * 100) / 100 : null,
    cycleRValue:
      kind === 'total' ? Math.round(actualR * (0.92 + (entity.seed % 3) * 0.03)) : null
  }
}

function buildProcessSummary(
  entity: StatEntity,
  totalInbound: number,
  tracking: TrackingProcessSlice
): ProcessSummarySlice {
  const staffFactor = entity.dimension === 'staff' ? 1 : entity.dimension === 'team' ? 4 : 12
  const dialCount = Math.max(0, Math.round(totalInbound * (0.55 + (entity.seed % 5) * 0.06)))
  const dialPerCap = Math.round((dialCount / staffFactor) * 10) / 10
  const keyAttendRate = Math.min(
    72,
    Math.round((38 + (entity.seed % 9) * 2.4 + tracking.bubbleRate * 0.35) * 10) / 10
  )
  return {
    dialCount,
    dialPerCap,
    bubbleRate: tracking.bubbleRate,
    deleteRate: tracking.deleteRate,
    keyAttendRate
  }
}

function trackingSliceMetrics(
  entity: StatEntity,
  inbound: number,
  kind: 'total' | 'fresh' | 'stock' | 'repeat'
): TrackingProcessSlice {
  const kindShift =
    kind === 'fresh' ? 1.08 : kind === 'stock' ? 0.82 : kind === 'repeat' ? 0.91 : 1
  const bubbleRate =
    Math.round(Math.min(42, (19 + (entity.seed % 7) * 2.2) * kindShift) * 10) / 10
  const bubbleCount = Math.max(0, Math.round((inbound * bubbleRate) / 100))
  const deleteCount = Math.max(
    0,
    Math.round(inbound * (0.12 + (entity.seed % 4) * 0.008) * (kind === 'stock' ? 1.15 : 1))
  )
  const deleteRate = inbound > 0 ? Math.round((deleteCount / inbound) * 1000) / 10 : 0
  return { inbound, bubbleCount, bubbleRate, deleteCount, deleteRate }
}

function buildDualBundle(
  entity: StatEntity,
  inboundBase: number,
  kind: 'fresh' | 'repeat',
  caliber: StatCaliber,
  termFactor: number,
  periodFactor: number
): ResourceMetricDualBundle {
  const dim = DIM_SCALE[entity.dimension as SalesDimension]
  const termInbound = Math.max(1, Math.round(inboundBase * dim * termFactor))
  const periodInbound = Math.max(1, Math.round(inboundBase * dim * periodFactor))
  return {
    termComplete: sliceMetrics(entity, termInbound, kind, caliber),
    period: sliceMetrics(entity, periodInbound, kind, caliber)
  }
}

function buildRow(
  entity: StatEntity,
  caliber: StatCaliber,
  termFactor: number,
  periodFactor: number,
  termName?: string
): DimensionStatRow {
  const dim = DIM_SCALE[entity.dimension as SalesDimension]
  /** 综合/库存/周期块仅随统计月份；期次因子只进 dual 的 termComplete */
  const periodInboundBase = Math.max(
    1,
    Math.round((3200 + entity.seed * 180) * dim * periodFactor)
  )
  const totalInbound = periodInboundBase
  const { fresh, repeat, stock } = inboundSplit(totalInbound)
  const centerName =
    CENTERS.find((item) => item.id === entity.centerId)?.name ?? ''
  const deptName =
    ENTITIES.find((item) => item.dimension === 'dept' && item.id === entity.deptId)?.name ?? ''
  const groupName =
    ENTITIES.find((item) => item.dimension === 'group' && item.id === entity.groupId)?.name ?? ''
  const teamName =
    ENTITIES.find((item) => item.dimension === 'team' && item.id === entity.teamId)?.name ?? ''
  const totalSlice = sliceMetrics(entity, totalInbound, 'total', caliber)
  const freshBundle = buildDualBundle(entity, fresh, 'fresh', caliber, termFactor, periodFactor)
  const stockSlice = sliceMetrics(entity, stock, 'stock', caliber)
  const repeatBundle = buildDualBundle(entity, repeat, 'repeat', caliber, termFactor, periodFactor)
  const freshPeriod = freshBundle.period
  const repeatPeriod = repeatBundle.period
  const totalDevelop =
    freshPeriod.developCount + stockSlice.developCount + repeatPeriod.developCount
  const totalRevenue = freshPeriod.revenue + stockSlice.revenue + repeatPeriod.revenue
  const freshInboundForRate = freshPeriod.inbound
  const adjustedTotal: typeof totalSlice = {
    ...totalSlice,
    developCount: totalDevelop,
    revenue: totalRevenue,
    developRate:
      freshInboundForRate > 0
        ? Math.round((totalDevelop / freshInboundForRate) * 1000) / 10
        : totalSlice.developRate,
    avgOrder: totalDevelop > 0 ? Math.round(totalRevenue / totalDevelop) : totalSlice.avgOrder,
    rValue:
      freshInboundForRate > 0
        ? Math.round(totalRevenue / freshInboundForRate)
        : totalSlice.rValue
  }
  const trackingTotal = trackingSliceMetrics(entity, totalInbound, 'total')
  return {
    id: entity.id,
    name: entity.name,
    ...(termName ? { termName } : {}),
    ...(entity.dimension === 'center' ? { centerName: entity.name } : { centerName }),
    deptName,
    groupName,
    teamName,
    total: adjustedTotal,
    fresh: freshBundle,
    stock: stockSlice,
    repeat: repeatBundle,
    tracking: {
      total: trackingTotal,
      fresh: trackingSliceMetrics(entity, fresh, 'fresh'),
      stock: trackingSliceMetrics(entity, stock, 'stock'),
      repeat: trackingSliceMetrics(entity, repeat, 'repeat')
    },
    processSummary: buildProcessSummary(entity, totalInbound, trackingTotal)
  }
}

function scaleCount(value: number, factor: number) {
  return Math.max(0, Math.round(value * factor))
}

function scaleSlice(slice: ResourceMetricSlice, factor: number): ResourceMetricSlice {
  const inbound = scaleCount(slice.inbound, factor)
  const developCount = scaleCount(slice.developCount, factor)
  const revenue = scaleCount(slice.revenue, factor)
  const deleteResource =
    slice.deleteResource == null ? null : scaleCount(slice.deleteResource, factor)
  return {
    inbound,
    developCount,
    revenue,
    developRate: slice.developRate,
    avgOrder: developCount > 0 ? Math.round(revenue / developCount) : slice.avgOrder,
    rValue: inbound > 0 ? Math.round(revenue / inbound) : slice.rValue,
    roi: slice.roi,
    deleteResource,
    deleteRate: slice.deleteRate,
    refundCount: slice.refundCount == null ? null : scaleCount(slice.refundCount, factor),
    refundAmount: slice.refundAmount == null ? null : scaleCount(slice.refundAmount, factor),
    refundRate: slice.refundRate,
    targetRValue: slice.targetRValue,
    cycleRValue: slice.cycleRValue
  }
}

function scaleTracking(slice: TrackingProcessSlice, factor: number): TrackingProcessSlice {
  const inbound = scaleCount(slice.inbound, factor)
  const bubbleCount = scaleCount(slice.bubbleCount, factor)
  const deleteCount = scaleCount(slice.deleteCount, factor)
  return {
    inbound,
    bubbleCount,
    bubbleRate: inbound > 0 ? Math.round((bubbleCount / inbound) * 1000) / 10 : slice.bubbleRate,
    deleteCount,
    deleteRate: inbound > 0 ? Math.round((deleteCount / inbound) * 1000) / 10 : slice.deleteRate
  }
}

function expandRowsByChannel(rows: DimensionStatRow[]): DimensionStatRow[] {
  return rows.flatMap((row) =>
    CHANNELS.map((channel) => {
      const factor = CHANNEL_FACTOR[channel.id] ?? 0.33
      return {
        ...row,
        id: `${row.id}_${channel.id}`,
        channelName: channel.name,
        total: scaleSlice(row.total, factor),
        fresh: {
          termComplete: scaleSlice(row.fresh.termComplete, factor),
          period: scaleSlice(row.fresh.period, factor)
        },
        stock: scaleSlice(row.stock, factor),
        repeat: {
          termComplete: scaleSlice(row.repeat.termComplete, factor),
          period: scaleSlice(row.repeat.period, factor)
        },
        tracking: {
          total: scaleTracking(row.tracking.total, factor),
          fresh: scaleTracking(row.tracking.fresh, factor),
          stock: scaleTracking(row.tracking.stock, factor),
          repeat: scaleTracking(row.tracking.repeat, factor)
        },
        processSummary: {
          ...row.processSummary,
          dialCount: scaleCount(row.processSummary.dialCount, factor)
        }
      }
    })
  )
}

function resolveTermName(query: DimensionStatQuery, entity: StatEntity): string | undefined {
  if (query.queryScope !== 'by_term') return undefined
  const selected = query.termId ? TERMS.find((item) => item.id === query.termId)?.name : undefined
  if (selected) return selected
  if (query.dimension === 'staff') {
    return TERMS[(entity.seed + entity.id.length) % TERMS.length]?.name
  }
  return TERMS[entity.seed % TERMS.length]?.name
}

function scopeText(query: DimensionStatQuery): string {
  const dept = ENTITIES.find((item) => item.id === query.deptId && item.dimension === 'dept')
  const group = ENTITIES.find((item) => item.id === query.groupId && item.dimension === 'group')
  const team = ENTITIES.find((item) => item.id === query.teamId && item.dimension === 'team')
  const staff = ENTITIES.find((item) => item.id === query.staffId && item.dimension === 'staff')
  const term = TERMS.find((item) => item.id === query.termId)
  const modeLabel = query.queryScope === 'by_term' ? '按期次统计' : '按月份统计'
  const monthPart = query.statMonth
    ? `统计月份 ${formatStatMonthCycleLabel(query.statMonth)}`
    : ''
  const termPart = query.queryScope === 'by_term' && term ? `期次 ${term.name}` : ''
  const statusLabels: Record<string, string> = {
    not_started: '尚未开课',
    in_class: '正在上课',
    completed: '已经完班'
  }
  const statusPart =
    query.queryScope === 'by_term' && query.termStatus
      ? `课程状态 ${statusLabels[query.termStatus] ?? query.termStatus}`
      : ''
  const channelPart = query.showChannelDimension ? '区分渠道' : ''
  const scopePart = [modeLabel, monthPart, termPart, statusPart, channelPart].filter(Boolean).join(' · ')
  const caliberHint =
    query.queryScope === 'by_term'
      ? '列表：期次名称 + 新/重复（完班|本月）+ 合并'
      : '列表：综合 + 新资源 + 库存 + 重复 + 合并'
  return [scopePart, caliberHint, dept?.name, group?.name, team?.name, staff?.name]
    .filter(Boolean)
    .join(' · ')
}

export function fetchDimensionStatOptionsMock() {
  const centers = [...CENTERS]
  const depts = ENTITIES.filter((item) => item.dimension === 'dept').map(
    ({ id, name, centerId }) => ({
      id,
      name,
      centerId
    })
  )
  const groups = ENTITIES.filter((item) => item.dimension === 'group').map(
    ({ id, name, centerId, deptId }) => ({
      id,
      name,
      centerId,
      deptId
    })
  )
  const teams = ENTITIES.filter((item) => item.dimension === 'team').map(
    ({ id, name, centerId, deptId, groupId }) => ({
      id,
      name,
      centerId,
      deptId,
      groupId
    })
  )
  const staffs = ENTITIES.filter((item) => item.dimension === 'staff').map(
    ({ id, name, centerId, deptId, groupId, teamId }) => ({
      id,
      name,
      centerId,
      deptId,
      groupId,
      teamId
    })
  )
  return { terms: TERMS, channels: CHANNELS, centers, depts, groups, teams, staffs }
}

export function listScopedOrgNamesMock(filter: PageStatFilter) {
  const base = { ...filter, page: 1, pageSize: 1 }
  const pick = (dimension: SalesDimension) =>
    ENTITIES.filter(
      (item) => item.dimension === dimension && inScope(item, { ...base, dimension })
    ).map((item) => item.name)
  return {
    center: pick('center'),
    dept: pick('dept'),
    group: pick('group'),
    team: pick('team'),
    staff: pick('staff')
  }
}

function sortValue(row: DimensionStatRow, prop: string): string | number {
  const current = prop.split('.').reduce<unknown>((value, key) => {
    if (value == null || typeof value !== 'object') return undefined
    return (value as Record<string, unknown>)[key]
  }, row as unknown)
  if (typeof current === 'number') return current
  return String(current ?? '')
}

function sortRows(rows: DimensionStatRow[], prop?: string | null, order?: string | null) {
  if (!prop || (order !== 'asc' && order !== 'desc')) return rows
  const direction = order === 'asc' ? 1 : -1
  return [...rows].sort((left, right) => {
    const leftValue = sortValue(left, prop)
    const rightValue = sortValue(right, prop)
    if (typeof leftValue === 'number' && typeof rightValue === 'number') {
      return (leftValue - rightValue) * direction
    }
    return String(leftValue).localeCompare(String(rightValue), 'zh') * direction
  })
}

export function fetchDimensionStatsMock(query: DimensionStatQuery): DimensionStatResult {
  const termFactor = query.termId ? (TERM_FACTOR[query.termId] ?? 0.35) : 0.85
  const periodFactor = dayFactor(query.startDate, query.endDate)
  const caliber = query.statCaliber || 'current_month'
  let rows = sortRows(
    ENTITIES.filter(
      (item): item is StatEntity & { dimension: SalesDimension } =>
        (item.dimension === 'center' ||
          item.dimension === 'dept' ||
          item.dimension === 'group' ||
          item.dimension === 'team' ||
          item.dimension === 'staff') &&
        item.dimension === query.dimension &&
        inScope(item, query)
    ).map((item) =>
      buildRow(item, caliber, termFactor, periodFactor, resolveTermName(query, item))
    ),
    query.sortProp,
    query.sortOrder
  )
  if (query.showChannelDimension) {
    rows = expandRowsByChannel(rows)
  }
  const start = (query.page - 1) * query.pageSize
  return {
    list: rows.slice(start, start + query.pageSize),
    total: rows.length,
    scopeText: scopeText(query)
  }
}
