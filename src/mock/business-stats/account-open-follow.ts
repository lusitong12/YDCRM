/**
 * 业务统计 / 开户跟进数据统计 Mock
 * 一人一天一行；日期区间内数字按天变化
 */

import type {
  AccountOpenFollowItem,
  AccountOpenFollowQuery,
  PageResult,
  WorkDeptNode
} from '@/types/business-stats'
import { workDeptTree } from './work-execution'

const LAST_UPDATE = '2026-09-03 09:00:00'

const STAT_DATES = [
  '2026-08-28',
  '2026-08-29',
  '2026-08-30',
  '2026-08-31',
  '2026-09-01',
  '2026-09-02',
  '2026-09-03'
]

interface StaffSeed {
  staffName: string
  deptName: string
  deptId: number
  initRotate: number
  initOpenNormal: number
  initOpenPt: number
  rotate: number[]
  calls: number[]
  openNormal: number[]
  openPt: number[]
  expected: number[]
  advance: number[]
}

const staffSeeds: StaffSeed[] = [
  {
    staffName: '周开户',
    deptName: '业务一部六组一小组',
    deptId: 1111,
    initRotate: 24,
    initOpenNormal: 12,
    initOpenPt: 4,
    rotate: [3, 5, 4, 6, 2, 5, 6],
    calls: [11, 15, 9, 16, 8, 14, 18],
    openNormal: [1, 2, 1, 2, 0, 2, 3],
    openPt: [0, 1, 0, 1, 0, 1, 1],
    expected: [1, 2, 1, 0, 2, 1, 2],
    advance: [2, 4, 3, 5, 1, 4, 5]
  },
  {
    staffName: '吴开户',
    deptName: '业务一部六组一小组',
    deptId: 1111,
    initRotate: 18,
    initOpenNormal: 8,
    initOpenPt: 2,
    rotate: [2, 3, 4, 1, 3, 4, 4],
    calls: [8, 10, 7, 6, 9, 11, 12],
    openNormal: [1, 1, 2, 0, 1, 2, 2],
    openPt: [0, 0, 1, 0, 0, 1, 0],
    expected: [0, 1, 1, 2, 0, 1, 1],
    advance: [1, 2, 3, 1, 2, 3, 3]
  },
  {
    staffName: '郑开户',
    deptName: '业务一部七组一小组',
    deptId: 1121,
    initRotate: 16,
    initOpenNormal: 6,
    initOpenPt: 5,
    rotate: [4, 2, 3, 5, 3, 2, 5],
    calls: [7, 8, 6, 10, 5, 8, 9],
    openNormal: [1, 0, 1, 2, 1, 0, 1],
    openPt: [1, 0, 1, 2, 0, 1, 2],
    expected: [2, 1, 0, 2, 1, 3, 3],
    advance: [2, 1, 2, 4, 2, 3, 4]
  },
  {
    staffName: '冯开户',
    deptName: '业务二部一组一小组',
    deptId: 1211,
    initRotate: 11,
    initOpenNormal: 4,
    initOpenPt: 3,
    rotate: [1, 2, 0, 3, 2, 3, 3],
    calls: [5, 6, 4, 8, 5, 6, 7],
    openNormal: [0, 1, 0, 1, 1, 1, 1],
    openPt: [1, 0, 0, 1, 0, 1, 1],
    expected: [0, 1, 0, 1, 0, 0, 0],
    advance: [1, 1, 0, 2, 1, 2, 2]
  }
]

function row(
  partial: Omit<AccountOpenFollowItem, 'todayOpenTotal' | 'totalOpenSum'>
): AccountOpenFollowItem {
  return {
    ...partial,
    todayOpenTotal: partial.todayOpenNormal + partial.todayOpenPt,
    totalOpenSum: partial.totalOpenNormal + partial.totalOpenPt
  }
}

function buildDailyList(): AccountOpenFollowItem[] {
  const rows: AccountOpenFollowItem[] = []
  let id = 1
  staffSeeds.forEach((staff) => {
    let totalRotate = staff.initRotate
    let totalOpenNormal = staff.initOpenNormal
    let totalOpenPt = staff.initOpenPt
    STAT_DATES.forEach((statDate, index) => {
      totalRotate += staff.rotate[index]
      totalOpenNormal += staff.openNormal[index]
      totalOpenPt += staff.openPt[index]
      rows.push(
        row({
          id: id++,
          statDate,
          staffName: staff.staffName,
          deptName: staff.deptName,
          deptId: staff.deptId,
          todayRotateNew: staff.rotate[index],
          totalRotateNew: totalRotate,
          todayEffectiveCalls: staff.calls[index],
          todayOpenNormal: staff.openNormal[index],
          todayOpenPt: staff.openPt[index],
          tomorrowExpectedOpen: staff.expected[index],
          totalOpenNormal,
          totalOpenPt,
          todayEffectiveAdvance: staff.advance[index]
        })
      )
    })
  })
  return rows
}

const list = buildDailyList()

export const ACCOUNT_OPEN_STAT_TODAY = STAT_DATES[STAT_DATES.length - 1]
export const ACCOUNT_OPEN_STAT_START = STAT_DATES[0]

function collectDeptIds(node: WorkDeptNode): number[] {
  const ids = [node.id]
  node.children?.forEach((child) => ids.push(...collectDeptIds(child)))
  return ids
}

function findDeptSubtreeIds(nodes: WorkDeptNode[], deptId: number): number[] | null {
  for (const node of nodes) {
    if (node.id === deptId) return collectDeptIds(node)
    if (node.children) {
      const found = findDeptSubtreeIds(node.children, deptId)
      if (found) return found
    }
  }
  return null
}

function paginate(
  rows: AccountOpenFollowItem[],
  page: number,
  pageSize: number
): PageResult<AccountOpenFollowItem> {
  const start = (page - 1) * pageSize
  return {
    list: rows.slice(start, start + pageSize),
    total: rows.length,
    lastUpdateTime: LAST_UPDATE
  }
}

function filterFollowRows(params: AccountOpenFollowQuery): AccountOpenFollowItem[] {
  let rows = [...list]
  if (params.dateStart) {
    rows = rows.filter((item) => item.statDate >= params.dateStart!)
  }
  if (params.dateEnd) {
    rows = rows.filter((item) => item.statDate <= params.dateEnd!)
  }
  if (params.salesName) {
    rows = rows.filter((item) => item.staffName.includes(params.salesName!))
  }
  if (params.deptId) {
    const ids = findDeptSubtreeIds(workDeptTree, Number(params.deptId))
    if (ids) rows = rows.filter((item) => ids.includes(item.deptId))
  }
  return rows
}

function sortFollowRows(rows: AccountOpenFollowItem[]) {
  rows.sort((a, b) => {
    if (a.statDate !== b.statDate) return b.statDate.localeCompare(a.statDate)
    if (a.deptName !== b.deptName) return a.deptName.localeCompare(b.deptName, 'zh-CN')
    return a.staffName.localeCompare(b.staffName, 'zh-CN')
  })
}

function sumField(rows: AccountOpenFollowItem[], key: keyof AccountOpenFollowItem): number {
  return rows.reduce((n, item) => n + Number(item[key] || 0), 0)
}

function latestRowByStaff(rows: AccountOpenFollowItem[]): AccountOpenFollowItem[] {
  const map = new Map<string, AccountOpenFollowItem>()
  rows.forEach((row) => {
    const prev = map.get(row.staffName)
    if (!prev || row.statDate > prev.statDate) map.set(row.staffName, row)
  })
  return [...map.values()]
}

export interface AccountOpenFollowDeptAgg {
  deptId: number
  deptName: string
  todayOpenTotal: number
  totalOpenSum: number
}

export interface AccountOpenFollowStaffAgg {
  staffName: string
  deptId: number
  deptName: string
  todayOpenTotal: number
  totalOpenSum: number
}

export interface AccountOpenFollowSummary {
  todayOpenNormal: number
  todayOpenPt: number
  todayOpenTotal: number
  tomorrowExpectedOpen: number
  totalOpenNormal: number
  totalOpenPt: number
  totalOpenSum: number
  todayRotateNew: number
  totalRotateNew: number
  todayEffectiveCalls: number
  todayEffectiveAdvance: number
  /** 筛选日期内每日开户合计（非累计存量） */
  periodOpenNormal: number
  periodOpenPt: number
  periodOpenTotal: number
  byDept: AccountOpenFollowDeptAgg[]
  byStaff: AccountOpenFollowStaffAgg[]
}

/** 查询开户跟进数据统计 */
export function queryAccountOpenFollowMock(
  params: AccountOpenFollowQuery
): PageResult<AccountOpenFollowItem> {
  const rows = filterFollowRows(params)
  sortFollowRows(rows)
  return paginate(rows, params.page, params.pageSize)
}

/** 按筛选条件汇总开户跟进指标（仪表盘） */
export function summarizeAccountOpenFollowMock(params: {
  dateStart?: string
  dateEnd?: string
  salesName?: string
  deptId?: number
}): AccountOpenFollowSummary {
  const query: AccountOpenFollowQuery = {
    page: 1,
    pageSize: 9999,
    dateStart: params.dateStart,
    dateEnd: params.dateEnd,
    salesName: params.salesName,
    deptId: params.deptId
  }
  const rows = filterFollowRows(query)
  const end = params.dateEnd || ACCOUNT_OPEN_STAT_TODAY
  const todayRows = rows.filter((item) => item.statDate === end)
  const latest = latestRowByStaff(rows)
  const byDeptMap = new Map<number, AccountOpenFollowDeptAgg>()
  todayRows.forEach((item) => {
    const current = byDeptMap.get(item.deptId) || {
      deptId: item.deptId,
      deptName: item.deptName,
      todayOpenTotal: 0,
      totalOpenSum: 0
    }
    current.todayOpenTotal += item.todayOpenTotal
    byDeptMap.set(item.deptId, current)
  })
  latest.forEach((item) => {
    const current = byDeptMap.get(item.deptId) || {
      deptId: item.deptId,
      deptName: item.deptName,
      todayOpenTotal: 0,
      totalOpenSum: 0
    }
    current.totalOpenSum += item.totalOpenSum
    byDeptMap.set(item.deptId, current)
  })
  const byStaff = latestRowByStaff(todayRows.length ? todayRows : latest)
    .map((item) => ({
      staffName: item.staffName,
      deptId: item.deptId,
      deptName: item.deptName,
      todayOpenTotal: item.todayOpenTotal,
      totalOpenSum: item.totalOpenSum
    }))
    .sort((a, b) => b.todayOpenTotal - a.todayOpenTotal)
  return {
    todayOpenNormal: sumField(todayRows, 'todayOpenNormal'),
    todayOpenPt: sumField(todayRows, 'todayOpenPt'),
    todayOpenTotal: sumField(todayRows, 'todayOpenTotal'),
    tomorrowExpectedOpen: sumField(todayRows, 'tomorrowExpectedOpen'),
    totalOpenNormal: sumField(latest, 'totalOpenNormal'),
    totalOpenPt: sumField(latest, 'totalOpenPt'),
    totalOpenSum: sumField(latest, 'totalOpenSum'),
    todayRotateNew: sumField(todayRows, 'todayRotateNew'),
    totalRotateNew: sumField(latest, 'totalRotateNew'),
    todayEffectiveCalls: sumField(todayRows, 'todayEffectiveCalls'),
    todayEffectiveAdvance: sumField(todayRows, 'todayEffectiveAdvance'),
    periodOpenNormal: sumField(rows, 'todayOpenNormal'),
    periodOpenPt: sumField(rows, 'todayOpenPt'),
    periodOpenTotal: sumField(rows, 'todayOpenTotal'),
    byDept: [...byDeptMap.values()].sort((a, b) => b.todayOpenTotal - a.todayOpenTotal),
    byStaff
  }
}
