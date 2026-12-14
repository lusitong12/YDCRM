import {
  defaultTaskContentReviewMode,
  normalizeTaskContentReviewMode
} from '@/constants/intelligent-sop-content-review'
import {
  defaultTaskAudienceExtra,
  normalizeTaskAudienceExtra
} from '@/constants/sop-audience-task-extra'
import type {
  SopCourseAnchorEvent,
  SopPlanTimeKind,
  SopTagTimeOffsetUnit,
  SopTemplateTask,
  SopTemplateTaskSchedule,
  SopTaskTimeAnchor
} from '@/types/intelligent-sop'
import {
  SOP_COURSE_ANCHOR_LABEL,
  SOP_TAG_TIME_OFFSET_UNIT_LABEL,
  SOP_TASK_TIME_ANCHOR_LABEL
} from '@/types/intelligent-sop'

const LEGACY_COURSE_EVENT_MAP: Record<string, SopCourseAnchorEvent> = {
  live_start: 'lesson_start',
  live_end: 'lesson_end',
  replay_start: 'lesson_start'
}

const COURSE_ANCHOR_EVENTS: SopCourseAnchorEvent[] = [
  'lesson_start',
  'lesson_end',
  'lesson2_start',
  'lesson2_end'
]

export function normalizeCourseAnchorEvent(event?: string | null): SopCourseAnchorEvent {
  if (event && COURSE_ANCHOR_EVENTS.includes(event as SopCourseAnchorEvent)) {
    return event as SopCourseAnchorEvent
  }
  if (event && LEGACY_COURSE_EVENT_MAP[event]) return LEGACY_COURSE_EVENT_MAP[event]
  return 'lesson_start'
}

export function defaultTaskSchedule(clockTime = '10:00:00'): SopTemplateTaskSchedule {
  return {
    anchor: 'plan_start',
    planTimeKind: 'day_clock',
    clockTime
  }
}

export function normalizeTagTimeOffsetUnit(unit?: string | null): SopTagTimeOffsetUnit {
  if (unit === 'second' || unit === 'minute' || unit === 'hour') return unit
  return 'minute'
}

/** 加载旧数据时补全 schedule，并同步 sendTime 展示字段 */
export function normalizeTemplateTask(task: SopTemplateTask, dayIndex: number) {
  if (!task.schedule) {
    task.schedule = defaultTaskSchedule(task.sendTime || '10:00:00')
  }
  if (task.schedule.anchor === 'tag_time') {
    task.schedule.tagTimeOffsetValue = Math.max(0, task.schedule.tagTimeOffsetValue ?? 0)
    task.schedule.tagTimeOffsetUnit = normalizeTagTimeOffsetUnit(task.schedule.tagTimeOffsetUnit)
  } else if (task.schedule.anchor === 'plan_start') {
    task.schedule.planTimeKind = task.schedule.planTimeKind ?? 'day_clock'
    task.schedule.clockTime = task.schedule.clockTime ?? '10:00:00'
    task.schedule.offsetMinutesFromPlan = task.schedule.offsetMinutesFromPlan ?? 30
  } else {
    task.schedule.courseEvent = normalizeCourseAnchorEvent(task.schedule.courseEvent)
    task.schedule.courseOffsetMinutes = task.schedule.courseOffsetMinutes ?? -30
  }
  task.sendTime = resolveSendTimeToken(task.schedule, dayIndex)
  task.taskAudienceExtra = normalizeTaskAudienceExtra(task.taskAudienceExtra)
  task.contentReviewMode = normalizeTaskContentReviewMode(task.contentReviewMode)
}

export function resolveSendTimeToken(schedule: SopTemplateTaskSchedule, dayIndex: number) {
  if (schedule.anchor === 'tag_time') {
    const v = Math.max(0, schedule.tagTimeOffsetValue ?? 0)
    const u = normalizeTagTimeOffsetUnit(schedule.tagTimeOffsetUnit)
    return `tag:${v}${u === 'second' ? 's' : u === 'hour' ? 'h' : 'm'}`
  }
  if (schedule.anchor === 'course') {
    const m = schedule.courseOffsetMinutes ?? 0
    const event = normalizeCourseAnchorEvent(schedule.courseEvent)
    return `course:${event}:${m}`
  }
  if (schedule.planTimeKind === 'offset_from_plan_start') {
    return `plan:+${schedule.offsetMinutesFromPlan ?? 0}m`
  }
  return `day${dayIndex}:${schedule.clockTime ?? '10:00:00'}`
}

function formatMinutes(mins: number) {
  const abs = Math.abs(mins)
  const d = Math.floor(abs / (24 * 60))
  const h = Math.floor((abs % (24 * 60)) / 60)
  const m = abs % 60
  const parts: string[] = []
  if (d) parts.push(`${d}天`)
  if (h) parts.push(`${h}小时`)
  if (m || !parts.length) parts.push(`${m}分钟`)
  return parts.join('')
}

export function formatTaskScheduleLabel(schedule: SopTemplateTaskSchedule, dayIndex = 1) {
  void dayIndex
  const anchorLabel = SOP_TASK_TIME_ANCHOR_LABEL[schedule.anchor]
  if (schedule.anchor === 'tag_time') {
    const v = Math.max(0, schedule.tagTimeOffsetValue ?? 0)
    if (v === 0) return `${anchorLabel} · 此刻`
    const unit =
      SOP_TAG_TIME_OFFSET_UNIT_LABEL[normalizeTagTimeOffsetUnit(schedule.tagTimeOffsetUnit)]
    return `${anchorLabel} · 后 ${v}${unit}`
  }
  if (schedule.anchor === 'course') {
    const event = SOP_COURSE_ANCHOR_LABEL[normalizeCourseAnchorEvent(schedule.courseEvent)]
    const offset = schedule.courseOffsetMinutes ?? 0
    if (offset === 0) return `${anchorLabel} · ${event} · 此刻`
    if (offset < 0) return `${anchorLabel} · ${event}前 ${formatMinutes(-offset)}`
    return `${anchorLabel} · ${event}后 ${formatMinutes(offset)}`
  }
  const kind = schedule.planTimeKind ?? 'day_clock'
  if (kind === 'offset_from_plan_start') {
    const off = schedule.offsetMinutesFromPlan ?? 0
    return `固定时间 · 计划起点后 ${formatMinutes(off)}`
  }
  return `${anchorLabel} · ${schedule.clockTime ?? '10:00:00'}`
}

export function createEmptyTask(order: number, dayIndex: number): SopTemplateTask {
  const schedule = defaultTaskSchedule('10:00:00')
  return {
    id: `task-${Date.now()}-${order}`,
    order,
    name: `任务${String(order).padStart(2, '0')}`,
    schedule,
    sendTime: resolveSendTimeToken(schedule, dayIndex),
    contents: [],
    taskAudienceExtra: defaultTaskAudienceExtra(),
    contentReviewMode: defaultTaskContentReviewMode()
  }
}

export function patchScheduleAnchor(schedule: SopTemplateTaskSchedule, anchor: SopTaskTimeAnchor) {
  schedule.anchor = anchor
  if (anchor === 'tag_time') {
    schedule.tagTimeOffsetValue = Math.max(0, schedule.tagTimeOffsetValue ?? 0)
    schedule.tagTimeOffsetUnit = normalizeTagTimeOffsetUnit(schedule.tagTimeOffsetUnit)
    return
  }
  if (anchor === 'course') {
    schedule.courseEvent = normalizeCourseAnchorEvent(schedule.courseEvent)
    schedule.courseOffsetMinutes = schedule.courseOffsetMinutes ?? -30
    return
  }
  schedule.planTimeKind = 'day_clock'
  schedule.clockTime = schedule.clockTime ?? '10:00:00'
  schedule.offsetMinutesFromPlan = schedule.offsetMinutesFromPlan ?? 30
}

export function patchPlanTimeKind(schedule: SopTemplateTaskSchedule, kind: SopPlanTimeKind) {
  schedule.planTimeKind = kind
}
