/**
 * 客响报表统计 API
 */

import {
  getCustomerReplyMetricsMock,
  getHandledMessageListMock,
  getPendingCustomerListMock,
  getPendingMessagesMock,
  handlePendingCustomersMock,
  getEmployeeReplyMetricsMock,
  getEmployeeStatListMock,
  getRankListMock,
  getTimeoutDistMock,
  getTrendChartMock,
  getTrendMetricsMock,
  getUrgeEffectMock,
  urgeEmployeesMock,
  kexiangDeptOptions,
  kexiangEmployeeOptions,
  kexiangPeriodOptions
} from '@/mock/kexiang-report'
import type {
  CustomerReplyMetrics,
  EmployeeReplyMetrics,
  EmployeeStatDimension,
  EmployeeStatRow,
  HandlePendingPayload,
  HandledMessageItem,
  KexiangFilterQuery,
  KexiangPageResult,
  PendingCustomerItem,
  PendingMessageItem,
  RankItem,
  TimeoutDistItem,
  TrendPoint,
  UrgeEffectItem
} from '@/types/kexiang-report'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

function mockResponse<T>(data: T) {
  return new Promise<{ code: number; data: T; message: string }>((resolve) => {
    setTimeout(() => resolve({ code: 200, data, message: 'success' }), 300)
  })
}

/**
 * 获取服务部门字典
 */
export function fetchKexiangDeptOptions() {
  if (USE_MOCK) return mockResponse(kexiangDeptOptions)
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 获取员工姓名字典
 */
export function fetchKexiangEmployeeOptions() {
  if (USE_MOCK) return mockResponse(kexiangEmployeeOptions)
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 获取期次名称字典
 */
export function fetchKexiangPeriodOptions() {
  if (USE_MOCK) return mockResponse(kexiangPeriodOptions)
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 客户回复明细 - 核心指标
 */
export function fetchCustomerReplyMetrics(params: KexiangFilterQuery) {
  if (USE_MOCK) return mockResponse(getCustomerReplyMetricsMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 客户回复明细 - 待处理列表
 */
export function fetchPendingCustomerList(
  params: KexiangFilterQuery & {
    page: number
    pageSize: number
    nickname?: string
    timeoutStatus?: string
  }
) {
  if (USE_MOCK) return mockResponse(getPendingCustomerListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 客户回复明细 - 待回复消息
 */
export function fetchPendingMessages(pendingId: number) {
  if (USE_MOCK) return mockResponse(getPendingMessagesMock(pendingId))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 客户回复明细 - 超时已处理列表
 */
export function fetchHandledMessageList(
  params: KexiangFilterQuery & { page: number; pageSize: number; nickname?: string }
) {
  if (USE_MOCK) return mockResponse(getHandledMessageListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 客户回复明细 - 处理 / 批量处理
 */
export function submitHandlePending(payload: HandlePendingPayload) {
  if (USE_MOCK) return mockResponse(handlePendingCustomersMock(payload))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 员工回复统计 - 核心指标
 */
export function fetchEmployeeReplyMetrics(params: KexiangFilterQuery) {
  if (USE_MOCK) return mockResponse(getEmployeeReplyMetricsMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 员工回复统计 - 列表
 */
export function fetchEmployeeStatList(
  params: KexiangFilterQuery & {
    dimension?: EmployeeStatDimension
    sortField?: string
    sortOrder?: 'asc' | 'desc'
  }
) {
  if (USE_MOCK) return mockResponse(getEmployeeStatListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 员工回复统计 - 催办 / 批量催办
 */
export function submitUrgeEmployees(employeeIds: string[]) {
  if (USE_MOCK) return mockResponse(urgeEmployeesMock(employeeIds))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 整体趋势分析 - 核心指标
 */
export function fetchTrendMetrics(params: KexiangFilterQuery) {
  if (USE_MOCK) return mockResponse(getTrendMetricsMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 整体趋势分析 - 趋势图数据
 */
export function fetchTrendChart(params: KexiangFilterQuery) {
  if (USE_MOCK) return mockResponse(getTrendChartMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 整体趋势分析 - 超时分布
 */
export function fetchTimeoutDist(
  params: KexiangFilterQuery & { dimension?: EmployeeStatDimension }
) {
  if (USE_MOCK) return mockResponse(getTimeoutDistMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 整体趋势分析 - 催办效果
 */
export function fetchUrgeEffect() {
  if (USE_MOCK) return mockResponse(getUrgeEffectMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 整体趋势分析 - 排行榜
 */
export function fetchRankList(
  params: KexiangFilterQuery & { dimension?: EmployeeStatDimension; rankType?: 'reply' | 'timeout' }
) {
  if (USE_MOCK) return mockResponse(getRankListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

export type {
  CustomerReplyMetrics,
  EmployeeReplyMetrics,
  EmployeeStatRow,
  HandledMessageItem,
  KexiangPageResult,
  PendingCustomerItem,
  PendingMessageItem,
  RankItem,
  TimeoutDistItem,
  TrendPoint,
  UrgeEffectItem
}
