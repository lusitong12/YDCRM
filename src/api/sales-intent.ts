/**
 * 销售意向 / 客户池 / 加微统计 API
 */

import type { FieldEngineItem, SopItem, StageItem, StageTimeRule } from '@/types/sales-intent'
import { INTENT_TAG_OPTIONS } from '@/types/sales-intent'
import {
  deleteIntentLayerMock,
  deleteSopMock,
  deleteStageMock,
  copySopMock,
  followCustomerMock,
  getClassListMock,
  getCourseTypeListMock,
  getCourseTypeOptionsMock,
  getCustomerPoolListMock,
  getFieldEngineListMock,
  getFollowLessonsMock,
  getIntentLayerListMock,
  getSopListMock,
  getSopOptionsMock,
  getStageListMock,
  getStageOptionsMock,
  getUpgradeClassOptionsMock,
  getUpgradeWechatStatsMock,
  reorderIntentLayerMock,
  saveFieldEngineListMock,
  saveIntentLayerMock,
  saveSopMock,
  saveStageMock,
  toggleIntentLayerMock,
  toggleSopMock,
  updateCourseTypeDaysMock,
  updateIntentLayerSortMock,
  bizDeptOptions,
  employeeOptions
} from '@/mock/sales-intent'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

function mockResponse<T>(data: T) {
  return new Promise<{ code: number; data: T; message: string }>((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve({ code: 200, data, message: 'success' })
      } catch (e) {
        reject(e)
      }
    }, 280)
  })
}

function runMock<T>(fn: () => T) {
  try {
    return mockResponse(fn())
  } catch (error: any) {
    return Promise.reject(error)
  }
}

/** 课程类型列表 */
export function fetchCourseTypeList(params: { page?: number; pageSize?: number; name?: string }) {
  if (USE_MOCK) return runMock(() => getCourseTypeListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 更新上课天数 */
export function updateCourseTypeDays(id: number, classDays: number) {
  if (USE_MOCK) return runMock(() => updateCourseTypeDaysMock(id, classDays))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 期次列表 */
export function fetchClassList(params: {
  page?: number
  pageSize?: number
  name?: string
  courseTypeId?: number | string
}) {
  if (USE_MOCK) return runMock(() => getClassListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 课程类型下拉 */
export function fetchCourseTypeOptions() {
  if (USE_MOCK) return runMock(() => getCourseTypeOptionsMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** SOP 列表 */
export function fetchSopList(params: {
  page?: number
  pageSize?: number
  name?: string
  status?: string
  courseType?: string
}) {
  if (USE_MOCK) return runMock(() => getSopListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 保存 SOP */
export function saveSop(payload: Partial<SopItem> & { name: string; courseType?: string }) {
  if (USE_MOCK) return runMock(() => saveSopMock(payload))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 启停 SOP */
export function toggleSop(id: number, status: SopItem['status']) {
  if (USE_MOCK) return runMock(() => toggleSopMock(id, status))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 复制 SOP */
export function copySop(id: number) {
  if (USE_MOCK) return runMock(() => copySopMock(id))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 删除 SOP */
export function deleteSop(id: number) {
  if (USE_MOCK) return runMock(() => deleteSopMock(id))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** SOP 下拉 */
export function fetchSopOptions(params?: { courseType?: string; enabledOnly?: boolean }) {
  if (USE_MOCK) return runMock(() => getSopOptionsMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 阶段列表 */
export function fetchStageList(params: {
  page?: number
  pageSize?: number
  name?: string
  sopId?: number | string
}) {
  if (USE_MOCK) return runMock(() => getStageListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 保存阶段 */
export function saveStage(
  payload: Partial<StageItem> & {
    name: string
    sopId: number
    courseType: string
    startConfig: StageTimeRule
    endConfig: StageTimeRule
  }
) {
  if (USE_MOCK) return runMock(() => saveStageMock(payload))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 删除阶段 */
export function deleteStage(id: number) {
  if (USE_MOCK) return runMock(() => deleteStageMock(id))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 阶段下拉 */
export function fetchStageOptions(sopId?: number | string) {
  if (USE_MOCK) return runMock(() => getStageOptionsMock(sopId))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 意向标签下拉（手动标签-客户意向等级 Mock） */
export function fetchIntentTagOptions() {
  if (USE_MOCK) return runMock(() => [...INTENT_TAG_OPTIONS])
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 跟进课次 */
export function fetchFollowLessons(customerId: number) {
  if (USE_MOCK) return runMock(() => getFollowLessonsMock(customerId))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 意向分层列表 */
export function fetchIntentLayerList(params: {
  page?: number
  pageSize?: number
  tagName?: string
  sopId?: number | string
  status?: string
  stageId?: number | string
  stageName?: string
}) {
  if (USE_MOCK) return runMock(() => getIntentLayerListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 保存意向分层 */
export function saveIntentLayer(
  payload: Parameters<typeof saveIntentLayerMock>[0]
) {
  if (USE_MOCK) return runMock(() => saveIntentLayerMock(payload))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 启用/停用意向分层 */
export function toggleIntentLayer(id: number, status: 'enabled' | 'disabled') {
  if (USE_MOCK) return runMock(() => toggleIntentLayerMock(id, status))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 删除意向分层 */
export function deleteIntentLayer(id: number) {
  if (USE_MOCK) return runMock(() => deleteIntentLayerMock(id))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 意向分层排序 */
export function reorderIntentLayer(ids: number[]) {
  if (USE_MOCK) return runMock(() => reorderIntentLayerMock(ids))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 修改意向分层排序号 */
export function updateIntentLayerSort(id: number, sort: number) {
  if (USE_MOCK) return runMock(() => updateIntentLayerSortMock(id, sort))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 字段引擎列表 */
export function fetchFieldEngineList() {
  if (USE_MOCK) return runMock(() => getFieldEngineListMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 保存字段引擎 */
export function saveFieldEngineList(list: FieldEngineItem[]) {
  if (USE_MOCK) return runMock(() => saveFieldEngineListMock(list))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 客户池列表 */
export function fetchCustomerPoolList(params: Record<string, any>) {
  if (USE_MOCK) return runMock(() => getCustomerPoolListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 客户跟进 */
export function submitCustomerFollow(payload: {
  id: number
  content: string
  stock?: string
  fundAmount?: string
  lessonStatus?: string
  homeworkStatus?: string
  recognition?: string
}) {
  if (USE_MOCK) return runMock(() => followCustomerMock(payload))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 加微统计 */
export function fetchUpgradeWechatStats(params: Record<string, any>) {
  if (USE_MOCK) return runMock(() => getUpgradeWechatStatsMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 加微统计期次选项 */
export function fetchUpgradeClassOptions() {
  if (USE_MOCK) return runMock(() => getUpgradeClassOptionsMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 部门/员工字典 */
export function fetchBizDeptOptions() {
  if (USE_MOCK) return runMock(() => bizDeptOptions)
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 员工字典 */
export function fetchBizEmployeeOptions() {
  if (USE_MOCK) return runMock(() => employeeOptions)
  return Promise.reject(new Error('请开启 Mock 模式'))
}
