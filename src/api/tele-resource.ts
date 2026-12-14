/**
 * 电销资源管理 API
 */

import * as mock from '@/mock/tele-resource'
import type {
  CsPollingPayload,
  CsPollingQuery,
  UpgradeReassignPayload,
  UpgradeReassignQuery
} from '@/types/tele-resource'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

function mockResponse<T>(data: T) {
  return new Promise<{ code: number; data: T; message: string }>((resolve) => {
    setTimeout(() => resolve({ code: 200, data, message: 'success' }), 300)
  })
}

function runMock<T>(fn: () => T) {
  try {
    return mockResponse(fn())
  } catch (error: unknown) {
    return Promise.reject(error)
  }
}

/** 升级再分配规则列表 */
export function fetchUpgradeReassignRules(params?: UpgradeReassignQuery) {
  if (USE_MOCK) return runMock(() => mock.getUpgradeRulesMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 保存升级再分配规则 */
export function saveUpgradeReassignRule(payload: UpgradeReassignPayload) {
  if (USE_MOCK) return runMock(() => mock.saveUpgradeRuleMock(payload))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 删除升级再分配规则 */
export function deleteUpgradeReassignRule(id: number) {
  if (USE_MOCK) return runMock(() => mock.deleteUpgradeRuleMock(id))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 客服轮询方案列表 */
export function fetchCsPollingPlans(params?: CsPollingQuery) {
  if (USE_MOCK) return runMock(() => mock.getCsPlansMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 保存客服轮询方案 */
export function saveCsPollingPlan(payload: CsPollingPayload) {
  if (USE_MOCK) return runMock(() => mock.saveCsPlanMock(payload))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 电销资源元数据（部门树、下拉选项） */
export function fetchTeleResourceMeta() {
  if (USE_MOCK) return runMock(() => mock.getTeleMetaMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}
