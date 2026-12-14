/**
 * 行为自动标签 API
 */

import {
  getBehaviorTagDictMock,
  getCustomerBehaviorTagsMock
} from '@/mock/behavior-tags/store'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

function mockResponse<T>(data: T) {
  return new Promise<{ code: number; data: T; message: string }>((resolve) => {
    setTimeout(() => resolve({ code: 200, data, message: 'success' }), 240)
  })
}

function runMock<T>(fn: () => T) {
  try {
    return mockResponse(fn())
  } catch (error: any) {
    return Promise.reject(error)
  }
}

/** 行为标签字典 */
export function fetchBehaviorTagDict() {
  if (USE_MOCK) return runMock(() => getBehaviorTagDictMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 客户行为标签
 * @param customerId 客户 ID
 * @param className 可选期次；有则只返回该班关联标签
 */
export function fetchCustomerBehaviorTags(customerId: number, className?: string) {
  if (USE_MOCK) return runMock(() => getCustomerBehaviorTagsMock(customerId, className))
  return Promise.reject(new Error('请开启 Mock 模式'))
}
