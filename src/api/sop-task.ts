/**
 * SOP 待办 / 监管 / 开户 / 企微异步 API
 */

import type { AccountOpenStage, PoolTab, SopTaskStatus } from '@/types/sop-task'
import {
  getAccountOpenDetailMock,
  getAccountOpenListMock,
  getCustomerTaskListMock,
  getDefaultTodoClassMock,
  getFavoriteStrategiesMock,
  getOrgTreeMock,
  getSopOptionsMock,
  getSuperviseStaffMock,
  getSuperviseTaskListMock,
  getSuperviseTeamMock,
  getTodoClassOptionsMock,
  getTodoCustomerListMock,
  getTodoNodeStatsMock,
  getWecomDescLogsMock,
  getWecomProfileMock,
  getWecomSyncLogsMock,
  markSopTasksMock,
  saveAccountOpenFollowMock
} from '@/mock/sop-task'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

function mockResponse<T>(data: T) {
  return new Promise<{ code: number; data: T; message: string }>((resolve) => {
    setTimeout(() => resolve({ code: 200, data, message: 'success' }), 260)
  })
}

function runMock<T>(fn: () => T) {
  try {
    return mockResponse(fn())
  } catch (error: any) {
    return Promise.reject(error)
  }
}

/** 组织树 */
export function fetchOrgTree() {
  if (USE_MOCK) return runMock(() => getOrgTreeMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** SOP 名称选项 */
export function fetchTodoSopOptions() {
  if (USE_MOCK) return runMock(() => getSopOptionsMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 待办期次选项 */
export function fetchTodoClassOptions(sopName?: string) {
  if (USE_MOCK) return runMock(() => getTodoClassOptionsMock(sopName))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 默认期次 */
export function fetchDefaultTodoClass(sopName?: string) {
  if (USE_MOCK) return runMock(() => getDefaultTodoClassMock(sopName))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 节点统计 */
export function fetchTodoNodeStats(params: {
  sopName?: string
  tab?: PoolTab
  className?: string
}) {
  if (USE_MOCK) return runMock(() => getTodoNodeStatsMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 待办客户列表 */
export function fetchTodoCustomerList(params: Record<string, any>) {
  if (USE_MOCK) return runMock(() => getTodoCustomerListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 客户任务列表 */
export function fetchCustomerTaskList(params: {
  customerId: number
  page?: number
  pageSize?: number
  taskName?: string
  status?: SopTaskStatus | ''
}) {
  if (USE_MOCK) return runMock(() => getCustomerTaskListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 手动标记任务 */
export function markSopTasks(payload: {
  ids: number[]
  status: 'completed' | 'cancelled'
  endReason: string
}) {
  if (USE_MOCK) return runMock(() => markSopTasksMock(payload))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 监管-团队 */
export function fetchSuperviseTeam(params: Record<string, any>) {
  if (USE_MOCK) return runMock(() => getSuperviseTeamMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 监管-员工 */
export function fetchSuperviseStaff(params: Record<string, any>) {
  if (USE_MOCK) return runMock(() => getSuperviseStaffMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 监管-任务明细 */
export function fetchSuperviseTaskList(params: Record<string, any>) {
  if (USE_MOCK) return runMock(() => getSuperviseTaskListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 开户池列表 */
export function fetchAccountOpenList(params: Record<string, any>) {
  if (USE_MOCK) return runMock(() => getAccountOpenListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 开户详情 */
export function fetchAccountOpenDetail(customerId: number) {
  if (USE_MOCK) return runMock(() => getAccountOpenDetailMock(customerId))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 开户跟进 */
export function saveAccountOpenFollow(payload: {
  customerId: number
  stage: AccountOpenStage
  stageReason?: string
  remark: string
}) {
  if (USE_MOCK) return runMock(() => saveAccountOpenFollowMock(payload))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 企微备注/描述按需加载 */
export function fetchWecomProfile(customerId: number) {
  if (USE_MOCK) return runMock(() => getWecomProfileMock(customerId))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 企微同步日志 */
export function fetchWecomSyncLogs(customerId: number) {
  if (USE_MOCK) return runMock(() => getWecomSyncLogsMock(customerId))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 企微描述变更日志 */
export function fetchWecomDescLogs(customerId: number) {
  if (USE_MOCK) return runMock(() => getWecomDescLogsMock(customerId))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 收藏策略收益 */
export function fetchFavoriteStrategies(customerId: number) {
  if (USE_MOCK) return runMock(() => getFavoriteStrategiesMock(customerId))
  return Promise.reject(new Error('请开启 Mock 模式'))
}
