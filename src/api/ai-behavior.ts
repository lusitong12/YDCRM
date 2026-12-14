/**
 * AI 行为捕捉 API
 */

import type {
  AiBehaviorItem,
  BehaviorDataSource,
  CaptureSetting,
  CaptureType
} from '@/types/ai-behavior'
import {
  deleteAiBehaviorMock,
  getAiBehaviorListMock,
  getAiBehaviorLogListMock,
  getCaptureSettingMock,
  saveAiBehaviorMock,
  polishAiBehaviorDescMock,
  saveCaptureSettingMock
} from '@/mock/ai-behavior'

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

/** 行为配置列表 */
export function fetchAiBehaviorList(params: {
  page?: number
  pageSize?: number
  action?: string
  status?: 'enabled' | 'disabled' | ''
}) {
  if (USE_MOCK) return runMock(() => getAiBehaviorListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 保存行为配置（新增/编辑） */
export function saveAiBehavior(
  payload: Partial<AiBehaviorItem> & {
    action: string
    dataSources: BehaviorDataSource[]
    captureType: CaptureType
  }
) {
  if (USE_MOCK) return runMock(() => saveAiBehaviorMock(payload))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 删除行为配置 */
export function deleteAiBehavior(id: number) {
  if (USE_MOCK) return runMock(() => deleteAiBehaviorMock(id))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 获取捕捉设置 */
export function fetchCaptureSetting() {
  if (USE_MOCK) return runMock(() => getCaptureSettingMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** AI 润色自定义行为描述 */
export function polishAiBehaviorDescription(desc: string) {
  if (USE_MOCK) return runMock(() => polishAiBehaviorDescMock(desc))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 保存捕捉设置 */
export function saveCaptureSetting(payload: CaptureSetting) {
  if (USE_MOCK) return runMock(() => saveCaptureSettingMock(payload))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 行为日志列表 */
export function fetchAiBehaviorLogList(params: {
  page?: number
  pageSize?: number
  action?: string
  customerName?: string
  captureType?: CaptureType | ''
  dateFrom?: string
  dateTo?: string
}) {
  if (USE_MOCK) return runMock(() => getAiBehaviorLogListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}
