/**
 * 企微侧 · SOP 素材变更提醒 API（示意）
 */

import {
  getSopContentAuditCardsMock,
  getSopContentAuditRecordsMock,
  getSopMaterialNotifyCardsMock,
  getSopMaterialNotifyRecordsMock,
  handleSopContentAuditMock,
  resetSopMaterialNotifyMock,
  viewSopMaterialNotifyMock
} from '@/mock/wecom-sop-material'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

function mockResponse<T>(data: T) {
  return new Promise<{ code: number; data: T; message: string }>((resolve) => {
    setTimeout(() => resolve({ code: 200, data, message: 'success' }), 200)
  })
}

function runMock<T>(fn: () => T) {
  try {
    return mockResponse(fn())
  } catch (error: unknown) {
    return Promise.reject(error)
  }
}

/** 素材变更提醒卡片 */
export function fetchSopMaterialNotifyCards() {
  if (USE_MOCK) return runMock(() => getSopMaterialNotifyCardsMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 推送记录 */
export function fetchSopMaterialNotifyRecords() {
  if (USE_MOCK) return runMock(() => getSopMaterialNotifyRecordsMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 查看 SOP（示意标记已读） */
export function viewSopMaterialNotify(cardId: string) {
  if (USE_MOCK) return runMock(() => viewSopMaterialNotifyMock(cardId))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 重置示意数据 */
export function resetSopMaterialNotifyDemo() {
  if (USE_MOCK) return runMock(() => resetSopMaterialNotifyMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 内容审核提醒卡片 */
export function fetchSopContentAuditCards() {
  if (USE_MOCK) return runMock(() => getSopContentAuditCardsMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 内容审核推送记录 */
export function fetchSopContentAuditRecords() {
  if (USE_MOCK) return runMock(() => getSopContentAuditRecordsMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 去审核（示意） */
export function handleSopContentAudit(cardId: string) {
  if (USE_MOCK) return runMock(() => handleSopContentAuditMock(cardId))
  return Promise.reject(new Error('请开启 Mock 模式'))
}
