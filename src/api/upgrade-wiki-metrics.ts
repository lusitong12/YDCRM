/**
 * 升级看板 Wiki 指标表 API（Mock）
 */

import { getUpgradeWikiMetricsMock } from '@/mock/upgrade-wiki-metrics'
import type { UpgradeWikiMetricRow } from '@/types/upgrade-wiki-metrics'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

function mockResponse<T>(data: T) {
  return Promise.resolve({ code: 200, data, message: 'success' as const })
}

export function fetchUpgradeWikiMetrics(params: {
  coreOnly?: boolean
  roundType?: string
  classStatus?: string
}): Promise<{ code: number; data: UpgradeWikiMetricRow[]; message: string }> {
  if (USE_MOCK) return mockResponse(getUpgradeWikiMetricsMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}