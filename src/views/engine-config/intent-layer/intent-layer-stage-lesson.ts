/** 一级阶段 · 第几天课（意向分层 · 约课/作业/看课关联） */

export interface PrimaryStageDef {
  id: string
  name: string
  lessonDays: number
}

export const PRIMARY_STAGE_DEFS: PrimaryStageDef[] = [
  { id: 'seedling', name: '种草期', lessonDays: 5 },
  { id: 'nurture', name: '培育期', lessonDays: 7 },
  { id: 'convert', name: '转化期', lessonDays: 5 },
  { id: 'service', name: '班服期', lessonDays: 14 }
]

export const STAGE_LESSON_METRIC_KEYS = new Set([
  'bookingDays',
  'bookingStatus',
  'homeworkStatus',
  'classHomeworkStatus',
  'day1WatchMin',
  'watchDurationMin',
  'watchPercent',
  'classWatchStatus',
  'continuousListen',
  'overallListenRate'
])

export function needsStageLessonRef(metricKey: string): boolean {
  return STAGE_LESSON_METRIC_KEYS.has(metricKey)
}

export const PRIMARY_STAGE_LESSON_OPTIONS = PRIMARY_STAGE_DEFS.flatMap((stage) =>
  Array.from({ length: stage.lessonDays }, (_, i) => {
    const day = i + 1
    return {
      value: `${stage.id}:${day}`,
      label: `${stage.name}第${day}天课`
    }
  })
)

export function stageLessonRefLabel(ref?: string): string {
  if (!ref) return ''
  const hit = PRIMARY_STAGE_LESSON_OPTIONS.find((o) => o.value === ref)
  return hit?.label ?? ref
}
