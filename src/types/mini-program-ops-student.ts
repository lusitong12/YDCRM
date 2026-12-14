/** 学员侧作业视图类型（从 mini-program-ops 拆出） */
import type {
  CollectStatus,
  EntrySource,
  HomeworkContentFile,
  HomeworkKind,
  QuestionOption,
  QuestionType,
  SoftwarePlatform
} from './mini-program-ops'

export interface SurveyQuestionView {
  id: number
  title: string
  type: QuestionType
  options?: QuestionOption[]
  required: boolean
}

export interface StudentHomeworkView {
  taskId: number
  studentId: string
  studentName: string
  title: string
  kind: HomeworkKind
  description: string
  contentFiles?: HomeworkContentFile[]
  strategyName?: string
  softwarePlatform?: SoftwarePlatform
  totalReturn?: string
  annualReturn?: string
  winRate?: string
  maxDrawdown?: string
  questions?: SurveyQuestionView[]
  maxImages?: number
  uploadHint?: string
  status: CollectStatus
  deadline: string
  lessonName: string
  entrySource: EntrySource
  rejectReason?: string
  needReview?: boolean
  wecomReply?: string
}
