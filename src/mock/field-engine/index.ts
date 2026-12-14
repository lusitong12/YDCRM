/**
 * 字段引擎 Mock（模块级变量持久化）
 */

import type {
  CreatePagePayload,
  FieldSetting,
  MasterListParams,
  MasterPage,
  PageInstance,
  PageListParams,
  SaveFieldsPayload
} from '@/types/field-engine'
import { getUiTypeDefaults } from '@/types/field-engine'
import { bizDeptOptions } from '@/mock/sales-intent'

function nowStr() {
  return '2026-08-12 10:00:00'
}

function cloneFields(fields: FieldSetting[]): FieldSetting[] {
  return fields.map((f) => ({ ...f }))
}

function makeField(
  partial: Partial<FieldSetting> &
    Pick<FieldSetting, 'id' | 'fieldName' | 'fieldKey' | 'sort' | 'uiType'>
): FieldSetting {
  const defaults = getUiTypeDefaults(partial.uiType)
  return {
    showInList: true,
    hidden: false,
    lock: 'none',
    align: 'left',
    columnWidth: defaults.columnWidth,
    valueEllipsis: defaults.valueEllipsis,
    valueRowHeight: defaults.valueRowHeight,
    valueTooltip: defaults.valueEllipsis,
    fieldTip: '',
    filterable: false,
    filterType: 'none',
    filterKey: '',
    filterValueApi: false,
    filterOptions: '',
    filterAdvanced: '',
    ...partial
  }
}

const seedMasterFields: FieldSetting[] = [
  makeField({
    id: 'mf1',
    fieldName: '客户名称',
    fieldKey: 'customerName',
    sort: 1,
    uiType: 'short',
    lock: 'left',
    filterable: true,
    filterType: 'input',
    filterKey: 'customerName'
  }),
  makeField({
    id: 'mf2',
    fieldName: '手机号',
    fieldKey: 'mobile',
    sort: 2,
    uiType: 'medium',
    filterable: true,
    filterType: 'input',
    filterKey: 'mobile'
  }),
  makeField({
    id: 'mf3',
    fieldName: '意向分层',
    fieldKey: 'intentLayer',
    sort: 3,
    uiType: 'tag',
    filterable: true,
    filterType: 'select',
    filterKey: 'intentLayerId',
    filterValueApi: true
  }),
  makeField({
    id: 'mf4',
    fieldName: '当前服务销售',
    fieldKey: 'currentSales',
    sort: 4,
    uiType: 'short',
    showInList: true
  }),
  makeField({
    id: 'mf5',
    fieldName: '加微状态',
    fieldKey: 'friendStatus',
    sort: 5,
    uiType: 'tag',
    filterable: true,
    filterType: 'select',
    filterKey: 'friendStatus',
    filterOptions: '已加微,未加微,已删微'
  }),
  makeField({
    id: 'mf6',
    fieldName: '最近跟进',
    fieldKey: 'lastFollow',
    sort: 6,
    uiType: 'long',
    fieldTip: '展示最近一次跟进摘要'
  }),
  makeField({
    id: 'mf7',
    fieldName: '期次',
    fieldKey: 'className',
    sort: 7,
    uiType: 'medium',
    filterable: true,
    filterType: 'multiSelect',
    filterKey: 'classNames',
    filterValueApi: true
  }),
  makeField({
    id: 'mf8',
    fieldName: 'SOP',
    fieldKey: 'sopName',
    sort: 8,
    uiType: 'short',
    filterable: true,
    filterType: 'select',
    filterKey: 'sopId',
    filterValueApi: true
  }),
  makeField({
    id: 'mf9',
    fieldName: '阶段',
    fieldKey: 'stageName',
    sort: 9,
    uiType: 'tag',
    filterable: true,
    filterType: 'select',
    filterKey: 'stageId',
    filterValueApi: true
  }),
  makeField({
    id: 'mf10',
    fieldName: '企微描述',
    fieldKey: 'wecomDesc',
    sort: 10,
    uiType: 'long',
    showInList: true,
    fieldTip: '同步至企微的描述摘要'
  }),
  makeField({
    id: 'mf11',
    fieldName: '行为标签',
    fieldKey: 'behaviorTags',
    sort: 11,
    uiType: 'tag',
    filterable: true,
    filterType: 'multiSelect',
    filterKey: 'behaviorTagIds',
    filterValueApi: true
  }),
  makeField({
    id: 'mf12',
    fieldName: '操作',
    fieldKey: 'actions',
    sort: 12,
    uiType: 'action',
    lock: 'right',
    showInList: true,
    filterable: false
  })
]

/** 第二母版：待办任务（演示多母版） */
const seedTodoMasterFields: FieldSetting[] = [
  makeField({
    id: 'tf1',
    fieldName: '任务名称',
    fieldKey: 'taskName',
    sort: 1,
    uiType: 'medium',
    lock: 'left',
    filterable: true,
    filterType: 'input',
    filterKey: 'taskName'
  }),
  makeField({
    id: 'tf2',
    fieldName: '客户名称',
    fieldKey: 'customerName',
    sort: 2,
    uiType: 'short',
    filterable: true,
    filterType: 'input',
    filterKey: 'customerName'
  }),
  makeField({
    id: 'tf3',
    fieldName: '截止时间',
    fieldKey: 'deadline',
    sort: 3,
    uiType: 'medium',
    filterable: true,
    filterType: 'dateRange',
    filterKey: 'deadlineRange'
  }),
  makeField({
    id: 'tf4',
    fieldName: '状态',
    fieldKey: 'status',
    sort: 4,
    uiType: 'tag',
    filterable: true,
    filterType: 'select',
    filterKey: 'status',
    filterOptions: '待处理,已完成,已取消'
  }),
  makeField({
    id: 'tf5',
    fieldName: '操作',
    fieldKey: 'actions',
    sort: 5,
    uiType: 'action',
    lock: 'right'
  })
]

let masters: MasterPage[] = [
  {
    id: 1,
    name: '我的客户池母版',
    createTime: '2026-08-01 09:00:00',
    fields: cloneFields(seedMasterFields)
  },
  {
    id: 2,
    name: '待办任务母版',
    createTime: '2026-08-05 10:00:00',
    fields: cloneFields(seedTodoMasterFields)
  }
]

let pages: PageInstance[] = [
  {
    id: 1,
    name: '我的客户池',
    masterId: 1,
    masterName: '我的客户池母版',
    deptIds: ['d1', 'd2'],
    deptNames: ['营销服务中心', '营销服务中心-销售服务部'],
    creator: '系统管理员',
    createTime: '2026-08-01 09:30:00',
    fields: cloneFields(seedMasterFields)
  },
  {
    id: 2,
    name: '待办任务',
    masterId: 2,
    masterName: '待办任务母版',
    deptIds: ['d2', 'd3'],
    deptNames: ['营销服务中心-销售服务部', '营销服务中心-销售服务部-销售一部'],
    creator: '运营小李',
    createTime: '2026-08-05 11:00:00',
    fields: cloneFields(seedTodoMasterFields)
  }
]

let nextPageId = 3
let nextFieldSeq = 100

function resolveDeptNames(deptIds: string[]) {
  return deptIds.map((id) => bizDeptOptions.find((d) => d.id === id)?.name || id)
}

function normalizeFields(fields: FieldSetting[]): FieldSetting[] {
  return fields
    .map((f, index) => ({
      ...f,
      fieldName: (f.fieldName || '').trim(),
      fieldKey: (f.fieldKey || '').trim(),
      sort: index + 1
    }))
    .sort((a, b) => a.sort - b.sort)
}

function validateFields(fields: FieldSetting[]) {
  const names = new Set<string>()
  const keys = new Set<string>()
  for (const f of fields) {
    if (!f.fieldName) throw new Error('字段名称不能为空')
    if (!f.fieldKey) throw new Error('字段标识不能为空')
    if (names.has(f.fieldName)) throw new Error(`字段名称重复：${f.fieldName}`)
    if (keys.has(f.fieldKey)) throw new Error(`字段标识重复：${f.fieldKey}`)
    names.add(f.fieldName)
    keys.add(f.fieldKey)
  }
}

/** 母版列表 */
export function getMasterListMock(params: MasterListParams = {}) {
  const { name = '', page = 1, pageSize = 20 } = params
  let list = [...masters]
  if (name) {
    list = list.filter((item) => item.name.includes(name))
  }
  list.sort((a, b) => (a.createTime < b.createTime ? 1 : -1))
  const start = (page - 1) * pageSize
  return {
    list: list.slice(start, start + Number(pageSize)).map((m) => ({
      ...m,
      fields: cloneFields(m.fields)
    })),
    total: list.length
  }
}

/** 母版下拉选项 */
export function getMasterOptionsMock() {
  return masters.map((m) => ({ id: m.id, name: m.name }))
}

/** 母版详情 */
export function getMasterDetailMock(id: number) {
  const item = masters.find((m) => m.id === id)
  if (!item) throw new Error('母版不存在')
  return { ...item, fields: cloneFields(item.fields) }
}

/** 保存母版字段设置 */
export function saveMasterFieldsMock(payload: SaveFieldsPayload) {
  const item = masters.find((m) => m.id === payload.id)
  if (!item) throw new Error('母版不存在')
  const fields = normalizeFields(payload.fields)
  validateFields(fields)
  item.fields = cloneFields(fields)
  return getMasterDetailMock(item.id)
}

/** 页面列表 */
export function getPageListMock(params: PageListParams = {}) {
  const { name = '', masterId, deptId = '', page = 1, pageSize = 20 } = params
  let list = [...pages]
  if (name) {
    list = list.filter((item) => item.name.includes(name))
  }
  if (masterId !== undefined && masterId !== null && masterId !== '') {
    const mid = Number(masterId)
    list = list.filter((item) => item.masterId === mid)
  }
  if (deptId) {
    list = list.filter((item) => item.deptIds.includes(deptId))
  }
  list.sort((a, b) => (a.createTime < b.createTime ? 1 : -1))
  const start = (page - 1) * pageSize
  return {
    list: list.slice(start, start + Number(pageSize)).map((p) => ({
      ...p,
      fields: cloneFields(p.fields)
    })),
    total: list.length
  }
}

/** 页面详情 */
export function getPageDetailMock(id: number) {
  const item = pages.find((p) => p.id === id)
  if (!item) throw new Error('页面不存在')
  return { ...item, fields: cloneFields(item.fields) }
}

/** 新增页面实例（从母版复制字段） */
export function createPageMock(payload: CreatePagePayload) {
  const name = payload.name.trim()
  if (!name) throw new Error('请填写页面名称')
  if (name.length > 100) throw new Error('页面名称不能超过100字符')
  if (pages.some((p) => p.name === name)) throw new Error('页面名称已存在')
  if (!payload.masterId) throw new Error('请选择页面母版')
  const master = masters.find((m) => m.id === payload.masterId)
  if (!master) throw new Error('母版不存在')
  const deptIds = payload.deptIds || []
  const item: PageInstance = {
    id: nextPageId++,
    name,
    masterId: master.id,
    masterName: master.name,
    deptIds: [...deptIds],
    deptNames: resolveDeptNames(deptIds),
    creator: '当前用户',
    createTime: nowStr(),
    fields: cloneFields(master.fields)
  }
  pages.unshift(item)
  return getPageDetailMock(item.id)
}

/** 保存页面字段设置 */
export function savePageFieldsMock(payload: SaveFieldsPayload) {
  const item = pages.find((p) => p.id === payload.id)
  if (!item) throw new Error('页面不存在')
  const fields = normalizeFields(payload.fields)
  validateFields(fields)
  item.fields = cloneFields(fields)
  return getPageDetailMock(item.id)
}

/** 删除页面 */
export function deletePageMock(id: number) {
  const idx = pages.findIndex((p) => p.id === id)
  if (idx < 0) throw new Error('页面不存在')
  pages.splice(idx, 1)
  return true
}

/** 生成新字段 id（供前端新增行） */
export function nextFieldIdMock() {
  nextFieldSeq += 1
  return `nf${nextFieldSeq}`
}

/** 供调试：重置种子（一般不调用） */
export function __resetFieldEngineMock() {
  masters = [
    {
      id: 1,
      name: '我的客户池母版',
      createTime: '2026-08-01 09:00:00',
      fields: cloneFields(seedMasterFields)
    },
    {
      id: 2,
      name: '待办任务母版',
      createTime: '2026-08-05 10:00:00',
      fields: cloneFields(seedTodoMasterFields)
    }
  ]
  pages = [
    {
      id: 1,
      name: '我的客户池',
      masterId: 1,
      masterName: '我的客户池母版',
      deptIds: ['d1', 'd2'],
      deptNames: ['营销服务中心', '营销服务中心-销售服务部'],
      creator: '系统管理员',
      createTime: '2026-08-01 09:30:00',
      fields: cloneFields(seedMasterFields)
    },
    {
      id: 2,
      name: '待办任务',
      masterId: 2,
      masterName: '待办任务母版',
      deptIds: ['d2', 'd3'],
      deptNames: ['营销服务中心-销售服务部', '营销服务中心-销售服务部-销售一部'],
      creator: '运营小李',
      createTime: '2026-08-05 11:00:00',
      fields: cloneFields(seedTodoMasterFields)
    }
  ]
  nextPageId = 3
}
