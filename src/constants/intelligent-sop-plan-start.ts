import type { SopPlanStartBaseAnchor, SopPlanStartExecMode } from '@/types/intelligent-sop'

/** 训练营以外课程均以开班时间为计划开始基准 */
export const SOP_CAMP_COURSE_TYPE = '训练营'

export function isCampCourseType(courseType: string) {
  return courseType === SOP_CAMP_COURSE_TYPE
}

export const SOP_PLAN_START_INBOUND_OPTIONS = [
  { value: 'inbound_start' as const, label: '进线开始时间' },
  { value: 'inbound_end' as const, label: '进线结束时间' }
]

export function defaultPlanStartBaseAnchor(courseType: string): SopPlanStartBaseAnchor {
  return isCampCourseType(courseType) ? 'inbound_start' : 'class_open'
}

export function normalizePlanStartBaseAnchor(
  courseType: string,
  anchor?: SopPlanStartBaseAnchor
): SopPlanStartBaseAnchor {
  if (!isCampCourseType(courseType)) return 'class_open'
  return anchor === 'inbound_end' ? 'inbound_end' : 'inbound_start'
}

/** 基准时间展示名 */
export function planStartAnchorName(courseType: string, baseAnchor?: SopPlanStartBaseAnchor) {
  if (!isCampCourseType(courseType)) return '开班时间'
  const a = normalizePlanStartBaseAnchor(courseType, baseAnchor)
  return a === 'inbound_end' ? '进线结束时间' : '进线开始时间'
}

export function planStartSameDayLabel(courseType: string, baseAnchor?: SopPlanStartBaseAnchor) {
  if (!isCampCourseType(courseType)) return '开班时间'
  return normalizePlanStartBaseAnchor(courseType, baseAnchor) === 'inbound_end'
    ? '进线结束时间'
    : '进线开始时间'
}

/** 「进线开始时间后」「开班时间后」——后接 x 天 00:00 */
export function planStartAfterPrefix(courseType: string, baseAnchor?: SopPlanStartBaseAnchor) {
  return `${planStartAnchorName(courseType, baseAnchor)}后`
}

export function defaultPlanStartExecMode(courseType?: string): SopPlanStartExecMode {
  return isCampCourseType(courseType || '') ? 'inbound_start' : 'class_open'
}

export function defaultPlanStartDatetime() {
  return ''
}

/** 归一执行方式；兼容旧 scheduled */
export function normalizePlanStartExecMode(
  mode?: SopPlanStartExecMode | null,
  courseType?: string,
  baseAnchor?: SopPlanStartBaseAnchor,
  allowTagTrigger = false
): Exclude<SopPlanStartExecMode, 'scheduled'> {
  if (mode === 'tag_trigger')
    return allowTagTrigger ? 'tag_trigger' : defaultPlanStartExecMode(courseType)
  if (mode === 'immediate' || mode === 'datetime') return mode
  if (mode === 'inbound_start' || mode === 'inbound_end' || mode === 'class_open') {
    if (!isCampCourseType(courseType || '')) return 'class_open'
    if (mode === 'class_open') return 'inbound_start'
    return mode
  }
  // legacy scheduled → 按基准锚点
  if (!isCampCourseType(courseType || '')) return 'class_open'
  return normalizePlanStartBaseAnchor(courseType || '', baseAnchor)
}

export function execModeToBaseAnchor(
  mode: SopPlanStartExecMode,
  courseType: string,
  allowTagTrigger = false
): SopPlanStartBaseAnchor {
  const m = normalizePlanStartExecMode(mode, courseType, undefined, allowTagTrigger)
  if (m === 'tag_trigger' || m === 'immediate' || m === 'datetime') {
    return defaultPlanStartBaseAnchor(courseType)
  }
  if (m === 'inbound_end') return 'inbound_end'
  if (m === 'class_open' || !isCampCourseType(courseType)) return 'class_open'
  return 'inbound_start'
}

/** 标签触发条件组归一：组内去空；兼容旧 triggerTags 单组 */
export function normalizeTriggerTagGroups(
  groups?: string[][] | null,
  legacyTags?: string[] | null
): string[][] {
  if (groups?.length) {
    const next = groups
      .map((g) => (g || []).map((t) => String(t || '').trim()).filter(Boolean))
      .filter((g) => g.length > 0)
    return next.length ? next : [[]]
  }
  const legacy = (legacyTags || []).map((t) => String(t || '').trim()).filter(Boolean)
  return legacy.length ? [legacy] : [[]]
}

export function formatTriggerTagGroupsLabel(
  groups?: string[][] | null,
  legacyTags?: string[] | null
) {
  const normalized = normalizeTriggerTagGroups(groups, legacyTags).filter((g) => g.length)
  if (!normalized.length) return '标签触发'
  return `标签触发（${normalized.map((g) => g.join(' 或 ')).join('）且（')}）`
}

/** 列表/摘要展示 */
export function formatPlanStartHint(
  courseType: string,
  offsetDays: number,
  baseAnchor?: SopPlanStartBaseAnchor,
  execMode?: SopPlanStartExecMode | null,
  planStartDatetime?: string | null,
  triggerTags?: string[] | null,
  allowTagTrigger = false,
  triggerTagGroups?: string[][] | null
) {
  const mode = normalizePlanStartExecMode(execMode, courseType, baseAnchor, allowTagTrigger)
  if (mode === 'immediate') return '立即执行'
  if (mode === 'datetime') {
    const dt = (planStartDatetime || '').trim()
    return dt || '定时执行'
  }
  if (mode === 'tag_trigger') {
    return formatTriggerTagGroupsLabel(triggerTagGroups, triggerTags)
  }
  const days = Math.max(0, Math.floor(offsetDays || 0))
  const anchor = execModeToBaseAnchor(mode, courseType, allowTagTrigger)
  if (days === 0) return `${planStartAnchorName(courseType, anchor)}此刻`
  return `${planStartAfterPrefix(courseType, anchor)}${days}天00:00`
}

export function defaultPlanStartOffsetDays() {
  return 0
}

export function normalizePlanStartOffsetDays(
  courseType: string,
  offsetDays: number | undefined,
  legacyHint?: string
): number {
  if (typeof offsetDays === 'number' && !Number.isNaN(offsetDays) && offsetDays >= 0) {
    return Math.min(365, Math.floor(offsetDays))
  }
  if (legacyHint) {
    const after = legacyHint.match(/后\s*(\d+)\s*天/)
    if (after) return Number(after[1])
    const tPlus = legacyHint.match(/T\+(\d+)/i)
    if (tPlus) return Number(tPlus[1])
    if (/此刻|当天|T\+0|进线|开班/.test(legacyHint)) return 0
  }
  return defaultPlanStartOffsetDays()
}

export function syncTemplatePlanStartHint(
  courseType: string,
  offsetDays: number,
  baseAnchor?: SopPlanStartBaseAnchor,
  execMode?: SopPlanStartExecMode | null,
  planStartDatetime?: string | null,
  triggerTags?: string[] | null,
  allowTagTrigger = false,
  triggerTagGroups?: string[][] | null
) {
  return formatPlanStartHint(
    courseType,
    offsetDays,
    baseAnchor,
    execMode,
    planStartDatetime,
    triggerTags,
    allowTagTrigger,
    triggerTagGroups
  )
}
