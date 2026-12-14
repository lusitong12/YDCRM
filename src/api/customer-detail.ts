/**
 * 客户详情页 API
 */

import { getCustomerDetailPageMock } from '@/mock/customer-detail'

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

/** 客户详情页聚合数据（头图/模块/右栏） */
export function fetchCustomerDetailPage(id: number) {
  if (USE_MOCK) return runMock(() => getCustomerDetailPageMock(id))
  return Promise.reject(new Error('请开启 Mock 模式'))
}
