/**
 * 预测等级 API（白名单 / AB 监控 / 模型日志）
 */

import type {
  ModelLogQuery,
  PredictWhitelistQuery,
  PredictWhitelistSavePayload
} from '@/types/predict-level'
import {
  deletePredictWhitelistMock,
  getAbClassOptionsMock,
  getAbMonitorDetailMock,
  getModelLogFilterOptionsMock,
  getModelLogListMock,
  getPredictWhitelistDetailMock,
  getPredictWhitelistListMock,
  getPredictWhitelistStatsMock,
  getWhitelistClassOptionsMock,
  getWhitelistSalesPoolMock,
  savePredictWhitelistMock,
  updateGlobalPredictSwitchMock
} from '@/mock/predict-level'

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

/** 白名单顶栏统计（含全局预测开关） */
export function fetchPredictWhitelistStats() {
  if (USE_MOCK) return runMock(() => getPredictWhitelistStatsMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 更新全局预测开关 */
export function updateGlobalPredictSwitch(enabled: boolean) {
  if (USE_MOCK) return runMock(() => updateGlobalPredictSwitchMock(enabled))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 白名单分页列表 */
export function fetchPredictWhitelistList(params: PredictWhitelistQuery) {
  if (USE_MOCK) return runMock(() => getPredictWhitelistListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 白名单详情 */
export function fetchPredictWhitelistDetail(id: number) {
  if (USE_MOCK) return runMock(() => getPredictWhitelistDetailMock(id))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 白名单可选期次 */
export function fetchWhitelistClassOptions(excludeId?: number) {
  if (USE_MOCK) return runMock(() => getWhitelistClassOptionsMock(excludeId))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 白名单销售池 */
export function fetchWhitelistSalesPool() {
  if (USE_MOCK) return runMock(() => getWhitelistSalesPoolMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 保存白名单（新增/编辑） */
export function savePredictWhitelist(payload: PredictWhitelistSavePayload) {
  if (USE_MOCK) return runMock(() => savePredictWhitelistMock(payload))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 删除白名单（支持批量） */
export function deletePredictWhitelist(ids: number[]) {
  if (USE_MOCK) return runMock(() => deletePredictWhitelistMock(ids))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** AB 监控期次选项 */
export function fetchAbClassOptions() {
  if (USE_MOCK) return runMock(() => getAbClassOptionsMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** AB 监控详情 */
export function fetchAbMonitorDetail(classId: number) {
  if (USE_MOCK) return runMock(() => getAbMonitorDetailMock(classId))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 模型更新日志列表 */
export function fetchModelLogList(params: ModelLogQuery) {
  if (USE_MOCK) return runMock(() => getModelLogListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 模型日志筛选项 */
export function fetchModelLogFilterOptions() {
  if (USE_MOCK) return runMock(() => getModelLogFilterOptionsMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}
