/**
 * 业务配置 / 引擎 / 客户池 / 加微统计 Mock
 */

import type {
  FieldEngineItem,
  FollowLessonItem,
  IntentLayerItem,
  PageResult,
  SopItem,
  StageItem,
  StageTimeRule
} from '@/types/sales-intent'
import {
  formatTimeRule,
  summarizeConditionGroups,
  summarizeIntentConditions
} from '@/types/sales-intent'
import { rebuildSopRefFlags } from '@/mock/sop-flow/rebuild-refs'
import { sopFlowDb } from '@/mock/sop-flow/store'
import { getCustomerBehaviorTagNamesMock } from '@/mock/behavior-tags/store'
import { bizDeptOptions, db, employeeOptions } from './store'
import { getUpgradeClassOptionsMock, getUpgradeWechatStatsMock } from './upgrade-wechat'

export { bizDeptOptions, employeeOptions, getUpgradeClassOptionsMock, getUpgradeWechatStatsMock }

function nowText() {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

function paginate<T>(list: T[], page = 1, pageSize = 20): PageResult<T> {
  const p = Number(page) || 1
  const size = Number(pageSize) || 20
  const start = (p - 1) * size
  return { list: list.slice(start, start + size), total: list.length }
}

/** 课程类型列表 */
export function getCourseTypeListMock(params: { page?: number; pageSize?: number; name?: string }) {
  let list = [...db.courseTypeList]
  if (params.name) list = list.filter((i) => i.name.includes(params.name!.trim()))
  return paginate(list, params.page, params.pageSize)
}

/** 更新课程类型上课天数 */
export function updateCourseTypeDaysMock(id: number, classDays: number) {
  const item = db.courseTypeList.find((i) => i.id === Number(id))
  if (!item) throw new Error('课程类型不存在')
  if (!Number.isInteger(classDays) || classDays < 1) throw new Error('上课天数须为正整数')
  item.classDays = classDays
  item.updateTime = nowText()
  return item
}

/** 期次列表 */
export function getClassListMock(params: { page?: number; pageSize?: number; name?: string; courseTypeId?: number | string }) {
  let list = [...db.classList].sort((a, b) => (a.createTime < b.createTime ? 1 : -1))
  if (params.name) list = list.filter((i) => i.name.includes(params.name!.trim()))
  if (params.courseTypeId) list = list.filter((i) => i.courseTypeId === Number(params.courseTypeId))
  return paginate(list, params.page, params.pageSize)
}

export function getCourseTypeOptionsMock() {
  return db.courseTypeList.map((i) => ({ id: i.id, name: i.name }))
}

/** SOP */
export function getSopListMock(params: {
  page?: number
  pageSize?: number
  name?: string
  status?: string
  courseType?: string
}) {
  let list = [...db.sopList].sort((a, b) => (a.createTime < b.createTime ? 1 : -1))
  if (params.name) list = list.filter((i) => i.name.includes(params.name!.trim()))
  if (params.status) list = list.filter((i) => i.status === params.status)
  if (params.courseType) list = list.filter((i) => i.courseType === params.courseType)
  return paginate(list, params.page, params.pageSize)
}

export function saveSopMock(payload: Partial<SopItem> & { name: string; courseType?: string }) {
  if (!payload.name?.trim()) throw new Error('请填写SOP名称')
  if (payload.name.length > 100) throw new Error('SOP名称最多100字')
  if ((payload.description || '').length > 1000) throw new Error('SOP说明最多1000字')
  if (!payload.courseType?.trim()) throw new Error('请选择课程类型')
  const deptIds = payload.deptIds || []
  const conflict = db.sopList.find(
    (s) =>
      s.status === 'enabled' &&
      s.id !== payload.id &&
      s.deptIds.some((d) => deptIds.includes(d))
  )
  if (conflict && (payload.status ?? 'enabled') === 'enabled') {
    throw new Error(`${conflict.deptNames.join('、')}，的${conflict.name}目前在启用`)
  }
  if (payload.id) {
    const item = db.sopList.find((i) => i.id === payload.id)
    if (!item) throw new Error('SOP不存在')
    if (item.status === 'enabled') throw new Error('启用状态不可编辑，请先禁用')
    Object.assign(item, {
      name: payload.name,
      description: payload.description || '',
      courseType: payload.courseType,
      deptIds,
      deptNames: deptIds.map((id) => bizDeptOptions.find((d) => d.id === id)?.name || id),
      status: payload.status || item.status
    })
    return item
  }
  const item: SopItem = {
    id: Date.now(),
    name: payload.name,
    description: payload.description || '',
    type: '班服SOP',
    courseType: payload.courseType,
    deptIds,
    deptNames: deptIds.map((id) => bizDeptOptions.find((d) => d.id === id)?.name || id),
    status: payload.status || 'disabled',
    createTime: nowText(),
    hasLeadData: false,
    referencedByStage: false
  }
  db.sopList.unshift(item)
  return item
}

export function toggleSopMock(id: number, status: SopItem['status']) {
  const item = db.sopList.find((i) => i.id === Number(id))
  if (!item) throw new Error('SOP不存在')
  item.status = status
  rebuildSopRefFlags()
  return item
}

export function copySopMock(id: number) {
  const source = db.sopList.find((i) => i.id === Number(id))
  if (!source) throw new Error('SOP不存在')
  const item: SopItem = {
    ...source,
    id: Date.now(),
    name: `${source.name}（副本）`,
    status: 'disabled',
    createTime: nowText(),
    hasLeadData: false,
    referencedByStage: false,
    deptIds: [...source.deptIds],
    deptNames: [...source.deptNames]
  }
  db.sopList.unshift(item)
  return item
}

export function deleteSopMock(id: number) {
  const item = db.sopList.find((i) => i.id === Number(id))
  if (!item) throw new Error('SOP不存在')
  if (item.status === 'enabled') throw new Error('启用状态不可删除')
  if (item.referencedByStage) throw new Error('有阶段引用，不可删除')
  if (item.hasLeadData) throw new Error('已产生相关线索数据，不可删除')
  db.sopList = db.sopList.filter((i) => i.id !== Number(id))
  delete sopFlowDb[Number(id)]
  rebuildSopRefFlags()
  return { success: true }
}

export function getSopOptionsMock(params?: { courseType?: string; enabledOnly?: boolean }) {
  let list = [...db.sopList]
  if (params?.courseType) list = list.filter((i) => i.courseType === params.courseType)
  if (params?.enabledOnly) list = list.filter((i) => i.status === 'enabled')
  return list.map((i) => ({ id: i.id, name: i.name, courseType: i.courseType }))
}

/** 阶段 */
export function getStageListMock(params: { page?: number; pageSize?: number; name?: string; sopId?: number | string }) {
  let list = [...db.stageList].sort((a, b) => (a.createTime < b.createTime ? 1 : -1))
  if (params.name) list = list.filter((i) => i.name.includes(params.name!.trim()))
  if (params.sopId) list = list.filter((i) => i.sopId === Number(params.sopId))
  return paginate(list, params.page, params.pageSize)
}

export function saveStageMock(
  payload: Partial<StageItem> & {
    name: string
    sopId: number
    courseType: string
    startConfig: StageTimeRule
    endConfig: StageTimeRule
  }
) {
  if (!payload.name?.trim()) throw new Error('请填写阶段名称')
  if (payload.name.length > 15) throw new Error('阶段名称最多15字')
  if (!payload.startConfig?.anchor || !payload.endConfig?.anchor) throw new Error('请配置开始/结束时间')
  const dup = db.stageList.find(
    (s) => s.name === payload.name && s.sopId === payload.sopId && s.id !== payload.id
  )
  if (dup) throw new Error('阶段名称已存在')
  const sop = db.sopList.find((s) => s.id === payload.sopId)
  const startRule = formatTimeRule(payload.startConfig)
  const endRule = formatTimeRule(payload.endConfig)
  if (payload.id) {
    const item = db.stageList.find((i) => i.id === payload.id)
    if (!item) throw new Error('阶段不存在')
    Object.assign(item, {
      name: payload.name,
      sopId: payload.sopId,
      sopName: sop?.name || '',
      courseType: payload.courseType,
      startConfig: { ...payload.startConfig },
      endConfig: { ...payload.endConfig },
      startRule,
      endRule
    })
    return item
  }
  const item: StageItem = {
    id: Date.now(),
    name: payload.name,
    sopId: payload.sopId,
    sopName: sop?.name || '',
    courseType: payload.courseType,
    startConfig: { ...payload.startConfig },
    endConfig: { ...payload.endConfig },
    startRule,
    endRule,
    createTime: nowText(),
    hasIntentLayer: false
  }
  db.stageList.unshift(item)
  return item
}

export function getStageOptionsMock(sopId?: number | string) {
  let list = [...db.stageList]
  if (sopId) list = list.filter((i) => i.sopId === Number(sopId))
  return list.map((i) => ({ id: i.id, name: i.name, sopId: i.sopId }))
}

function refreshStageIntentFlags() {
  db.stageList.forEach((stage) => {
    stage.hasIntentLayer = db.intentLayerList.some((i) => i.stageId === stage.id)
  })
}

export function deleteStageMock(id: number) {
  refreshStageIntentFlags()
  const item = db.stageList.find((i) => i.id === Number(id))
  if (!item) throw new Error('阶段不存在')
  if (item.hasIntentLayer) throw new Error('请先解除意向分层中的阶段关系')
  db.stageList = db.stageList.filter((i) => i.id !== Number(id))
  return { success: true }
}

/** 意向分层 */
export function getIntentLayerListMock(params: {
  page?: number
  pageSize?: number
  tagName?: string
  sopId?: number | string
  status?: string
  stageId?: number | string
  stageName?: string
}) {
  let list = [...db.intentLayerList].sort((a, b) => a.sort - b.sort)
  if (params.tagName) list = list.filter((i) => i.tagName.includes(params.tagName!.trim()))
  if (params.sopId) list = list.filter((i) => i.sopId === Number(params.sopId))
  if (params.status) list = list.filter((i) => i.status === params.status)
  if (params.stageId) list = list.filter((i) => i.stageId === Number(params.stageId))
  if (params.stageName?.trim()) {
    const q = params.stageName.trim()
    list = list.filter((i) => (i.stageName || '').includes(q))
  }
  return paginate(list, params.page, params.pageSize)
}

export function saveIntentLayerMock(
  payload: Partial<IntentLayerItem> & {
    tagName: string
    sopId: number
    color: string
    conditions: IntentLayerItem['conditions']
  }
) {
  if (!payload.tagName?.trim()) throw new Error('请选择意向标签')
  if (!payload.conditions) throw new Error('请配置分层条件')
  const sop = db.sopList.find((s) => s.id === payload.sopId)
  const stage = payload.stageId ? db.stageList.find((s) => s.id === payload.stageId) : undefined
  const conditionsSummary =
    summarizeConditionGroups(payload.conditionGroups) ||
    summarizeIntentConditions(payload.conditions)
  if (payload.id) {
    const item = db.intentLayerList.find((i) => i.id === payload.id)
    if (!item) throw new Error('记录不存在')
    Object.assign(item, {
      tagName: payload.tagName,
      sopId: payload.sopId,
      sopName: sop?.name || '',
      stageId: payload.stageId,
      stageName: stage?.name || '',
      color: payload.color,
      remark: payload.remark || '',
      conditions: { ...payload.conditions },
      conditionGroups: payload.conditionGroups
        ? payload.conditionGroups.map((g) => ({
            id: g.id,
            rules: g.rules.map((r) => ({ ...r }))
          }))
        : item.conditionGroups,
      conditionsSummary,
      status: payload.status || item.status
    })
    refreshStageIntentFlags()
    return item
  }
  const maxSort = db.intentLayerList.reduce((m, i) => Math.max(m, i.sort), 0)
  const item: IntentLayerItem = {
    id: Date.now(),
    sort: maxSort + 1,
    tagName: payload.tagName,
    sopId: payload.sopId,
    sopName: sop?.name || '',
    stageId: payload.stageId,
    stageName: stage?.name || '',
    color: payload.color,
    remark: payload.remark || '',
    status: 'enabled',
    conditions: { ...payload.conditions },
    conditionGroups: payload.conditionGroups
      ? payload.conditionGroups.map((g) => ({
          id: g.id,
          rules: g.rules.map((r) => ({ ...r }))
        }))
      : undefined,
    conditionsSummary,
    createTime: nowText()
  }
  db.intentLayerList.push(item)
  refreshStageIntentFlags()
  return item
}

export function getFollowLessonsMock(customerId: number): FollowLessonItem[] {
  void customerId
  return [
    { dayLabel: '第3天', date: '2026-08-10', links: ['微', '微+手'], bookStatus: 'success' },
    { dayLabel: '第4天', date: '2026-08-11', links: ['微', '手'], bookStatus: '' },
    { dayLabel: '第5天', date: '2026-08-12', links: ['微+手'], bookStatus: 'fail' }
  ]
}

export function toggleIntentLayerMock(id: number, status: 'enabled' | 'disabled') {
  const item = db.intentLayerList.find((i) => i.id === Number(id))
  if (!item) throw new Error('记录不存在')
  item.status = status
  return item
}

export function deleteIntentLayerMock(id: number) {
  const item = db.intentLayerList.find((i) => i.id === Number(id))
  if (!item) throw new Error('记录不存在')
  if (item.status === 'enabled') throw new Error('启用状态不可删除，请先停用')
  db.intentLayerList = db.intentLayerList.filter((i) => i.id !== Number(id))
  refreshStageIntentFlags()
  return { success: true }
}

export function reorderIntentLayerMock(ids: number[]) {
  ids.forEach((id, index) => {
    const item = db.intentLayerList.find((i) => i.id === id)
    if (item) item.sort = index + 1
  })
  return { success: true }
}

/** 修改意向分层排序号 */
export function updateIntentLayerSortMock(id: number, sort: number) {
  if (!Number.isInteger(sort) || sort < 0 || sort > 9999) {
    throw new Error('排序须为0-9999的整数')
  }
  const item = db.intentLayerList.find((i) => i.id === Number(id))
  if (!item) throw new Error('记录不存在')
  item.sort = sort
  return item
}

/** 字段引擎 */
export function getFieldEngineListMock() {
  return [...db.fieldEngineList].sort((a, b) => a.sort - b.sort)
}

export function saveFieldEngineListMock(list: FieldEngineItem[]) {
  db.fieldEngineList = list.map((item, index) => ({ ...item, sort: index + 1 }))
  return getFieldEngineListMock()
}

/** 客户池 */
export function getCustomerPoolListMock(params: {
  page?: number
  pageSize?: number
  tab?: string
  className?: string
  sopName?: string
  deptName?: string
  employeeName?: string
  intentTag?: string
  friendStatus?: string
  newPurchaseLevel?: string
  keyword?: string
  bubbleCountMin?: number | string
  ordered?: string
  openedAccount?: string
}) {
  let list = [...db.customerPoolList]
  const tab = params.tab || 'all'
  if (tab && tab !== 'all') {
    list = list.filter((i) => i.tab === tab)
  }
  if (params.className) list = list.filter((i) => i.className === params.className)
  if (params.sopName) list = list.filter((i) => i.sopName === params.sopName)
  if (params.deptName) {
    const depts = params.deptName.split(',').filter(Boolean)
    list = list.filter((i) => depts.some((d) => i.deptName.includes(d)))
  }
  if (params.employeeName) list = list.filter((i) => params.employeeName!.split(',').includes(i.serviceSales))
  if (params.intentTag) list = list.filter((i) => i.intentTag === params.intentTag)
  if (params.friendStatus) list = list.filter((i) => i.friendStatus === params.friendStatus)
  if (params.newPurchaseLevel) {
    list = list.filter((i) => i.newPurchaseLevel === params.newPurchaseLevel)
  }
  if (params.bubbleCountMin !== undefined && params.bubbleCountMin !== '') {
    list = list.filter((i) => i.bubbleCount >= Number(params.bubbleCountMin))
  }
  if (params.ordered === 'true' || params.ordered === 'false') {
    list = list.filter((i) => i.ordered === (params.ordered === 'true'))
  }
  if (params.openedAccount === 'true' || params.openedAccount === 'false') {
    list = list.filter((i) => i.openedAccount === (params.openedAccount === 'true'))
  }
  if (params.keyword) {
    const k = params.keyword.trim()
    list = list.filter(
      (i) => i.customerName.includes(k) || i.customerNickname.includes(k) || i.mobile.includes(k)
    )
  }
  const withTags = list.map((i) => {
    // 按行所属期次取标签，避免未筛班时串入其他期次标签
    const behaviorTags = getCustomerBehaviorTagNamesMock(i.customerId, i.className)
    return {
      ...i,
      behaviorTags,
      clueTags: behaviorTags.join(',')
    }
  })
  return paginate(withTags, params.page, params.pageSize)
}

const followRecords: Array<{
  id: number
  content: string
  stock?: string
  fundAmount?: string
  lessonStatus?: string
  homeworkStatus?: string
  recognition?: string
  time: string
}> = []

export function followCustomerMock(payload: {
  id: number
  content: string
  stock?: string
  fundAmount?: string
  lessonStatus?: string
  homeworkStatus?: string
  recognition?: string
}) {
  if (!payload.content?.trim()) throw new Error('请填写沟通内容')
  const record = {
    id: payload.id,
    content: payload.content.trim(),
    stock: payload.stock,
    fundAmount: payload.fundAmount,
    lessonStatus: payload.lessonStatus,
    homeworkStatus: payload.homeworkStatus,
    recognition: payload.recognition,
    time: nowText()
  }
  followRecords.unshift(record)
  return { success: true, ...record }
}
