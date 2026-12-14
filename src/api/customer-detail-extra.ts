/**
 * 客户详情扩展 API（行为日志 / 约课日志）
 */

import {
  getCustomerBehaviorLogsMock,
  getCustomerBookingLogsMock
} from '@/mock/customer-detail-extra'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

function mockResponse<T>(data: T) {
  return new Promise<{ code: number; data: T; message: string }>((resolve) => {
    setTimeout(() => resolve({ code: 200, data, message: 'success' }), 260)
  })
}

function runMock<T>(fn: () => T) {
  try {
    return mockResponse(fn())
  } catch (error: any) {
    return Promise.reject(error)
  }
}

/** 客户行为日志列表 */
export function fetchCustomerBehaviorLogs(params: {
  customerId: number
  page?: number
  pageSize?: number
  action?: string
}) {
  if (USE_MOCK) return runMock(() => getCustomerBehaviorLogsMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 客户约课日志列表 */
export function fetchCustomerBookingLogs(params: {
  customerId: number
  page?: number
  pageSize?: number
  manualOnly?: boolean
  bookingType?: string
}) {
  if (USE_MOCK) return runMock(() => getCustomerBookingLogsMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}
