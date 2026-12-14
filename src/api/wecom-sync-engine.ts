/**
 * 企微同步引擎 API
 */

import type {
  TagDictItem,
  ValidityType,
  WecomPath,
  WecomSyncStrategy
} from '@/types/wecom-sync-engine'
import {
  deleteWecomSyncStrategyMock,
  getDeptOptionsMock,
  getStrategyDetailMock,
  getStrategyListMock,
  getStrategyOptionsMock,
  getSyncLogListMock,
  getTagDictMock,
  saveStrategyMock,
  triggerSyncMock
} from '@/mock/wecom-sync-engine'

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

/** 适用部门字典 */
export function fetchWecomSyncDeptOptions() {
  if (USE_MOCK) return runMock(() => getDeptOptionsMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 标签字典（意向/其他） */
export function fetchWecomSyncTagDict(type?: 'intent' | 'other') {
  if (USE_MOCK) return runMock(() => getTagDictMock(type) as TagDictItem[])
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 策略简要选项（日志筛选） */
export function fetchWecomSyncStrategyOptions() {
  if (USE_MOCK) return runMock(() => getStrategyOptionsMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 企微同步策略列表 */
export function fetchWecomSyncStrategyList(params: {
  page?: number
  pageSize?: number
  name?: string
  deptIds?: string[]
  paths?: WecomPath[]
  status?: string
}) {
  if (USE_MOCK) return runMock(() => getStrategyListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 企微同步策略详情 */
export function fetchWecomSyncStrategyDetail(id: number) {
  if (USE_MOCK) return runMock(() => getStrategyDetailMock(id))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 保存企微同步策略（新增/编辑） */
export function saveWecomSyncStrategy(
  payload: Partial<WecomSyncStrategy> & {
    deptIds: string[]
    paths: WecomPath[]
    validityType: ValidityType
  }
) {
  if (USE_MOCK) return runMock(() => saveStrategyMock(payload))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 删除企微同步策略 */
export function deleteWecomSyncStrategy(id: number) {
  if (USE_MOCK) return runMock(() => deleteWecomSyncStrategyMock(id))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 立即同步（仅生效中） */
export function triggerWecomSync(id: number) {
  if (USE_MOCK) return runMock(() => triggerSyncMock(id))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 同步日志列表 */
export function fetchWecomEngineSyncLogs(params: {
  strategyId?: number | null
  page?: number
  pageSize?: number
  truncated?: boolean | ''
}) {
  if (USE_MOCK) return runMock(() => getSyncLogListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}
