/**
 * 业务统计 API
 */

import type {
  AccountOpenFollowQuery,
  CustomerFollowItem,
  CustomerFollowQuery,
  PageResult,
  UrgeCustomerItem,
  UrgeCustomerQuery,
  UrgeSessionItem,
  UrgeSessionQuery,
  WorkClassOption,
  WorkDeptNode,
  WorkExecutionQuery
} from '@/types/business-stats'
import {
  getWorkClassOptionsMock,
  getWorkDeptTreeMock,
  queryAccountOpenFollowMock,
  queryConceptWorkMock,
  queryCustomerFollowMock,
  querySalesWorkMock,
  queryUrgeCustomerMock,
  queryUrgeSessionMock
} from '@/mock/business-stats'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

function mockResponse<T>(data: T) {
  return new Promise<{ code: number; data: T; message: string }>((resolve) => {
    setTimeout(() => resolve({ code: 200, data, message: 'success' }), 200)
  })
}

/**
 * 催到课客户明细列表
 */
export function fetchUrgeCustomerList(params: UrgeCustomerQuery) {
  if (USE_MOCK) return mockResponse(queryUrgeCustomerMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 催到课课次明细列表
 */
export function fetchUrgeSessionList(params: UrgeSessionQuery) {
  if (USE_MOCK) return mockResponse(queryUrgeSessionMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 客户跟进数据统计
 */
export function fetchCustomerFollowList(params: CustomerFollowQuery) {
  if (USE_MOCK) return mockResponse(queryCustomerFollowMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 工作执行统计-班级选项
 */
export function fetchWorkClassOptions() {
  if (USE_MOCK) return mockResponse(getWorkClassOptionsMock() as WorkClassOption[])
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 工作执行统计-服务部门树
 */
export function fetchWorkDeptTree() {
  if (USE_MOCK) return mockResponse(getWorkDeptTreeMock() as WorkDeptNode[])
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 理念工作执行数据统计
 */
export function fetchConceptWorkList(params: WorkExecutionQuery) {
  if (USE_MOCK) return mockResponse(queryConceptWorkMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 售卖工作执行数据统计
 */
export function fetchSalesWorkList(params: WorkExecutionQuery) {
  if (USE_MOCK) return mockResponse(querySalesWorkMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 开户跟进数据统计
 */
export function fetchAccountOpenFollowList(params: AccountOpenFollowQuery) {
  if (USE_MOCK) return mockResponse(queryAccountOpenFollowMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

export type {
  UrgeCustomerItem,
  UrgeSessionItem,
  CustomerFollowItem,
  CustomerFollowQuery,
  PageResult,
  UrgeCustomerQuery,
  UrgeSessionQuery,
  WorkExecutionQuery,
  AccountOpenFollowQuery
}
