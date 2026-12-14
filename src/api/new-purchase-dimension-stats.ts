/**
 * 新购销售看板 · 维度统计 API
 */

import {
  fetchDimensionStatOptionsMock,
  fetchDimensionStatsMock,
  listScopedOrgNamesMock
} from '@/mock/new-purchase-dimension-stats'
import type {
  DimensionStatOptions,
  DimensionStatQuery,
  DimensionStatResult,
  PageStatFilter
} from '@/types/new-purchase-dimension-stats'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

function mockResponse<T>(data: T) {
  return new Promise<{ code: number; data: T; message: string }>((resolve) => {
    setTimeout(() => resolve({ code: 200, data, message: 'success' }), 300)
  })
}

/**
 * 页面筛选的期次、部门、员工选项
 */
export function fetchDimensionStatOptions() {
  if (USE_MOCK) return mockResponse<DimensionStatOptions>(fetchDimensionStatOptionsMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 按部门 / 组 / 小组 / 员工查询接量与资源
 * @param query 维度、统计日期、部门、员工、期次、资源类型、排序与分页
 */
export function fetchDimensionStats(query: DimensionStatQuery) {
  if (USE_MOCK) return mockResponse<DimensionStatResult>(fetchDimensionStatsMock(query))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 当前页面筛选下的部门、组、小组、员工名称
 * @param filter 统计日期、部门、员工、期次
 */
export function listScopedOrgNames(filter: PageStatFilter) {
  if (USE_MOCK) return listScopedOrgNamesMock(filter)
  return {
    dept: [] as string[],
    group: [] as string[],
    team: [] as string[],
    staff: [] as string[]
  }
}
