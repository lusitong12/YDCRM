/**
 * 理念/售卖工作执行数据统计 Mock（PRD V1.2.1.2）
 */

import type {
  ConceptWorkItem,
  ConceptWorkMetrics,
  PageResult,
  SalesWorkItem,
  SalesWorkMetrics,
  WorkClassOption,
  WorkDeptNode,
  WorkExecutionQuery,
  WorkStatDimension
} from '@/types/business-stats'
import { conceptMetrics, salesMetrics } from './work-execution-metrics'
import { conceptSeed, salesSeed } from './work-execution-seed'

export const WORK_LAST_UPDATE = '2026-08-13 11:00:00'

export const workClassOptions: WorkClassOption[] = [
  { name: '量化三星2班（新购）', conceptLessonCount: 3 },
  { name: '六星服务A班（升级）', conceptLessonCount: 2 },
  { name: '八星实战追踪班（新购）', conceptLessonCount: 4 }
]

export const workDeptTree: WorkDeptNode[] = [
  {
    id: 1,
    label: '营销中心',
    children: [
      {
        id: 11,
        label: '业务一部',
        children: [
          {
            id: 111,
            label: '业务一部六组',
            children: [{ id: 1111, label: '业务一部六组一小组' }]
          },
          {
            id: 112,
            label: '业务一部七组',
            children: [{ id: 1121, label: '业务一部七组一小组' }]
          }
        ]
      },
      {
        id: 12,
        label: '业务二部',
        children: [
          {
            id: 121,
            label: '业务二部一组',
            children: [{ id: 1211, label: '业务二部一组一小组' }]
          }
        ]
      }
    ]
  }
]


function collectDeptIds(node: WorkDeptNode): number[] {
  const ids = [node.id]
  node.children?.forEach((c) => ids.push(...collectDeptIds(c)))
  return ids
}

function findDeptSubtreeIds(root: WorkDeptNode[], deptId: number): number[] | null {
  for (const node of root) {
    if (node.id === deptId) return collectDeptIds(node)
    if (node.children) {
      const hit = findDeptSubtreeIds(node.children, deptId)
      if (hit) return hit
    }
  }
  return null
}

function filterByCommon<T extends ConceptWorkItem | SalesWorkItem>(
  list: T[],
  params: WorkExecutionQuery
): T[] {
  return list.filter((row) => {
    if (params.dateStart && row.statDate < params.dateStart) return false
    if (params.dateEnd && row.statDate > params.dateEnd) return false
    if (params.salesName && !row.salesName.includes(params.salesName)) return false
    if (params.className && row.className !== params.className) return false
    if (params.classNames?.length && !params.classNames.includes(row.className)) return false
    if (params.deptId) {
      const ids = findDeptSubtreeIds(workDeptTree, Number(params.deptId))
      if (ids && !ids.includes(row.deptId)) return false
    }
    return true
  })
}

function sumConceptMetrics(items: ConceptWorkMetrics[], base: number): ConceptWorkMetrics {
  const len = Math.max(...items.map((m) => m.viewConceptCounts.length), 0)
  const views = Array.from({ length: len }, (_, i) =>
    items.reduce((s, m) => s + (m.viewConceptCounts[i] || 0), 0)
  )
  const wechatCount = items.reduce((s, m) => s + m.wechatCount, 0)
  const accountCount = items.reduce((s, m) => s + m.accountCount, 0)
  const todayFirstConcept = items.reduce((s, m) => s + m.todayFirstConcept, 0)
  const totalFirstConcept = items.reduce((s, m) => s + m.totalFirstConcept, 0)
  const todaySecondConcept = items.reduce((s, m) => s + m.todaySecondConcept, 0)
  const totalSecondConcept = items.reduce((s, m) => s + m.totalSecondConcept, 0)
  return conceptMetrics(base, views, {
    wechatCount,
    accountCount,
    todayFirstConcept,
    totalFirstConcept,
    todaySecondConcept,
    totalSecondConcept
  })
}

function sumSalesMetrics(items: SalesWorkMetrics[], base: number): SalesWorkMetrics {
  return salesMetrics(base, {
    todayQuoteCount: items.reduce((s, m) => s + m.todayQuoteCount, 0),
    roundQuoteCount: items.reduce((s, m) => s + m.roundQuoteCount, 0),
    todayOrderCount: items.reduce((s, m) => s + m.todayOrderCount, 0),
    totalOrderCount: items.reduce((s, m) => s + m.totalOrderCount, 0),
    todayPerformance: items.reduce((s, m) => s + m.todayPerformance, 0),
    totalPerformance: items.reduce((s, m) => s + m.totalPerformance, 0),
    intentCustomerCount: items.reduce((s, m) => s + m.intentCustomerCount, 0)
  })
}

function groupKey(row: ConceptWorkItem | SalesWorkItem, dim: WorkStatDimension): string {
  if (dim === 'level1') return `${row.statDate}|${row.deptL1}`
  if (dim === 'level2') return `${row.statDate}|${row.deptL1}|${row.deptL2}`
  if (dim === 'level3') return `${row.statDate}|${row.deptL1}|${row.deptL2}|${row.deptL3}`
  if (dim === 'level4') {
    return `${row.statDate}|${row.deptL1}|${row.deptL2}|${row.deptL3}|${row.deptL4}`
  }
  return `${row.statDate}|${row.salesId}`
}

function aggregateConcept(list: ConceptWorkItem[], dim: WorkStatDimension): ConceptWorkItem[] {
  if (dim === 'employee') return list
  const map = new Map<string, ConceptWorkItem[]>()
  list.forEach((row) => {
    const key = groupKey(row, dim)
    const arr = map.get(key) || []
    arr.push(row)
    map.set(key, arr)
  })
  return Array.from(map.values()).map((rows, idx) => {
    const first = rows[0]
    const totalResource = rows.reduce((s, r) => s + r.totalResource, 0)
    const currentResource = rows.reduce((s, r) => s + r.currentResource, 0)
    const stockResource = rows.reduce((s, r) => s + r.stockResource, 0)
    return {
      ...first,
      id: idx + 1,
      salesName: '',
      salesId: 0,
      deptL2: dim === 'level1' ? '' : first.deptL2,
      deptL3: dim === 'level1' || dim === 'level2' ? '' : first.deptL3,
      deptL4: dim === 'level4' ? first.deptL4 : '',
      totalResource,
      currentResource,
      stockResource,
      metricsAll: sumConceptMetrics(
        rows.map((r) => r.metricsAll),
        totalResource
      ),
      metricsCurrent: sumConceptMetrics(
        rows.map((r) => r.metricsCurrent),
        currentResource
      ),
      metricsStock: sumConceptMetrics(
        rows.map((r) => r.metricsStock),
        stockResource
      )
    }
  })
}

function aggregateSales(list: SalesWorkItem[], dim: WorkStatDimension): SalesWorkItem[] {
  if (dim === 'employee') return list
  const map = new Map<string, SalesWorkItem[]>()
  list.forEach((row) => {
    const key = groupKey(row, dim)
    const arr = map.get(key) || []
    arr.push(row)
    map.set(key, arr)
  })
  return Array.from(map.values()).map((rows, idx) => {
    const first = rows[0]
    const totalResource = rows.reduce((s, r) => s + r.totalResource, 0)
    const currentResource = rows.reduce((s, r) => s + r.currentResource, 0)
    const stockResource = rows.reduce((s, r) => s + r.stockResource, 0)
    return {
      ...first,
      id: idx + 1,
      salesName: '',
      salesId: 0,
      deptL2: dim === 'level1' ? '' : first.deptL2,
      deptL3: dim === 'level1' || dim === 'level2' ? '' : first.deptL3,
      deptL4: dim === 'level4' ? first.deptL4 : '',
      totalResource,
      currentResource,
      stockResource,
      metricsAll: sumSalesMetrics(
        rows.map((r) => r.metricsAll),
        totalResource
      ),
      metricsCurrent: sumSalesMetrics(
        rows.map((r) => r.metricsCurrent),
        currentResource
      ),
      metricsStock: sumSalesMetrics(
        rows.map((r) => r.metricsStock),
        stockResource
      )
    }
  })
}

function sortRows<T extends ConceptWorkItem | SalesWorkItem>(list: T[]): T[] {
  return [...list].sort((a, b) => {
    if (a.statDate !== b.statDate) return a.statDate < b.statDate ? 1 : -1
    if (a.deptId !== b.deptId) return b.deptId - a.deptId
    return b.salesId - a.salesId
  })
}

function paginate<T>(list: T[], page: number, pageSize: number): PageResult<T> {
  const p = Number(page) || 1
  const size = Number(pageSize) || 20
  const start = (p - 1) * size
  return {
    list: list.slice(start, start + size),
    total: list.length,
    lastUpdateTime: WORK_LAST_UPDATE
  }
}

export function getWorkClassOptionsMock() {
  return workClassOptions
}

export function getWorkDeptTreeMock() {
  return workDeptTree
}

export function getConceptLessonCountMock(className?: string) {
  if (!className) return 0
  return workClassOptions.find((c) => c.name === className)?.conceptLessonCount || 0
}

export function queryConceptWorkMock(params: WorkExecutionQuery): PageResult<ConceptWorkItem> {
  const dim = (params.dimension || 'employee') as WorkStatDimension
  let list = filterByCommon(conceptSeed, params)
  list = aggregateConcept(list, dim)
  list = sortRows(list)
  return paginate(list, params.page, params.pageSize)
}

export function querySalesWorkMock(params: WorkExecutionQuery): PageResult<SalesWorkItem> {
  const dim = (params.dimension || 'employee') as WorkStatDimension
  let list = filterByCommon(salesSeed, params)
  list = aggregateSales(list, dim)
  list = sortRows(list)
  return paginate(list, params.page, params.pageSize)
}

