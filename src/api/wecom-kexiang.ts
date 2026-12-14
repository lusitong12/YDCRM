/**
 * 企微侧-客响超时提醒 API（示意）
 */

import {
  getWecomEmployeeMsgsMock,
  getWecomLeaderCardsMock,
  getWecomUrgeRecordsMock,
  resetWecomKexiangMock,
  urgeFromLeaderCardMock
} from '@/mock/wecom-kexiang'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

function mockResponse<T>(data: T) {
  return new Promise<{ code: number; data: T; message: string }>((resolve) => {
    setTimeout(() => resolve({ code: 200, data, message: 'success' }), 200)
  })
}

function runMock<T>(fn: () => T) {
  try {
    return mockResponse(fn())
  } catch (error: any) {
    return Promise.reject(error)
  }
}

/** 领导模板卡片列表 */
export function fetchWecomLeaderCards() {
  if (USE_MOCK) return runMock(() => getWecomLeaderCardsMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 员工催办消息列表 */
export function fetchWecomEmployeeMsgs() {
  if (USE_MOCK) return runMock(() => getWecomEmployeeMsgsMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 催办记录列表 */
export function fetchWecomUrgeRecords() {
  if (USE_MOCK) return runMock(() => getWecomUrgeRecordsMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 领导立即催办 */
export function urgeFromWecomLeaderCard(cardId: string) {
  if (USE_MOCK) return runMock(() => urgeFromLeaderCardMock(cardId))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 重置示意数据 */
export function resetWecomKexiangDemo() {
  if (USE_MOCK) return runMock(() => resetWecomKexiangMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}
