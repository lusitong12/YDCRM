import type {
  SopDayAnchorType,
  SopTemplateDay,
  SopTemplateDaySchedule,
  SopTemplateScope
} from '@/types/intelligent-sop'
import {
  defaultDayContentReview,
  normalizeDayContentReview
} from '@/constants/intelligent-sop-content-review'
import { isCampCourseType } from '@/constants/intelligent-sop-plan-start'

/** 训练营：建班排课启用阶段（原型对齐命名） */
export const SOP_CAMP_COURSE_STAGES = ['养单期', '踢单期'] as const

export const SOP_SERVICE_STAGE_NAME = '套系课'

export const SOP_MARKETING_STAGE_NAMES = ['种草期', '理念期', '售卖期'] as const

export const SOP_DAY_ANCHOR_LABEL: Record<SopDayAnchorType, string> = {
  plan_start_offset: '开始执行时间',
  stage_lesson: '课程阶段·第N节课',
  no_class: '无课日',
  no_class_index: '第N个无课日'
}

/** 新增任务日可选的时间锚点（不含已废弃的「无课日」） */
export const SOP_DAY_ANCHOR_TYPE_OPTIONS: SopDayAnchorType[] = [
  'plan_start_offset',
  'stage_lesson',
  'no_class_index'
]

export function formatNoClassIndexLabel(index: number) {
  const n = Math.max(1, Math.floor(index || 1))
  return `第${n}个无课日`
}

/** 任务日相对模板「触发条件」的展示文案 */
export const SOP_TASK_DAY_PLAN_START_SAME_LABEL = '触发当天'
export const SOP_TASK_DAY_PLAN_START_AFTER_PREFIX = '触发后'

export function formatTaskDayPlanStartOffsetLabel(offsetDays: number) {
  const days = Math.max(0, Math.floor(offsetDays || 0))
  if (days === 0) return SOP_TASK_DAY_PLAN_START_SAME_LABEL
  return `${SOP_TASK_DAY_PLAN_START_AFTER_PREFIX} ${days} 天`
}

export interface SopStageLessonDaysRow {
  courseType: string
  /** 指定期型；`全部` 为训练营兜底 */
  termType: string
  courseStage: string
  lessonDays: number
}

/** 同课程类型 + 期型 + 课程阶段 → 可配置上课天数 N（Mock，对齐课程类型配置表） */
export const SOP_STAGE_LESSON_DAYS_CONFIG: SopStageLessonDaysRow[] = [
  { courseType: '训练营', termType: '开户期', courseStage: '踢单期', lessonDays: 12 },
  { courseType: '训练营', termType: '开户期', courseStage: '养单期', lessonDays: 8 },
  { courseType: '训练营', termType: '社群期', courseStage: '踢单期', lessonDays: 10 },
  { courseType: '训练营', termType: '社群期', courseStage: '养单期', lessonDays: 7 },
  { courseType: '训练营', termType: '全部', courseStage: '踢单期', lessonDays: 10 },
  { courseType: '训练营', termType: '全部', courseStage: '养单期', lessonDays: 8 },
  { courseType: '实战掘金', termType: '服务期', courseStage: '套系课', lessonDays: 18 },
  { courseType: '策略解盘', termType: '服务期', courseStage: '套系课', lessonDays: 16 },
  { courseType: '量化掘金', termType: '服务期', courseStage: '套系课', lessonDays: 20 },
  { courseType: '实战掘金', termType: '营销期', courseStage: '种草期', lessonDays: 5 },
  { courseType: '实战掘金', termType: '营销期', courseStage: '理念期', lessonDays: 6 },
  { courseType: '实战掘金', termType: '营销期', courseStage: '售卖期', lessonDays: 4 },
  { courseType: '策略解盘', termType: '营销期', courseStage: '种草期', lessonDays: 5 },
  { courseType: '策略解盘', termType: '营销期', courseStage: '理念期', lessonDays: 6 },
  { courseType: '策略解盘', termType: '营销期', courseStage: '售卖期', lessonDays: 4 },
  { courseType: '量化掘金', termType: '营销期', courseStage: '种草期', lessonDays: 5 },
  { courseType: '量化掘金', termType: '营销期', courseStage: '理念期', lessonDays: 6 },
  { courseType: '量化掘金', termType: '营销期', courseStage: '售卖期', lessonDays: 4 }
]

/** 多选期型时取首项用于阶段/课节匹配 */
export function primaryTermType(scope: Pick<SopTemplateScope, 'termType' | 'termTypes'>): string {
  if (scope.termTypes?.length) return scope.termTypes[0]
  return (
    String(scope.termType || '')
      .split(/[、,，]/)[0]
      ?.trim() || ''
  )
}

export function listCourseStageOptions(
  scope: Pick<SopTemplateScope, 'courseType' | 'termType' | 'termTypes'>
) {
  const { courseType } = scope
  const termType = primaryTermType(scope)
  if (isCampCourseType(courseType)) {
    return [...SOP_CAMP_COURSE_STAGES]
  }
  if (termType === '服务期') {
    return [SOP_SERVICE_STAGE_NAME]
  }
  if (termType === '营销期') {
    return [...SOP_MARKETING_STAGE_NAMES]
  }
  return []
}

function matchLessonDaysRow(
  courseType: string,
  termType: string,
  courseStage: string,
  termScope: 'exact' | 'all'
) {
  return SOP_STAGE_LESSON_DAYS_CONFIG.find(
    (r) =>
      r.courseType === courseType &&
      r.courseStage === courseStage &&
      (termScope === 'all' ? r.termType === '全部' : r.termType === termType)
  )
}

/** 解析阶段上课天数 N；训练营先匹配期型，无则匹配「全部」 */
export function resolveStageLessonDays(
  courseType: string,
  termType: string,
  courseStage: string
): number {
  if (!courseStage) return 1
  let row = matchLessonDaysRow(courseType, termType, courseStage, 'exact')
  if (!row && isCampCourseType(courseType)) {
    row = matchLessonDaysRow(courseType, termType, courseStage, 'all')
  }
  return row?.lessonDays ?? 1
}

/** 多选期型时取各期型上课天数的最小值，避免越界 */
export function resolveScopeStageLessonDays(
  scope: Pick<SopTemplateScope, 'courseType' | 'termType' | 'termTypes'>,
  courseStage: string
): number {
  const types = (scope.termTypes?.length ? scope.termTypes : [primaryTermType(scope)]).filter(
    Boolean
  )
  if (!types.length) return 1
  return Math.min(...types.map((t) => resolveStageLessonDays(scope.courseType, t, courseStage)))
}

export function buildLessonSelectOptions(
  courseType: string,
  termType: string,
  courseStage: string
) {
  const n = resolveStageLessonDays(courseType, termType, courseStage)
  return Array.from({ length: n }, (_, i) => {
    const lessonIndex = i + 1
    return {
      value: lessonIndex,
      label: `第${lessonIndex}节课`
    }
  })
}

export function defaultDaySchedule(planOffsetDays = 0): SopTemplateDaySchedule {
  return {
    anchorType: 'plan_start_offset',
    planOffsetDays: Math.max(0, planOffsetDays)
  }
}

export function normalizeDaySchedule(day: SopTemplateDay): SopTemplateDaySchedule {
  if (day.schedule?.anchorType) {
    const s = { ...day.schedule }
    if (s.anchorType === 'plan_start_offset') {
      s.planOffsetDays = Math.max(0, s.planOffsetDays ?? 0)
    }
    if (s.anchorType === 'stage_lesson') {
      s.lessonIndex = Math.max(1, s.lessonIndex ?? 1)
    }
    if (s.anchorType === 'no_class') {
      return {
        anchorType: 'no_class_index',
        noClassIndex: 1
      }
    }
    if (s.anchorType === 'no_class_index') {
      s.noClassIndex = Math.min(365, Math.max(1, Math.floor(s.noClassIndex ?? 1)))
    }
    return s
  }
  return defaultDaySchedule(Math.max(0, day.dayIndex - 1))
}

/** 新增任务日默认展示名：任务日1、任务日2… */
export function defaultTaskDayName(dayIndex: number) {
  return `任务日${Math.max(1, Math.floor(dayIndex) || 1)}`
}

export function normalizeTemplateDays(days: SopTemplateDay[], scope: SopTemplateScope) {
  days.forEach((day) => {
    day.id = day.id ?? `day-${day.dayIndex}`
    if (!day.name?.trim()) day.name = defaultTaskDayName(day.dayIndex)
    day.schedule = normalizeDaySchedule(day)
    day.contentReviewDefault = normalizeDayContentReview(day.contentReviewDefault)
    const stages = listCourseStageOptions(scope)
    if (day.schedule.anchorType === 'stage_lesson') {
      if (!day.schedule.courseStage || !stages.includes(day.schedule.courseStage)) {
        day.schedule.courseStage = stages[0] ?? ''
      }
      const maxLesson = resolveScopeStageLessonDays(scope, day.schedule.courseStage)
      day.schedule.lessonIndex = Math.min(Math.max(1, day.schedule.lessonIndex ?? 1), maxLesson)
    }
  })
}

export function formatDayScheduleLabel(
  schedule: SopTemplateDaySchedule | undefined,
  scope: Pick<SopTemplateScope, 'courseType' | 'termType' | 'termTypes'>,
  fallbackDayIndex: number
) {
  const s = schedule ?? defaultDaySchedule(fallbackDayIndex - 1)
  switch (s.anchorType) {
    case 'plan_start_offset':
      return formatTaskDayPlanStartOffsetLabel(s.planOffsetDays ?? 0)
    case 'stage_lesson':
      return `${s.courseStage || '课程阶段'} · 第${s.lessonIndex ?? 1}节课`
    case 'no_class':
      return formatNoClassIndexLabel(1)
    case 'no_class_index':
      return formatNoClassIndexLabel(s.noClassIndex ?? 1)
    default:
      return `第 ${fallbackDayIndex} 天`
  }
}

export function createTemplateDay(dayIndex: number, planOffsetDays?: number): SopTemplateDay {
  return {
    dayIndex,
    id: `day-${dayIndex}-${Date.now()}`,
    name: defaultTaskDayName(dayIndex),
    schedule: defaultDaySchedule(planOffsetDays ?? dayIndex - 1),
    contentReviewDefault: defaultDayContentReview(),
    tasks: []
  }
}

const DEFAULT_TASK_DAY_NAME_RE = /^任务日\d+$/

/** 删除任务日后按顺序重排 dayIndex（1…n）；仍为默认名则同步，自定义名保留 */
export function renumberTemplateTaskDays(days: SopTemplateDay[]) {
  days.sort((a, b) => a.dayIndex - b.dayIndex)
  days.forEach((day, index) => {
    const prevName = day.name?.trim() || ''
    const wasDefault = !prevName || DEFAULT_TASK_DAY_NAME_RE.test(prevName)
    day.dayIndex = index + 1
    if (wasDefault) day.name = defaultTaskDayName(day.dayIndex)
  })
}
