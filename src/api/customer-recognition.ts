/**
 * 客户认可日志 API
 */

import type { CustomerRecognitionQuery } from '@/types/customer-recognition'
import {
  getCustomerRecognitionClassOptionsMock,
  getCustomerRecognitionListMock
} from '@/mock/customer-recognition'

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

/** 客户认可日志列表 */
export function fetchCustomerRecognitionList(params: CustomerRecognitionQuery) {
  if (USE_MOCK) return runMock(() => getCustomerRecognitionListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 客户认可-期次选项 */
export function fetchCustomerRecognitionClassOptions() {
  if (USE_MOCK) return runMock(() => getCustomerRecognitionClassOptionsMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}
