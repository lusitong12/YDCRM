import {
  queryRetransferCustomers,
  queryRetransferOrgs,
  retransferFilterOptions
} from '@/mock/retransfer-dashboard'
import type {
  RetransferCustomer,
  RetransferOrgRow,
  RetransferQuery
} from '@/types/retransfer-dashboard'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

function mockResponse<T>(data: T) {
  return new Promise<{ code: number; data: T; message: string }>((resolve) => {
    setTimeout(() => resolve({ code: 200, data, message: 'success' }), 300)
  })
}

/**
 * 再转看板的班次、部门选项
 */
export function fetchRetransferOptions() {
  if (USE_MOCK) return mockResponse(retransferFilterOptions())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 按班次和部门维度汇总再转过程
 * @param query 班次、资源类型、部门、组织维度
 */
export function fetchRetransferOrgs(query: RetransferQuery) {
  if (USE_MOCK) return mockResponse<RetransferOrgRow[]>(queryRetransferOrgs(query))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/**
 * 再转班客户过程明细
 * @param query 班次、客户编号、昵称、继承部门、继承业务员
 */
export function fetchRetransferCustomers(query: {
  classNames: string[]
  customerId: string
  nickname: string
  dept: string
  staff: string
}) {
  if (USE_MOCK) return mockResponse<RetransferCustomer[]>(queryRetransferCustomers(query))
  return Promise.reject(new Error('请开启 Mock 模式'))
}
