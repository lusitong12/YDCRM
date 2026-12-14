/**
 * 推企微码 / 一键加微 API
 */

import type {
  CsPollingPlan,
  IntervalConfig,
  RuleType,
  UpgradeReassignRule,
  WecomPushStrategy
} from '@/types/wecom-push'
import * as mock from '@/mock/wecom-push'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

function mockResponse<T>(data: T) {
  return new Promise<{ code: number; data: T; message: string }>((resolve) => {
    setTimeout(() => resolve({ code: 200, data, message: 'success' }), 220)
  })
}

function runMock<T>(fn: () => T) {
  try {
    return mockResponse(fn())
  } catch (error: any) {
    return Promise.reject(error)
  }
}

/** 获取推码间隔配置 */
export function fetchPushInterval() {
  if (USE_MOCK) return runMock(() => mock.getIntervalConfigMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 保存推码间隔配置 */
export function savePushInterval(payload: IntervalConfig) {
  if (USE_MOCK) return runMock(() => mock.saveIntervalConfigMock(payload))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 推码策略列表 */
export function fetchWecomPushStrategies(params: {
  page?: number
  pageSize?: number
  name?: string
  status?: string
  ruleType?: string
}) {
  if (USE_MOCK) return runMock(() => mock.getStrategyListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 按类型取启用策略 */
export function fetchEnabledStrategiesByType(ruleType: RuleType) {
  if (USE_MOCK) return runMock(() => mock.getEnabledStrategiesByTypeMock(ruleType))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 保存推码策略 */
export function saveWecomPushStrategy(payload: Partial<WecomPushStrategy> & { name: string }) {
  if (USE_MOCK) return runMock(() => mock.saveStrategyMock(payload))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 批量启用策略 */
export function batchEnableWecomPushStrategy(ids: number[]) {
  if (USE_MOCK) return runMock(() => mock.batchEnableStrategyMock(ids))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 批量禁用策略 */
export function batchDisableWecomPushStrategy(ids: number[]) {
  if (USE_MOCK) return runMock(() => mock.batchDisableStrategyMock(ids))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 批量删除策略 */
export function batchDeleteWecomPushStrategy(ids: number[]) {
  if (USE_MOCK) return runMock(() => mock.batchDeleteStrategyMock(ids))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 推码统计列表 */
export function fetchPushBatchList(params: {
  page?: number
  pageSize?: number
  ruleType?: string
  strategyName?: string
  assignRuleName?: string
  startTime?: string
  endTime?: string
}) {
  if (USE_MOCK) return runMock(() => mock.getBatchListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 推码任务明细 */
export function fetchPushBatchDetail(
  batchId: number,
  params: {
    page?: number
    pageSize?: number
    customerNo?: string
    receiverCrmId?: string
    receiverWecomId?: string
    senderWecomId?: string
    sendStatus?: string
  }
) {
  if (USE_MOCK) return runMock(() => mock.getBatchDetailMock(batchId, params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 失败原因下钻 */
export function fetchPushFailDetail(
  batchId: number,
  reason: 'not_friend' | 'not_login' | 'receiver_id_error'
) {
  if (USE_MOCK) return runMock(() => mock.getFailDetailMock(batchId, reason))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 升级再分配规则列表 */
export function fetchUpgradeReassignRules() {
  if (USE_MOCK) return runMock(() => mock.getUpgradeRulesMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 保存升级再分配规则 */
export function saveUpgradeReassignRule(payload: Partial<UpgradeReassignRule> & { name: string }) {
  if (USE_MOCK) return runMock(() => mock.saveUpgradeRuleMock(payload))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 客服轮询方案列表 */
export function fetchCsPollingPlans() {
  if (USE_MOCK) return runMock(() => mock.getCsPlansMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 保存客服轮询方案 */
export function saveCsPollingPlan(payload: Partial<CsPollingPlan> & { name: string }) {
  if (USE_MOCK) return runMock(() => mock.saveCsPlanMock(payload))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 客户列表 */
export function fetchCustomerBriefList(params?: { name?: string }) {
  if (USE_MOCK) return runMock(() => mock.getCustomersMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 客户详情 */
export function fetchCustomerBrief(id: number) {
  if (USE_MOCK) return runMock(() => mock.getCustomerMock(id))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 销售企微账号 */
export function fetchSalesWecomAccounts(salesId: string) {
  if (USE_MOCK) return runMock(() => mock.getSalesAccountsMock(salesId))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 一键加微记录 */
export function fetchOneClickRecords(customerId: number) {
  if (USE_MOCK) return runMock(() => mock.getOneClickRecordsMock(customerId))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 发送一键加微 */
export function sendOneClickAdd(payload: {
  customerId: number
  salesId: string
  salesName: string
  deptName: string
  accountId: string
  phone: string
  verifyMsg: string
}) {
  if (USE_MOCK) return runMock(() => mock.sendOneClickAddMock(payload))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 手动分配 */
export function submitManualAssign(payload: {
  customerId: number
  receiverName: string
  syncFriend: boolean
  sendQr?: 'yes' | 'no'
}) {
  if (USE_MOCK) return runMock(() => mock.manualAssignMock(payload))
  return Promise.reject(new Error('请开启 Mock 模式'))
}
