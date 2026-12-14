/** 未加微预警配置（分配时间 = 客户归属变更时间） */

import type { AlertStatus, CustomerScopeType, LeaderTarget, ReminderDayType } from '@/types/kexiang-alert'
import type { RuleType } from '@/types/wecom-push'

export type { AlertStatus, CustomerScopeType, LeaderTarget, ReminderDayType }

export type StaffRole = 'sales' | 'cs'
export type NotifyChannel = 'crm' | 'wecom'
/** 未加微预警适用的加微状态（不含已加微） */
export type WecomNotAddedAddStatus = 'never' | 'deleted'

export interface WecomNotAddedConditionGroup {
  /** 分配规则类型（对齐推企微码策略） */
  assignRuleTypes: RuleType[]
  followStages: string[]
  intentLevels: string[]
}

export interface WecomNotAddedAlertItem {
  id: number
  name: string
  status: AlertStatus
  /** 提醒对象：业务 / 客服 */
  staffRoles: StaffRole[]
  /** 提醒渠道：CRM / 企微 */
  notifyChannels: NotifyChannel[]
  customerScope: CustomerScopeType
  /** 客户范围 · 加微状态（多选：未加微 / 已删微） */
  addWechatStatuses: WecomNotAddedAddStatus[]
  conditions: WecomNotAddedConditionGroup[]
  /** 分配后首次提醒（分钟） */
  employeeRemindMinutes: number
  /** 提醒频率（分钟） */
  employeeIntervalMinutes: number
  /** 最大提醒次数，0 表示不限制 */
  maxRemindTimes: number
  leaderRemindEnabled: AlertStatus
  leaderRemindMinutes?: number
  leaderIntervalMinutes?: number
  leaderTargets: LeaderTarget[]
  autoEndEnabled: AlertStatus
  autoEndMinutes?: number
  deptIds: string[]
  deptNames: string[]
  reminderDayType: ReminderDayType
  startTime: string
  endTime: string
  remark: string
  createTime: string
  updateBy: string
  updateTime: string
}

export interface PageResult<T> {
  list: T[]
  total: number
}

export const STAFF_ROLE_LABEL: Record<StaffRole, string> = {
  sales: '业务（销售）',
  cs: '客服'
}

export const NOTIFY_CHANNEL_LABEL: Record<NotifyChannel, string> = {
  crm: 'CRM 待办',
  wecom: '企微应用消息'
}

export const ADD_WECHAT_STATUS_LABEL: Record<WecomNotAddedAddStatus, string> = {
  never: '未加微',
  deleted: '已删微'
}

export const ADD_WECHAT_STATUS_OPTIONS: WecomNotAddedAddStatus[] = ['never', 'deleted']

export {
  REMINDER_DAY_LABEL,
  LEADER_TARGET_LABEL,
  FOLLOW_STAGE_OPTIONS,
  INTENT_LEVEL_OPTIONS
} from '@/types/kexiang-alert'

/** 未加微预警客户条件空组 */
export function emptyWecomNotAddedCondition(): WecomNotAddedConditionGroup {
  return { assignRuleTypes: [], followStages: [], intentLevels: [] }
}
