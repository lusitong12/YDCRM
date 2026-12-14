import { fetchDimensionStatOptionsMock } from '@/mock/new-purchase-dimension-stats'
import type { SalesDimension } from '@/types/new-purchase-dimension-stats'
import type {
  UpgradeDimensionStatQuery,
  UpgradeDimensionStatResult,
  UpgradeDimensionStatRow
} from '@/types/upgrade-dimension-stats'
import type { UpgradeBoardFilter } from '@/types/upgrade-dashboard'

const DIM_LABEL: Record<SalesDimension, string> = {
  center: '中心',
  dept: '部门',
  group: '组',
  team: '小组',
  staff: '员工'
}

function seed(id: string): number {
  let h = 0
  for (let i = 0; i < id.length; i += 1) h = (h * 31 + id.charCodeAt(i)) % 997
  return h
}

function inOrgScope(
  item: {
    id: string
    centerId?: string
    deptId?: string
    groupId?: string
    teamId?: string
  },
  filter: UpgradeBoardFilter
): boolean {
  if (filter.centerId && item.centerId !== filter.centerId) return false
  if (filter.deptId && item.deptId !== filter.deptId) return false
  if (filter.groupId && item.groupId !== filter.groupId) return false
  if (filter.teamId && item.teamId !== filter.teamId) return false
  if (filter.staffId && item.id !== filter.staffId) return false
  return true
}

function resolveNames(id: string, dimension: SalesDimension) {
  const { centers, depts, groups, teams, staffs } = fetchDimensionStatOptionsMock()
  const center = centers.find((c) => c.id === id)
  if (dimension === 'center' && center) {
    return { name: center.name, centerName: center.name, deptName: '—', groupName: '—', teamName: '—' }
  }
  const dept = depts.find((d) => d.id === id)
  if (dimension === 'dept' && dept) {
    const cn = centers.find((c) => c.id === dept.centerId)?.name ?? '—'
    return { name: dept.name, centerName: cn, deptName: dept.name, groupName: '—', teamName: '—' }
  }
  const group = groups.find((g) => g.id === id)
  if (dimension === 'group' && group) {
    const cn = centers.find((c) => c.id === group.centerId)?.name ?? '—'
    const dn = depts.find((d) => d.id === group.deptId)?.name ?? '—'
    return { name: group.name, centerName: cn, deptName: dn, groupName: group.name, teamName: '—' }
  }
  const team = teams.find((t) => t.id === id)
  if (dimension === 'team' && team) {
    const cn = centers.find((c) => c.id === team.centerId)?.name ?? '—'
    const dn = depts.find((d) => d.id === team.deptId)?.name ?? '—'
    const gn = groups.find((g) => g.id === team.groupId)?.name ?? '—'
    return { name: team.name, centerName: cn, deptName: dn, groupName: gn, teamName: team.name }
  }
  const staff = staffs.find((s) => s.id === id)
  if (dimension === 'staff' && staff) {
    const cn = centers.find((c) => c.id === staff.centerId)?.name ?? '—'
    const dn = depts.find((d) => d.id === staff.deptId)?.name ?? '—'
    const gn = groups.find((g) => g.id === staff.groupId)?.name ?? '—'
    const tn = teams.find((t) => t.id === staff.teamId)?.name ?? '—'
    return { name: staff.name, centerName: cn, deptName: dn, groupName: gn, teamName: tn }
  }
  return { name: id, centerName: '—', deptName: '—', groupName: '—', teamName: '—' }
}

function buildRow(id: string, dimension: SalesDimension, filter: UpgradeBoardFilter): UpgradeDimensionStatRow {
  const s = seed(id + filter.classStatus)
  const names = resolveNames(id, dimension)
  const scale =
    dimension === 'center' ? 1.8 : dimension === 'dept' ? 1 : dimension === 'group' ? 0.42 : dimension === 'team' ? 0.2 : 0.08
  const statusShift = filter.classStatus === '售卖期' ? 1.05 : filter.classStatus === '理念期' ? 0.92 : 1
  return {
    id,
    ...names,
    classCount: Math.max(1, Math.round((2 + (s % 4)) * scale)),
    currentResource: Math.round((180 + (s % 90)) * scale * statusShift),
    targetRate: Number((72 + (s % 22) * 0.4).toFixed(1)),
    conceptAttendRate: Number((58 + (s % 18)).toFixed(1)),
    sellLessonOpenRate: Number((12 + (s % 14) * 0.6).toFixed(1)),
    attendStreak7Rate: Number((20 + (s % 25)).toFixed(1)),
    upgradeDealCount: Math.max(0, Math.round((8 + (s % 12)) * scale))
  }
}

function listIds(dimension: SalesDimension, filter: UpgradeBoardFilter): string[] {
  const { centers, depts, groups, teams, staffs } = fetchDimensionStatOptionsMock()
  if (dimension === 'center') {
    return centers.filter((c) => inOrgScope({ ...c, deptId: '', groupId: '', teamId: '' }, filter)).map((c) => c.id)
  }
  if (dimension === 'dept') {
    return depts.filter((d) => inOrgScope(d, filter)).map((d) => d.id)
  }
  if (dimension === 'group') {
    return groups.filter((g) => inOrgScope(g, filter)).map((g) => g.id)
  }
  if (dimension === 'team') {
    return teams.filter((t) => inOrgScope(t, filter)).map((t) => t.id)
  }
  return staffs.filter((s) => inOrgScope(s, filter)).map((s) => s.id)
}

function buildScopeText(query: UpgradeDimensionStatQuery): string {
  const parts: string[] = [`看数维度：${DIM_LABEL[query.dimension]}`]
  if (query.sellRangeStart && query.sellRangeEnd) {
    parts.push(`售卖周期 ${query.sellRangeStart}～${query.sellRangeEnd}`)
  }
  if (query.classStatus !== '全部') parts.push(`班状态 ${query.classStatus}`)
  return parts.join(' · ')
}

export function fetchUpgradeDimensionStatsMock(query: UpgradeDimensionStatQuery): UpgradeDimensionStatResult {
  const ids = listIds(query.dimension, query)
  const rows = ids.map((id) => buildRow(id, query.dimension, query))
  const start = (query.page - 1) * query.pageSize
  const list = rows.slice(start, start + query.pageSize)
  return {
    list,
    total: rows.length,
    scopeText: buildScopeText(query)
  }
}

/** 解析当前筛选下员工/部门名称，供看板模块缩 Scope */
export function resolveUpgradeOrgNames(filter: UpgradeBoardFilter) {
  const { depts, staffs } = fetchDimensionStatOptionsMock()
  const deptName = filter.deptId ? depts.find((d) => d.id === filter.deptId)?.name : null
  const staffName = filter.staffId ? staffs.find((s) => s.id === filter.staffId)?.name : null
  return { deptName, staffName }
}