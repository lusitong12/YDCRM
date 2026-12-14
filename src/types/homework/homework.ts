/**
 * 作业管理类型定义
 */

import type { QuestionType } from './question'

/** 作业状态 */
export type HomeworkStatus =
  | 'draft'
  | 'ongoing'
  | 'deadline'
  | 'grading'
  | 'completed'
  | 'withdrawn'

/** 作业模式 */
export type HomeworkMode = 'normal' | 'timed'

/** 成绩策略 */
export type ScoreStrategy = 'latest' | 'highest'

/** 作业题目项 */
export interface HomeworkQuestionItem {
  questionId: number
  stem: string
  type: QuestionType
  score: number
  sort: number
}

/** 作业分配信息 */
export interface HomeworkAssignment {
  classIds: number[]
  classNames: string[]
  studentIds: number[]
  studentNames: string[]
  assignedCount: number
}

/** 作业实体 */
export interface Homework {
  id: number
  title: string
  description: string
  mode: HomeworkMode
  status: HomeworkStatus
  deadline: string
  /** 限时作答时长（分钟），仅限时模式 */
  duration?: number
  maxSubmit: number
  scoreStrategy: ScoreStrategy
  questions: HomeworkQuestionItem[]
  assignment: HomeworkAssignment
  totalScore: number
  submittedCount: number
  submitRate: number
  createTime: string
  updateTime: string
  publishTime?: string
}

/** 列表查询参数 */
export interface HomeworkListParams {
  title?: string
  status?: HomeworkStatus | string | null
  mode?: HomeworkMode | string | null
  page: number
  pageSize: number
}

/** 作业表单 */
export type HomeworkFormData = {
  id?: number
  title: string
  description: string
  mode: HomeworkMode
  deadline: string
  duration?: number
  maxSubmit: number
  scoreStrategy: ScoreStrategy
  questionIds: number[]
  classIds: number[]
  studentIds: number[]
}

/** 状态选项 */
export const HOMEWORK_STATUS_OPTIONS: { label: string; value: HomeworkStatus }[] = [
  { label: '草稿', value: 'draft' },
  { label: '进行中', value: 'ongoing' },
  { label: '已截止', value: 'deadline' },
  { label: '批改中', value: 'grading' },
  { label: '已完成', value: 'completed' },
  { label: '已撤回', value: 'withdrawn' }
]

/** 模式选项 */
export const HOMEWORK_MODE_OPTIONS: { label: string; value: HomeworkMode }[] = [
  { label: '普通作业', value: 'normal' },
  { label: '限时作答', value: 'timed' }
]

/** 成绩策略选项 */
export const SCORE_STRATEGY_OPTIONS: { label: string; value: ScoreStrategy }[] = [
  { label: '取最新成绩', value: 'latest' },
  { label: '取最高成绩', value: 'highest' }
]

/** 状态标签映射 */
export const HOMEWORK_STATUS_LABEL_MAP: Record<HomeworkStatus, string> = {
  draft: '草稿',
  ongoing: '进行中',
  deadline: '已截止',
  grading: '批改中',
  completed: '已完成',
  withdrawn: '已撤回'
}

/** 状态标签颜色 */
export const HOMEWORK_STATUS_TAG_TYPE: Record<
  HomeworkStatus,
  'info' | 'success' | 'warning' | 'danger' | 'primary'
> = {
  draft: 'info',
  ongoing: 'success',
  deadline: 'warning',
  grading: 'primary',
  completed: 'success',
  withdrawn: 'danger'
}

/** 模式标签映射 */
export const HOMEWORK_MODE_LABEL_MAP: Record<HomeworkMode, string> = {
  normal: '普通作业',
  timed: '限时作答'
}
