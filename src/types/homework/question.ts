/** 作业组卷用的题目（原型） */

export type QuestionType = 'single' | 'multiple' | 'judge' | 'fill' | 'short'

export interface Question {
  id: number
  type: QuestionType
  stem: string
  score: number
}

export const QUESTION_TYPE_LABEL_MAP: Record<string, string> = {
  single: '单选',
  multiple: '多选',
  judge: '判断',
  short: '简答'
}
