/**
 * 销售 SOP · 事件配置 API
 */

import type { SopEnableStatus, SopEventItem, SopEventType } from '@/types/sop-event'
import {
  batchDeleteSopEventMock,
  batchDisableSopEventMock,
  batchEnableSopEventMock,
  getIndicatorOptionsMock,
  getSopEventDetailMock,
  getSopEventListMock,
  saveSopEventMock
} from '@/mock/sop-event'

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

/** 事件列表 */
export function fetchSopEventList(params: {
  page?: number
  pageSize?: number
  name?: string
  eventType?: string
  status?: string
}) {
  if (USE_MOCK) return runMock(() => getSopEventListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 事件详情 */
export function fetchSopEventDetail(id: number) {
  if (USE_MOCK) return runMock(() => getSopEventDetailMock(id))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 可赠送指标选项 */
export function fetchIndicatorOptions(keyword?: string) {
  if (USE_MOCK) return runMock(() => getIndicatorOptionsMock(keyword))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 保存事件 */
export function saveSopEvent(
  payload: Partial<SopEventItem> & {
    name: string
    eventType: SopEventType
    summary: string
    status: SopEnableStatus
    trigger: SopEventItem['trigger']
  }
) {
  if (USE_MOCK) return runMock(() => saveSopEventMock(payload))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 批量启用 */
export function batchEnableSopEvent(ids: number[]) {
  if (USE_MOCK) return runMock(() => batchEnableSopEventMock(ids))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 批量禁用 */
export function batchDisableSopEvent(ids: number[]) {
  if (USE_MOCK) return runMock(() => batchDisableSopEventMock(ids))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 批量删除 */
export function batchDeleteSopEvent(ids: number[]) {
  if (USE_MOCK) return runMock(() => batchDeleteSopEventMock(ids))
  return Promise.reject(new Error('请开启 Mock 模式'))
}
