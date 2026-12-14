import type { TermCourseStatus } from '@/types/new-purchase-dimension-stats'

/** 建班排课 · 课程状态（新购销售看板按期次筛选） */
export const TERM_COURSE_STATUS_LABEL: Record<TermCourseStatus, string> = {
  not_started: '尚未开课',
  in_class: '正在上课',
  completed: '已经完班'
}
