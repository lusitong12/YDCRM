import type { SopTaskAudienceExtra } from '@/types/intelligent-sop'
import {
  defaultAudienceConditionGroup,
  ensureConditionGroups,
  formatConditionGroupsSummary
} from '@/constants/sop-audience-filter'

export function ensureTaskAudienceConditionGroups(
  extra: Pick<SopTaskAudienceExtra, 'conditionGroups' | 'filterRows'>
) {
  return ensureConditionGroups({
    conditionGroups: extra.conditionGroups,
    filterRows: extra.filterRows
  })
}

export function defaultTaskAudienceExtra(): SopTaskAudienceExtra {
  return {
    enabled: false,
    conditionGroups: [defaultAudienceConditionGroup()]
  }
}

export function normalizeTaskAudienceExtra(extra?: SopTaskAudienceExtra): SopTaskAudienceExtra {
  if (!extra) return defaultTaskAudienceExtra()
  const conditionGroups = ensureTaskAudienceConditionGroups(extra)
  return {
    enabled: Boolean(extra.enabled),
    conditionGroups,
    filterRows: undefined,
    estimatedReach: extra.estimatedReach
  }
}

/**
 * 客户条件筛选展示：SOP 基础条件 且 本任务追加条件（有追加时）。
 */
export function formatTaskAudienceSummary(
  extra: SopTaskAudienceExtra | undefined,
  templateSummary: string
) {
  const sopPart = templateSummary?.trim() || '全部在期客户'
  if (!extra?.enabled) return sopPart
  const groups = ensureTaskAudienceConditionGroups(extra)
  const addon = formatConditionGroupsSummary(groups)
  if (!addon) return sopPart
  return `${sopPart} 且 ${addon}`
}

export function mockTaskReachAfterExtra(
  templateReach: number,
  extra: SopTaskAudienceExtra | undefined
) {
  if (!extra?.enabled) return templateReach
  const groups = ensureTaskAudienceConditionGroups(extra)
  const filledConds = groups.reduce(
    (n, g) => n + g.conditions.filter((c) => c.value.trim()).length,
    0
  )
  if (!filledConds) return templateReach
  const filledGroups = groups.filter((g) => g.conditions.some((c) => c.value.trim())).length
  return Math.max(48, Math.round(templateReach * (0.78 - filledGroups * 0.06 - filledConds * 0.05)))
}
