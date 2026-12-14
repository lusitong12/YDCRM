import type { FillAnswerMode, QuestionKind, QuestionOption } from '@/types/question-maintain'

/** 保存前校验入参 */
export interface QuestionFormValue {
  title: string
  kind: QuestionKind | ''
  options: QuestionOption[]
  fillMode: FillAnswerMode | ''
  numberAnswer: string
  keywords: string[]
}

const NUMBER_PATTERN = /^-?\d+(\.\d+)?$/

/** 返回第一条不合规说明，通过时为空字符串 */
export function validateQuestionForm(form: QuestionFormValue): string {
  const title = form.title.trim()
  if (!title) return '请填写问题标题'
  if (title.length > 100) return '问题标题不超过100字'
  if (!form.kind) return '请选择题型'
  if (form.kind === 'fill') return validateFill(form)
  return validateChoice(form.kind, form.options)
}

function validateChoice(kind: QuestionKind, options: QuestionOption[]): string {
  const texts = options.map((item) => item.text.trim())
  if (texts.length < 2) return '请至少添加2个选项'
  if (texts.length > 10) return '最多10个选项'
  if (texts.some((text) => !text)) return '请填写选项内容'
  if (texts.some((text) => text.length > 50)) return '选项内容不超过50字'
  if (new Set(texts).size !== texts.length) return '选项内容不能重复'
  const correctCount = options.filter((item) => item.correct).length
  if (kind === 'single' && correctCount !== 1) return '单选须设置一个正确答案'
  if (kind === 'multiple' && correctCount < 1) return '多选须至少设置一个正确答案'
  return ''
}

function validateFill(form: QuestionFormValue): string {
  if (form.fillMode !== 'number' && form.fillMode !== 'keyword') return '请选择填空方式'
  if (form.fillMode === 'number') {
    const value = form.numberAnswer.trim()
    if (!value) return '请填写数值答案'
    if (!NUMBER_PATTERN.test(value)) return '数值答案须为数字'
    return ''
  }
  if (!form.keywords.length) return '请添加关键字'
  if (form.keywords.length > 20) return '最多20个关键字'
  return ''
}

/** 确认添加一个关键字，返回提示文案，通过时为空字符串 */
export function validateKeyword(raw: string, existing: string[]): string {
  const text = raw.trim()
  if (!text) return '请填写关键字'
  if (text.length > 20) return '单个关键字不超过20字'
  if (existing.length >= 20) return '最多20个关键字'
  if (existing.includes(text)) return '已存在相同关键字'
  return ''
}
