/**
 * 新购销售看板（进线）API
 */

import {
  fetchNpbBoardMock,
  fetchNpbDeptOptionsMock,
  fetchNpbPeriodOptionsMock,
  fetchNpbSalesOptionsMock,
  getDefaultPeriodId
} from '@/mock/new-purchase-board'
import type {
  NpbBoardData,
  NpbDictItem,
  NpbPeriodOption,
  NpbQuery,
  RankDimension
} from '@/types/new-purchase-board'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

function mockResponse<T>(data: T) {
  return new Promise<{ code: number; data: T; message: string }>((resolve) => {
    setTimeout(() => resolve({ code: 200, data, message: 'success' }), 300)
  })
}

/**
 * 获取期次下拉选项
 */
export function fetchNpbPeriodOptions() {
  if (USE_MOCK) return mockResponse(fetchNpbPeriodOptionsMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 获取默认期次 ID（进线中、进线开始时间降序第一条）
 */
export function fetchNpbDefaultPeriodId() {
  if (USE_MOCK) return mockResponse(getDefaultPeriodId())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 获取服务部门选项
 */
export function fetchNpbDeptOptions() {
  if (USE_MOCK) return mockResponse(fetchNpbDeptOptionsMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 获取销售姓名选项
 * @param deptId 可选，按部门过滤
 */
export function fetchNpbSalesOptions(deptId?: string) {
  if (USE_MOCK) return mockResponse(fetchNpbSalesOptionsMock(deptId))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 查询新购销售看板整包数据
 * @param query 筛选条件
 * @param dimension 排行榜维度：员工 / 小组
 */
export function fetchNpbBoard(query: NpbQuery, dimension: RankDimension = 'employee') {
  if (USE_MOCK) return mockResponse<NpbBoardData>(fetchNpbBoardMock(query, dimension))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

export type { NpbBoardData, NpbDictItem, NpbPeriodOption, NpbQuery, RankDimension }
