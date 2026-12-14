import { getUpgradeBoardMock } from '@/mock/upgrade-dashboard'
import type { UpgradeBoardFilter, UpgradeBoardPayload } from '@/types/upgrade-dashboard'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

function mockResponse<T>(data: T) {
  return Promise.resolve({ code: 200, data, message: 'success' as const })
}

/**
 * 升级看板整页数据（P0～P2 原型 Mock）
 */
export function fetchUpgradeBoard(filter: UpgradeBoardFilter) {
  if (USE_MOCK) return mockResponse<UpgradeBoardPayload>(getUpgradeBoardMock(filter))
  return Promise.reject(new Error('请开启 Mock 模式'))
}