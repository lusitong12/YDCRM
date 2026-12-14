/**
 * 建期建班 API
 */

import type {
  AutoStrategySavePayload,
  CourseStageQuery,
  CourseStageSavePayload,
  EnableStatus,
  TermQuery,
  TermSavePayload,
  TermTypeSavePayload
} from '@/types/period-class'
import * as mock from '@/mock/period-class'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

function mockResponse<T>(data: T) {
  return new Promise<{ code: number; data: T; message: string }>((resolve) => {
    setTimeout(() => resolve({ code: 200, data, message: 'success' }), 220)
  })
}

function runMock<T>(fn: () => T) {
  try {
    return mockResponse(fn())
  } catch (error) {
    return Promise.reject(error)
  }
}

function ensureMock() {
  if (!USE_MOCK) return Promise.reject(new Error('请开启 Mock 模式'))
  return null
}

/** 品牌机构选项 */
export function fetchPcBrandOptions(onlyEnabled = true) {
  return ensureMock() || runMock(() => mock.getBrandOptionsMock(onlyEnabled))
}

/** 员工选项 */
export function fetchPcEmpOptions(activeOnly = false) {
  return ensureMock() || runMock(() => mock.getEmpOptionsMock({ activeOnly }))
}

/** 课程阶段列表 */
export function fetchCourseStageList(params: CourseStageQuery) {
  return ensureMock() || runMock(() => mock.getStageListMock(params))
}

/** 启用中的课程阶段 */
export function fetchEnabledCourseStages() {
  return ensureMock() || runMock(() => mock.getEnabledStagesMock())
}

/** 保存课程阶段 */
export function saveCourseStage(payload: CourseStageSavePayload) {
  return ensureMock() || runMock(() => mock.saveStageMock(payload))
}

/** 批量启停课程阶段 */
export function setCourseStagesStatus(ids: number[], status: EnableStatus) {
  return ensureMock() || runMock(() => mock.setStagesStatusMock(ids, status))
}

/** 批量删除课程阶段 */
export function deleteCourseStages(ids: number[]) {
  return ensureMock() || runMock(() => mock.deleteStagesMock(ids))
}

/** 期型列表 */
export function fetchTermTypeList(params: { page?: number; pageSize?: number; name?: string }) {
  return ensureMock() || runMock(() => mock.getTermTypeListMock(params))
}

/** 期型详情 */
export function fetchTermTypeDetail(id: number) {
  return ensureMock() || runMock(() => mock.getTermTypeDetailMock(id))
}

/** 保存期型 */
export function saveTermType(payload: TermTypeSavePayload) {
  return ensureMock() || runMock(() => mock.saveTermTypeMock(payload))
}

/** 自动建期策略列表 */
export function fetchAutoStrategyList(params: { page?: number; pageSize?: number; name?: string }) {
  return ensureMock() || runMock(() => mock.getStrategyListMock(params))
}

/** 策略详情 */
export function fetchAutoStrategyDetail(id: number) {
  return ensureMock() || runMock(() => mock.getStrategyDetailMock(id))
}

/** 保存策略 */
export function saveAutoStrategy(payload: AutoStrategySavePayload) {
  return ensureMock() || runMock(() => mock.saveStrategyMock(payload))
}

/** 期次列表 */
export function fetchPcTermList(params: TermQuery) {
  return ensureMock() || runMock(() => mock.getTermListMock(params))
}

/** 销售工作台 · 我的期次 */
export function fetchMyTermList(params: TermQuery) {
  return ensureMock() || runMock(() => mock.getMyTermListMock(params))
}

/** 新工作台 · 期次统计 */
export function fetchTermStatsList(params: { name?: string } = {}) {
  return ensureMock() || runMock(() => mock.getTermStatsListMock(params))
}

/** 期次详情 */
export function fetchPcTermDetail(id: number) {
  return ensureMock() || runMock(() => mock.getTermDetailMock(id))
}

/** 保存期次 */
export function savePcTerm(payload: TermSavePayload) {
  return ensureMock() || runMock(() => mock.saveTermMock(payload))
}

/** 分班派量看板 */
export function fetchAssignBoard(termId: number) {
  return ensureMock() || runMock(() => mock.getAssignBoardMock(termId))
}

/** 新增班级（按班主任批量建班） */
export function createPcClasses(termId: number, teacherIds: number[]) {
  return ensureMock() || runMock(() => mock.createClassesMock(termId, teacherIds))
}

/** 变更班主任 */
export function changeClassTeacher(classId: number, newTeacherId: number, reason: string) {
  return ensureMock() || runMock(() => mock.changeTeacherMock(classId, newTeacherId, reason))
}

/** 班级详情 */
export function fetchPcClassDetail(classId: number) {
  return ensureMock() || runMock(() => mock.getClassDetailMock(classId))
}

/** 学员列表（新购） */
export function fetchPcStudentList(params: {
  page?: number
  pageSize?: number
  teacherIds?: number[]
  name?: string
}) {
  return ensureMock() || runMock(() => mock.getStudentListMock(params))
}

/** 调期转班记录 */
export function fetchPcTransferLogs(params: {
  page?: number
  pageSize?: number
  customerId?: string
}) {
  return ensureMock() || runMock(() => mock.getTransferLogsMock(params))
}

/** 手动调期转班 */
export function submitPcTransfer(payload: {
  studentIds: number[]
  toTermId: number
  toTeacherId?: number
  toClassId: number
  reason: string
}) {
  return ensureMock() || runMock(() => mock.transferStudentMock(payload))
}
