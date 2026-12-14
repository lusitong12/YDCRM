/**
 * 新购库存销售看板 API
 */

import { getStockBoardMock } from '@/mock/stock-sales-dashboard'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

function mockResponse<T>(data: T) {
  return Promise.resolve({ code: 200, data, message: 'success' as const })
}

/** 库存看板数据 */
export function fetchStockBoard(params: { stockTag?: string; courseDate?: string }) {
  if (USE_MOCK) return mockResponse(getStockBoardMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}