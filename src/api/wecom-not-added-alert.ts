/**
 * 未加微预警配置 API
 */

import type { WecomNotAddedAlertItem } from '@/types/wecom-not-added-alert'
import {
  batchDeleteWecomNotAddedAlertMock,
  batchDisableWecomNotAddedAlertMock,
  batchEnableWecomNotAddedAlertMock,
  getWecomNotAddedAlertListMock,
  saveWecomNotAddedAlertMock
} from '@/mock/wecom-not-added-alert'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

function mockResponse<T>(data: T) {
  return new Promise<{ code: number; data: T; message: string }>((resolve) => {
    setTimeout(() => resolve({ code: 200, data, message: 'success' }), 280)
  })
}

function runMock<T>(fn: () => T) {
  try {
    return mockResponse(fn())
  } catch (error: unknown) {
    return Promise.reject(error)
  }
}

/** 未加微预警列表 */
export function fetchWecomNotAddedAlertList(params: {
  page?: number
  pageSize?: number
  name?: string
  status?: string
  deptIds?: string[]
  staffRoles?: string[]
  notifyChannels?: string[]
  reminderDayTypes?: string[]
  leaderRemindEnabled?: string
  autoEndEnabled?: string
}) {
  if (USE_MOCK) return runMock(() => getWecomNotAddedAlertListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 保存未加微预警 */
export function saveWecomNotAddedAlert(payload: Partial<WecomNotAddedAlertItem> & { name: string }) {
  if (USE_MOCK) return runMock(() => saveWecomNotAddedAlertMock(payload))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

export function batchEnableWecomNotAddedAlert(ids: number[]) {
  if (USE_MOCK) return runMock(() => batchEnableWecomNotAddedAlertMock(ids))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

export function batchDisableWecomNotAddedAlert(ids: number[]) {
  if (USE_MOCK) return runMock(() => batchDisableWecomNotAddedAlertMock(ids))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

export function batchDeleteWecomNotAddedAlert(ids: number[]) {
  if (USE_MOCK) return runMock(() => batchDeleteWecomNotAddedAlertMock(ids))
  return Promise.reject(new Error('请开启 Mock 模式'))
}
