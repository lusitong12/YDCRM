/** 客响预警配置类型（含 V1.2.4.2 领导提醒 / 自动结束） */

export type AlertStatus = 'enabled' | 'disabled'
export type ReminderDayType = 'everyday' | 'workday' | 'holiday'
export type CustomerScopeType = 'all' | 'condition'
export type LeaderTarget = 'direct' | 'skipLevel'

export interface AlertConditionGroup {
  followStages: string[]
  intentLevels: string[]
}

export interface KexiangAlertItem {
  id: number
  name: string
  status: AlertStatus
  customerScope: CustomerScopeType
  conditions: AlertConditionGroup[]
  /** 是否排除已删企微好友的客户 */
  excludeDeletedWecomFriend: AlertStatus
  /** 员工提醒设置-提醒时间（分钟） */
  employeeRemindMinutes: number
  /** 员工提醒设置-提醒频率（分钟） */
  employeeIntervalMinutes: number
  /** 领导提醒设置：默认禁用（历史数据） */
  leaderRemindEnabled: AlertStatus
  /** 领导提醒时间（分钟） */
  leaderRemindMinutes?: number
  /** 领导提醒频率（分钟） */
  leaderIntervalMinutes?: number
  /** 提醒对象：直属上级 / 隔级上级 */
  leaderTargets: LeaderTarget[]
  /** 自动结束设置 */
  autoEndEnabled: AlertStatus
  /** 结束提醒时间（分钟）；禁用时系统默认一周 */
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

export const REMINDER_DAY_LABEL: Record<ReminderDayType, string> = {
  everyday: '每天（含节假日）',
  workday: '工作日',
  holiday: '节假日'
}

export const LEADER_TARGET_LABEL: Record<LeaderTarget, string> = {
  direct: '直属上级',
  skipLevel: '隔级上级'
}

export const FOLLOW_STAGE_OPTIONS = [
  '全部',
  'B0级（员工报价）',
  'B1级（群报价）',
  'B级（已报价）',
  'A级（成交）',
  'C级（未报价）'
]

export const INTENT_LEVEL_OPTIONS = ['全部', '意向强烈', '有意向', '观望', '低意向', '无意向']

export function emptyConditionGroup(): AlertConditionGroup {
  return { followStages: [], intentLevels: [] }
}

/** 自动结束禁用时的系统默认：一周（分钟） */
export const DEFAULT_AUTO_END_WEEK_MINUTES = 7 * 24 * 60
