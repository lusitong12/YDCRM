/**
 * 客响预警配置 API
 */

import type { KexiangAlertItem } from '@/types/kexiang-alert'
import {
  batchDeleteKexiangAlertMock,
  batchDisableKexiangAlertMock,
  batchEnableKexiangAlertMock,
  getKexiangAlertListMock,
  saveKexiangAlertMock
} from '@/mock/kexiang-alert'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

function mockResponse<T>(data: T) {
  return new Promise<{ code: number; data: T; message: string }>((resolve) => {
    setTimeout(() => resolve({ code: 200, data, message: 'success' }), 280)
  })
}

function runMock<T>(fn: () => T) {
  try {
    return mockResponse(fn())
  } catch (error: any) {
    return Promise.reject(error)
  }
}

/** 客响预警列表 */
export function fetchKexiangAlertList(params: {
  page?: number
  pageSize?: number
  name?: string
  status?: string
  deptIds?: string[]
  reminderDayTypes?: string[]
  leaderRemindEnabled?: string
  autoEndEnabled?: string
}) {
  if (USE_MOCK) return runMock(() => getKexiangAlertListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 保存客响预警 */
export function saveKexiangAlert(payload: Partial<KexiangAlertItem> & { name: string }) {
  if (USE_MOCK) return runMock(() => saveKexiangAlertMock(payload))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 批量启用 */
export function batchEnableKexiangAlert(ids: number[]) {
  if (USE_MOCK) return runMock(() => batchEnableKexiangAlertMock(ids))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 批量禁用 */
export function batchDisableKexiangAlert(ids: number[]) {
  if (USE_MOCK) return runMock(() => batchDisableKexiangAlertMock(ids))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 批量删除 */
export function batchDeleteKexiangAlert(ids: number[]) {
  if (USE_MOCK) return runMock(() => batchDeleteKexiangAlertMock(ids))
  return Promise.reject(new Error('请开启 Mock 模式'))
}
