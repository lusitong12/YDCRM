/** 问题题型 */
export type QuestionKind = 'single' | 'multiple' | 'fill'

/** 填空答案形态 */
export type FillAnswerMode = 'number' | 'keyword'

/** 问题状态 */
export type QuestionStatus = 'enabled' | 'disabled'

/** 选择题选项 */
export interface QuestionOption {
  text: string
  correct: boolean
}

/** 问题维护记录 */
export interface QuestionMaintainItem {
  id: string
  title: string
  kind: QuestionKind
  status: QuestionStatus
  remark: string
  options: QuestionOption[]
  fillMode: FillAnswerMode | ''
  numberAnswer: string
  keywords: string[]
  updateBy: string
  updateTime: string
}

/** 列表查询 */
export interface QuestionMaintainQuery {
  title?: string
  kind?: QuestionKind | ''
  status?: QuestionStatus | ''
  page: number
  pageSize: number
}

/** 保存入参 */
export interface QuestionMaintainSave {
  id?: string
  title: string
  kind: QuestionKind
  status: QuestionStatus
  remark: string
  options: QuestionOption[]
  fillMode: FillAnswerMode | ''
  numberAnswer: string
  keywords: string[]
}

export const QUESTION_KIND_LABEL: Record<QuestionKind, string> = {
  single: '单选',
  multiple: '多选',
  fill: '填空'
}
