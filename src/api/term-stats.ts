/**
 * 期次统计 API（销售统计，非建班排课）
 */

import type { TermStatsQuery } from '@/types/term-stats'
import * as mock from '@/mock/term-stats'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

function mockResponse<T>(data: T) {
  return new Promise<{ code: number; data: T; message: string }>((resolve) => {
    setTimeout(() => resolve({ code: 200, data, message: 'success' }), 220)
  })
}

function runMock<T>(fn: () => T) {
  try {
    return mockResponse(fn())
  } catch (error) {
    return Promise.reject(error)
  }
}

/** 期次统计列表（我的期次 / 组织期次统计） */
export function fetchTermStatsList(params: TermStatsQuery) {
  if (USE_MOCK) return runMock(() => mock.getTermStatsListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 部门选项 */
export function fetchTermStatsDeptOptions() {
  if (USE_MOCK) return runMock(() => mock.getDeptOptionsMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 员工选项 */
export function fetchTermStatsStaffOptions() {
  if (USE_MOCK) return runMock(() => mock.getStaffOptionsMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 课程监测详情 */
export function fetchTermMonitorDetail(termId: number) {
  if (USE_MOCK) return runMock(() => mock.getMonitorDetailMock(termId))
  return Promise.reject(new Error('请开启 Mock 模式'))
}
