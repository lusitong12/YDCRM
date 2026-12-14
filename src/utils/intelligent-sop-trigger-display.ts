import {
  formatPlanStartHint,
  formatTriggerTagGroupsLabel,
  normalizePlanStartExecMode
} from '@/constants/intelligent-sop-plan-start'
import type { IntelliSopPlanInstance, IntelliSopTemplate } from '@/types/intelligent-sop'

/**
 * 执行报表「触发条件」列：按模板触发方式展示该期具体时间，或标签配置条件。
 */
export function formatPlanTriggerCondition(
  plan: Pick<IntelliSopPlanInstance, 'startAt' | 'triggerConditionLabel'>,
  tpl?: Pick<
    IntelliSopTemplate,
    | 'planStartExecMode'
    | 'planStartBaseAnchor'
    | 'planStartOffsetDays'
    | 'planStartDatetime'
    | 'triggerTags'
    | 'triggerTagGroups'
    | 'scope'
  > | null
) {
  if (plan.triggerConditionLabel?.trim()) return plan.triggerConditionLabel.trim()
  if (!tpl) return plan.startAt || '—'
  const mode = normalizePlanStartExecMode(
    tpl.planStartExecMode,
    tpl.scope?.courseType,
    tpl.planStartBaseAnchor,
    tpl.planStartExecMode === 'tag_trigger'
  )
  if (mode === 'tag_trigger') {
    return formatTriggerTagGroupsLabel(tpl.triggerTagGroups, tpl.triggerTags)
  }
  if (mode === 'immediate') {
    return `立即执行 · ${plan.startAt || '—'}`
  }
  if (mode === 'datetime') {
    return (tpl.planStartDatetime || '').trim() || plan.startAt || '定时执行'
  }
  const hint = formatPlanStartHint(
    tpl.scope?.courseType || '',
    tpl.planStartOffsetDays ?? 0,
    tpl.planStartBaseAnchor,
    mode,
    tpl.planStartDatetime,
    tpl.triggerTags,
    false,
    tpl.triggerTagGroups
  )
  return `${hint} · ${plan.startAt || '—'}`
}
