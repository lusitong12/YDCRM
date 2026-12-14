/**
 * 销售数据中心 · 个人/领导仪表盘 API
 */

import {
  fetchBehaviorStarMock,
  fetchDashboardPeriodOptionsMock,
  fetchLeaderDashboardMock,
  fetchPersonalDashboardMock
} from '@/mock/sales-dashboard'
import type {
  BehaviorStarDetail,
  DashboardPeriodOption,
  LeaderDashboardData,
  LeaderDashboardQuery,
  PersonalDashboardData,
  PersonalDashboardQuery
} from '@/types/sales-dashboard'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

function mockResponse<T>(data: T) {
  return new Promise<{ code: number; data: T; message: string }>((resolve) => {
    setTimeout(() => resolve({ code: 200, data, message: 'success' }), 300)
  })
}

/**
 * 仪表盘期次下拉
 */
export function fetchDashboardPeriodOptions() {
  if (USE_MOCK) return mockResponse(fetchDashboardPeriodOptionsMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 个人仪表盘聚合数据
 * @param query 周期与期次
 */
export function fetchPersonalDashboard(query: PersonalDashboardQuery) {
  if (USE_MOCK) return mockResponse(fetchPersonalDashboardMock(query))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 领导仪表盘聚合数据
 * @param query 周期、组织维与组织节点
 */
export function fetchLeaderDashboard(query: LeaderDashboardQuery) {
  if (USE_MOCK) return mockResponse(fetchLeaderDashboardMock(query))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 客户行为星空轨迹
 * @param customerId 客户 ID
 */
export function fetchBehaviorStar(customerId: string) {
  if (USE_MOCK) return mockResponse(fetchBehaviorStarMock(customerId))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

export type {
  BehaviorStarDetail,
  DashboardPeriodOption,
  LeaderDashboardData,
  PersonalDashboardData
}
