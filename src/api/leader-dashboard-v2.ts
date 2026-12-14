import request from '@/utils/http'
import {
  confirmLeaderDashboardV2Mock,
  fetchLeaderDashboardV2Mock,
  fetchLeaderDashboardV2OptionsMock
} from '@/mock/leader-dashboard-v2'
import type {
  LeaderBoardV2ConfirmResult,
  LeaderBoardV2Data,
  LeaderBoardV2Options,
  LeaderBoardV2Query
} from '@/types/leader-dashboard-v2'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

function mockResponse<T>(data: T) {
  return new Promise<{ code: number; data: T; message: string }>((resolve) => {
    setTimeout(() => resolve({ code: 200, data, message: 'success' }), 300)
  })
}

/**
 * 领导数据看板 V2.0 管辖范围与部门选项
 * GET /sales-data-center/leader-dashboard-v2/options
 */
export function fetchLeaderDashboardV2Options() {
  if (USE_MOCK) return mockResponse<LeaderBoardV2Options>(fetchLeaderDashboardV2OptionsMock())
  return request.get<LeaderBoardV2Options>({
    url: '/sales-data-center/leader-dashboard-v2/options'
  })
}

/**
 * 领导数据看板 V2.0 例会汇总
 * GET /sales-data-center/leader-dashboard-v2/board
 */
export function fetchLeaderDashboardV2(query: LeaderBoardV2Query) {
  if (USE_MOCK) return mockResponse<LeaderBoardV2Data>(fetchLeaderDashboardV2Mock(query))
  return request.get<LeaderBoardV2Data>({
    url: '/sales-data-center/leader-dashboard-v2/board',
    params: query
  })
}

/**
 * 确认本周动作，只记确认，不改指标
 * POST /sales-data-center/leader-dashboard-v2/confirm
 */
export function confirmLeaderDashboardV2Actions(query: LeaderBoardV2Query) {
  if (USE_MOCK) return mockResponse<LeaderBoardV2ConfirmResult>(confirmLeaderDashboardV2Mock(query))
  return request.post<LeaderBoardV2ConfirmResult>({
    url: '/sales-data-center/leader-dashboard-v2/confirm',
    data: query
  })
}
