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

export function defaultPlanStartExecMode(
  courseType?: string
): Exclude<SopPlanStartExecMode, 'scheduled'> {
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

/**
 * 「触发条件」各选项的四段式说明（字段后「?」气泡）
 * 统一结构：触发时机 / 客户范围 / 期次与挂靠 / 触发次数
 *
 * 两类触发基准：
 *   A. 期历锚点（进线开始 / 进线结束 / 开班）——定义该 SOP 针对「班 / 完班」在什么时点生效，逐期计算。
 *   B. 客户事件（打标签）——系统获取到客户被打上某标签即开始执行；同一模板可能被触发多次，
 *      次数取决于有多少客户先后满足打标签条件。
 * 多日 SOP 逐日生成：每天到内容生成提醒时间只生成当天子任务，当天名单在生成时圈定；
 * 名单生成后进入动态复核期，到「发送前 10 分钟」冻结，冻结前不满足条件的客户标记「已失效」不发送。
 */
const HELP_SUFFIX =
  '触发次数：同一客户在同一模板的同一个子任务只发送一次（同一天的任务视为同一个子任务）。多日 SOP 逐日生成——每天到内容生成提醒时间只生成当天子任务，客户名单也在这一刻圈定并进入动态复核期；到「发送前 10 分钟」名单冻结，冻结前客户若不再满足条件（进入新期次、期次状态变化、条件不满足、被拉黑 / 删好友等），不移除该客户，仅标记「已失效」不发送，并记录失效原因。'

const HELP_SCAN_ALL_TERMS =
  '期次与挂靠：扫描全部期次（含未完期与已完期），任务挂靠客户的唯一归属期次。'

const HELP_IN_PROGRESS_TERMS = '期次与挂靠：只对正在进行中的期次生效，任务挂靠该期次。'

/** A 类：以期历锚点为准——该 SOP 针对「班 / 完班」在什么时点生效 */
const HELP_ANCHOR_PREFIX = '触发条件（期历锚点）：定义该 SOP 针对「班 / 完班」在什么时点生效——'

const HELP_CUSTOMER_SCOPE_ALL =
  '客户范围：适用部门下对应性别的员工负责的客户，且满足客户条件筛选、归属期次符合完期设定的客户。'

const HELP_CUSTOMER_SCOPE_IN_PROGRESS =
  '客户范围：适用部门下对应性别的员工负责的客户，且满足客户条件筛选、归属期次为「正在进行」的客户（期次结束即不再命中）。'

const HELP_TAG_TRIGGER =
  '触发条件（客户事件）：系统获取到客户被打上条件组内的标签即开始执行（组内「或」、组间「且」）；不限定班期历时间点，谁的标签事件先到就先为该客户生成任务。\n触发次数：同一模板可能被触发多次，次数取决于有多少客户先后满足打标签条件——每命中一个客户即按其触发时点生成对应子任务。'

export const SOP_PLAN_START_MODE_HELP: Record<string, string> = {
  immediate: `触发时机：模板保存 / 启用后立即扫描一次。\n${HELP_CUSTOMER_SCOPE_ALL}\n${HELP_SCAN_ALL_TERMS}\n${HELP_SUFFIX}`,
  datetime: `触发时机：到达指定日期时间后扫描一次。\n${HELP_CUSTOMER_SCOPE_ALL}\n${HELP_SCAN_ALL_TERMS}\n${HELP_SUFFIX}`,
  tag_trigger: `${HELP_TAG_TRIGGER}\n${HELP_CUSTOMER_SCOPE_ALL}\n${HELP_SCAN_ALL_TERMS}`,
  inbound_start: `${HELP_ANCHOR_PREFIX}以每一期的「进线开始时间」为基准，按「此刻 / 后 N 天 00:00」计算，各期独立计算。\n${HELP_CUSTOMER_SCOPE_IN_PROGRESS}\n${HELP_IN_PROGRESS_TERMS}\n${HELP_SUFFIX}`,
  inbound_end: `${HELP_ANCHOR_PREFIX}以每一期的「进线结束时间」为基准，按「此刻 / 后 N 天 00:00」计算，各期独立计算。\n${HELP_CUSTOMER_SCOPE_IN_PROGRESS}\n${HELP_IN_PROGRESS_TERMS}\n${HELP_SUFFIX}`,
  class_open: `${HELP_ANCHOR_PREFIX}以每一期的「开班时间」为基准，按「此刻 / 后 N 天 00:00」计算，各期独立计算。\n${HELP_CUSTOMER_SCOPE_IN_PROGRESS}\n${HELP_IN_PROGRESS_TERMS}\n${HELP_SUFFIX}`
}

export function planStartModeHelp(mode?: SopPlanStartExecMode | null) {
  if (!mode) return ''
  return SOP_PLAN_START_MODE_HELP[mode] || ''
}
