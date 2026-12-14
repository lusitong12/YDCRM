import { fetchUpgradeDimensionStatsMock } from '@/mock/upgrade-dimension-stats'
import type {
  UpgradeDimensionStatQuery,
  UpgradeDimensionStatResult
} from '@/types/upgrade-dimension-stats'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

function mockResponse<T>(data: T) {
  return Promise.resolve({ code: 200, data, message: 'success' as const })
}

export function fetchUpgradeDimensionStats(query: UpgradeDimensionStatQuery) {
  if (USE_MOCK) return mockResponse<UpgradeDimensionStatResult>(fetchUpgradeDimensionStatsMock(query))
  return Promise.reject(new Error('请开启 Mock 模式'))
}