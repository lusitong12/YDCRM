/** 销售 SOP · 行为库 */

export type SopEnableStatus = 'enabled' | 'disabled'

export type BehaviorHandlerRole = 'manual' | 'system'

export type BehaviorType = 'outbound_call' | 'overdue_tag' | 'cancel_task'

export type BehaviorMetricType =
  | 'call_duration'
  | 'tag_overdue'
  | 'auto_cancel'

export type CompareOperator = 'gt' | 'lt' | 'eq' | 'gte' | 'lte'

export type TimeUnit = 'second' | 'minute' | 'hour' | 'day'

export interface BehaviorConditionRule {
  operator: CompareOperator
  offset: number
  unit: TimeUnit
}

export interface SopBehaviorItem {
  id: number
  sort: number
  name: string
  handlerRole: BehaviorHandlerRole
  behaviorType: BehaviorType
  summary: string
  status: SopEnableStatus
  metricType: BehaviorMetricType
  conditionRule?: BehaviorConditionRule
  /** 是否被任意 SOP 引用 */
  referencedBySop: boolean
  /** 是否被已启用 SOP 引用 */
  referencedByEnabledSop: boolean
  updateBy: string
  updateTime: string
  createTime: string
}

export const HANDLER_ROLE_LABEL: Record<BehaviorHandlerRole, string> = {
  manual: '人工处理',
  system: '系统处理'
}

export const BEHAVIOR_TYPE_LABEL: Record<BehaviorType, string> = {
  outbound_call: '外呼任务',
  overdue_tag: '逾期打标',
  cancel_task: '取消任务'
}

export const METRIC_TYPE_LABEL: Record<BehaviorMetricType, string> = {
  call_duration: '外呼/企微通话时长',
  tag_overdue: '原任务打逾期标签',
  auto_cancel: '原任务自动取消'
}

export const COMPARE_OP_LABEL: Record<CompareOperator, string> = {
  gt: '大于',
  lt: '小于',
  eq: '等于',
  gte: '大于等于',
  lte: '小于等于'
}

export const TIME_UNIT_LABEL: Record<TimeUnit, string> = {
  second: '秒',
  minute: '分',
  hour: '小时',
  day: '天'
}

/** 列表「行为定义」摘要 */
export function formatBehaviorDefinition(item: SopBehaviorItem): string {
  const metric = METRIC_TYPE_LABEL[item.metricType]
  if (item.metricType === 'call_duration' && item.conditionRule) {
    const op = COMPARE_OP_LABEL[item.conditionRule.operator]
    const unit = TIME_UNIT_LABEL[item.conditionRule.unit]
    return `${metric}${op}${item.conditionRule.offset}${unit}`
  }
  return metric
}
