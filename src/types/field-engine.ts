/**
 * 字段引擎 V1.1.5 类型定义
 */

/** UI 类型五类 */
export type FieldUiType = 'tag' | 'short' | 'medium' | 'long' | 'action'

/** 表头锁定 */
export type FieldLock = 'none' | 'left' | 'right'

/** 对齐 */
export type FieldAlign = 'left' | 'right'

/** 筛选类型 */
export type FieldFilterType =
  | 'input'
  | 'select'
  | 'multiSelect'
  | 'date'
  | 'dateRange'
  | 'none'

/** UI 类型展示文案与默认列宽/省略规则 */
export const FIELD_UI_TYPE_OPTIONS: Array<{
  value: FieldUiType
  label: string
  tip: string
  defaultWidth: number
  defaultEllipsis: boolean
  defaultRowHeight: number
}> = [
  {
    value: 'tag',
    label: '标识类',
    tip: '姓名、状态、数字',
    defaultWidth: 60,
    defaultEllipsis: false,
    defaultRowHeight: 1
  },
  {
    value: 'short',
    label: '短文本类',
    tip: 'ID、昵称',
    defaultWidth: 100,
    defaultEllipsis: false,
    defaultRowHeight: 1
  },
  {
    value: 'medium',
    label: '中长文本类',
    tip: '电话、课程名、时间',
    defaultWidth: 120,
    defaultEllipsis: false,
    defaultRowHeight: 1
  },
  {
    value: 'long',
    label: '长文本类',
    tip: '时间区间、地址、备注、详情',
    defaultWidth: 160,
    defaultEllipsis: true,
    defaultRowHeight: 2
  },
  {
    value: 'action',
    label: '操作类',
    tip: '操作列',
    defaultWidth: 60,
    defaultEllipsis: true,
    defaultRowHeight: 2
  }
]

/** 按 UI 类型取默认列宽/省略/行高 */
export function getUiTypeDefaults(uiType: FieldUiType) {
  const found = FIELD_UI_TYPE_OPTIONS.find((item) => item.value === uiType)
  return {
    columnWidth: found?.defaultWidth ?? 100,
    valueEllipsis: found?.defaultEllipsis ?? false,
    valueRowHeight: found?.defaultRowHeight ?? 1
  }
}

/** 字段设置（母版 / 页面实例共用） */
export interface FieldSetting {
  id: string
  /** 字段名称 */
  fieldName: string
  /** 字段标识 */
  fieldKey: string
  /** 排序 */
  sort: number
  /** 列表显示 */
  showInList: boolean
  /** 字段隐藏（隐藏后不在列表展示，可在自定义列配置） */
  hidden: boolean
  /** 表头锁定 */
  lock: FieldLock
  /** 对齐 */
  align: FieldAlign
  /** UI 类型 */
  uiType: FieldUiType
  /** 列宽（px） */
  columnWidth: number
  /** 值省略 */
  valueEllipsis: boolean
  /** 值行高（行数） */
  valueRowHeight: number
  /** 值提示（省略后悬停展示全值） */
  valueTooltip: boolean
  /** 字段提示语 */
  fieldTip: string
  /** 可筛选 */
  filterable: boolean
  /** 筛选类型 */
  filterType: FieldFilterType
  /** 筛选字段 key */
  filterKey: string
  /** 筛选值是否接口调用 */
  filterValueApi: boolean
  /** 筛选项配置（静态选项，逗号或换行分隔） */
  filterOptions: string
  /** 筛选高级设置（JSON/说明） */
  filterAdvanced: string
}

/** 母版页面 */
export interface MasterPage {
  id: number
  name: string
  createTime: string
  fields: FieldSetting[]
}

/** 页面实例（页面管理） */
export interface PageInstance {
  id: number
  name: string
  masterId: number
  masterName: string
  deptIds: string[]
  deptNames: string[]
  creator: string
  createTime: string
  fields: FieldSetting[]
}

export interface MasterListParams {
  name?: string
  page?: number
  pageSize?: number
}

export interface PageListParams {
  name?: string
  masterId?: number | string
  deptId?: string
  page?: number
  pageSize?: number
}

export interface CreatePagePayload {
  name: string
  masterId: number
  deptIds: string[]
}

export interface SaveFieldsPayload {
  id: number
  fields: FieldSetting[]
}
