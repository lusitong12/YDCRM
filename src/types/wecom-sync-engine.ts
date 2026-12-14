/**
 * 企微同步引擎 — 策略 / 日志类型与标签枚举
 */

/** 企微路径 */
export type WecomPath = 'remark' | 'description' | 'tag'

/** 更新规范 */
export type UpdateRule = 'overwrite' | 'append' | 'prepend'

/** 备注可选字段 */
export type RemarkField = 'crm_nickname' | 'wecom_nickname'

/** 描述可选字段 */
export type DescField = 'crm_nickname' | 'wecom_nickname' | 'customer_id'

/** 策略状态（由有效期计算） */
export type StrategyStatus = 'pending' | 'active' | 'expired'

/** 同步状态 */
export type SyncStatus = 'idle' | 'syncing' | 'success' | 'failed'

/** 标签类型 */
export type SyncTagType = 'intent' | 'other'

/** 有效期类型 */
export type ValidityType = 'permanent' | 'custom'

/** 同步频率 */
export type SyncFrequency = 'realtime' | 'hourly' | 'daily'

export interface SyncTagItem {
  id: string
  name: string
  type: SyncTagType
}

export interface WecomSyncStrategy {
  id: number
  /** 策略名称 */
  name: string
  /** 适用客户文案摘要，如「全部客户」或意向标签名拼接 */
  audience: string
  /** 适用客户所选标签 id；空表示全部客户 */
  audienceTagIds: string[]
  syncFrequency: SyncFrequency
  deptIds: string[]
  deptNames: string[]
  paths: WecomPath[]
  remarkFields: RemarkField[]
  remarkUpdateRule: UpdateRule
  descFields: DescField[]
  descUpdateRule: UpdateRule
  tags: SyncTagItem[]
  validityType: ValidityType
  /** YYYY-MM-DD HH:mm:ss，自定义有效期 */
  validFrom: string | null
  validTo: string | null
  status: StrategyStatus
  syncStatus: SyncStatus
  lastSyncTime?: string
  createBy: string
  createTime: string
  /** 操作人（与 updateBy 同步） */
  operateBy: string
  /** 操作时间（与 updateTime 同步） */
  operateTime: string
  updateTime: string
  updateBy: string
}

export interface WecomEngineSyncLog {
  id: number
  strategyId: number
  wecomPath: WecomPath
  /** 原企微标识 */
  originalValue: string
  /** 同步后企微标识 */
  syncedValue: string
  /** 应同步企微标识 */
  expectedValue: string
  /** 是否截取 */
  truncated: boolean
  serviceDept: string
  serviceSales: string
  updateTime: string
}

export interface PageResult<T> {
  list: T[]
  total: number
}

export interface TagDictItem {
  id: string
  name: string
  type: SyncTagType
}

export const WECOM_PATH_LABEL: Record<WecomPath, string> = {
  remark: '企微备注',
  description: '企微描述',
  tag: '企微标签'
}

export const UPDATE_RULE_LABEL: Record<UpdateRule, string> = {
  overwrite: '覆盖原有内容',
  append: '在原内容后插入',
  prepend: '在原内容前插入'
}

export const SYNC_FREQUENCY_LABEL: Record<SyncFrequency, string> = {
  realtime: '实时',
  hourly: '每小时',
  daily: '每天'
}

export const REMARK_FIELD_LABEL: Record<RemarkField, string> = {
  crm_nickname: 'CRM客户昵称',
  wecom_nickname: '客户企微昵称'
}

export const DESC_FIELD_LABEL: Record<DescField, string> = {
  crm_nickname: 'CRM客户昵称',
  wecom_nickname: '客户企微昵称',
  customer_id: '客户ID'
}

export const STRATEGY_STATUS_LABEL: Record<StrategyStatus, string> = {
  pending: '未生效',
  active: '生效中',
  expired: '已失效'
}

export const SYNC_STATUS_LABEL: Record<SyncStatus, string> = {
  idle: '未同步',
  syncing: '同步中',
  success: '同步成功',
  failed: '同步失败'
}

export function formatPaths(paths: WecomPath[]) {
  return paths.map((p) => WECOM_PATH_LABEL[p]).join('、')
}

export function formatValidity(
  item: Pick<WecomSyncStrategy, 'validityType' | 'validFrom' | 'validTo'>
) {
  if (item.validityType === 'permanent') return '永久'
  return `${item.validFrom || '-'} ~ ${item.validTo || '-'}`
}

export function calcStrategyStatus(
  validityType: ValidityType,
  validFrom: string | null,
  validTo: string | null,
  now = new Date()
): StrategyStatus {
  if (validityType === 'permanent') return 'active'
  const from = validFrom ? new Date(validFrom.replace(/-/g, '/')) : null
  const to = validTo ? new Date(validTo.replace(/-/g, '/')) : null
  if (from && now < from) return 'pending'
  if (to && now > to) return 'expired'
  return 'active'
}
