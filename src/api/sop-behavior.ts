/**
 * 销售 SOP · 行为库 API
 */

import type { SopBehaviorItem, SopEnableStatus } from '@/types/sop-behavior'
import {
  batchDeleteSopBehaviorMock,
  batchDisableSopBehaviorMock,
  batchEnableSopBehaviorMock,
  getSopBehaviorDetailMock,
  getSopBehaviorListMock,
  reorderSopBehaviorMock,
  saveSopBehaviorMock
} from '@/mock/sop-behavior'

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

/** 行为库列表 */
export function fetchSopBehaviorList(params: {
  page?: number
  pageSize?: number
  name?: string
  behaviorType?: string
  status?: string
}) {
  if (USE_MOCK) return runMock(() => getSopBehaviorListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 行为详情 */
export function fetchSopBehaviorDetail(id: number) {
  if (USE_MOCK) return runMock(() => getSopBehaviorDetailMock(id))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 保存行为（新增/编辑） */
export function saveSopBehavior(
  payload: Partial<SopBehaviorItem> & {
    name: string
    handlerRole: SopBehaviorItem['handlerRole']
    behaviorType: SopBehaviorItem['behaviorType']
    summary: string
    metricType: SopBehaviorItem['metricType']
    status: SopEnableStatus
  }
) {
  if (USE_MOCK) return runMock(() => saveSopBehaviorMock(payload))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 批量启用 */
export function batchEnableSopBehavior(ids: number[]) {
  if (USE_MOCK) return runMock(() => batchEnableSopBehaviorMock(ids))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 批量禁用 */
export function batchDisableSopBehavior(ids: number[]) {
  if (USE_MOCK) return runMock(() => batchDisableSopBehaviorMock(ids))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 批量删除 */
export function batchDeleteSopBehavior(ids: number[]) {
  if (USE_MOCK) return runMock(() => batchDeleteSopBehaviorMock(ids))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 重排排序号 */
export function reorderSopBehavior(orderedIds: number[]) {
  if (USE_MOCK) return runMock(() => reorderSopBehaviorMock(orderedIds))
  return Promise.reject(new Error('请开启 Mock 模式'))
}
