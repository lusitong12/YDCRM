/**
 * 客响关键词过滤 API
 */

import type { KexiangKeywordItem } from '@/types/kexiang-keyword'
import {
  batchDeleteKexiangKeywordMock,
  getKexiangKeywordListMock,
  saveKexiangKeywordMock
} from '@/mock/kexiang-keyword'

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

/** 关键词过滤列表 */
export function fetchKexiangKeywordList(params: {
  page?: number
  pageSize?: number
  keyword?: string
  deptIds?: string[]
}) {
  if (USE_MOCK) return runMock(() => getKexiangKeywordListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 保存关键词 */
export function saveKexiangKeyword(
  payload: Partial<KexiangKeywordItem> & { keyword: string; matchRule: 'exact' | 'contains' }
) {
  if (USE_MOCK) return runMock(() => saveKexiangKeywordMock(payload))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 批量删除关键词 */
export function batchDeleteKexiangKeyword(ids: number[]) {
  if (USE_MOCK) return runMock(() => batchDeleteKexiangKeywordMock(ids))
  return Promise.reject(new Error('请开启 Mock 模式'))
}
