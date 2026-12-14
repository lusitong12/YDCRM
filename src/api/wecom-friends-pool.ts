/**
 * 销售工作台 · 我的企微好友
 */

import * as mock from '@/mock/wecom-friends-pool'
import type { WecomFriendsPoolQuery } from '@/types/wecom-friends-pool'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

function mockResponse<T>(data: T) {
  return new Promise<{ code: number; data: T; message: string }>((resolve) => {
    setTimeout(() => resolve({ code: 200, data, message: 'success' }), 200)
  })
}

/** 我的企微好友列表（当前销售 ↔ 客户有效好友） */
export function fetchWecomFriendsPoolList(params: WecomFriendsPoolQuery) {
  if (USE_MOCK) return mockResponse(mock.getWecomFriendsPoolListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 当前登录销售姓名（Mock） */
export function fetchWecomFriendsCurrentSales() {
  if (USE_MOCK) return mockResponse(mock.getWecomFriendsCurrentSalesMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}
