/**
 * 教学运营 / 小程序作业 Mock — 题库
 */

import type { QuestionForm, QuestionItem, QuestionQuery } from '@/types/mini-program-ops'
import { bumpQuestionSeq, paginate, questions, setQuestions, tasks } from './data'

function normalizeQuestionForm(form: QuestionForm): Omit<QuestionItem, 'id' | 'createBy' | 'createTime'> {
  const score = Number(form.score)
  const base = {
    title: form.title,
    type: form.type,
    required: form.required,
    status: form.status,
    score: Number.isFinite(score) && score > 0 ? score : undefined
  }
  if (form.type === 'single' || form.type === 'multiple') {
    return { ...base, options: form.options, answer: form.answer?.trim() || undefined }
  }
  if (form.type === 'fill') {
    const blanks = (form.fillBlanks || [])
      .map((b) => ({
        ...b,
        label: b.label?.trim(),
        answer: b.answer?.trim() || '',
        score: Number(b.score) > 0 ? Number(b.score) : 1
      }))
      .filter((b) => b.label?.trim() || b.answer)
    const fillScore = blanks.reduce((s, b) => s + (Number(b.score) > 0 ? Number(b.score) : 1), 0)
    return {
      ...base,
      fillBlanks: blanks.length ? blanks : undefined,
      answer: blanks[0]?.answer,
      score: fillScore || 1
    }
  }
  return {
    ...base,
    answer: form.answer?.trim() || undefined
  }
}

/** 题库列表 */
export function getQuestionListMock(params: QuestionQuery) {
  let list = [...questions]
  if (params.title) list = list.filter((q) => q.title.includes(String(params.title)))
  if (params.type) list = list.filter((q) => q.type === params.type)
  if (params.status) list = list.filter((q) => q.status === params.status)
  const { list: records, total } = paginate(list, params.page, params.pageSize)
  return { records, total }
}

/** 启用中的题目（组卷用） */
export function getEnabledQuestionsMock() {
  return questions.filter((q) => q.status === 'enabled')
}

/** 保存题目 */
export function saveQuestionMock(form: QuestionForm) {
  if (form.id) {
    const idx = questions.findIndex((q) => q.id === form.id)
    if (idx >= 0) {
      questions[idx] = { ...questions[idx], ...normalizeQuestionForm(form), id: form.id }
      return questions[idx]
    }
  }
  const id = bumpQuestionSeq()
  const row: QuestionItem = {
    id,
    ...normalizeQuestionForm(form),
    createBy: '当前用户',
    createTime: '2026-08-15 12:00:00'
  }
  setQuestions([row, ...questions])
  return row
}

/** 删除题目 */
export function deleteQuestionMock(id: number) {
  const used = tasks.some((t) => t.questionIds?.includes(id))
  if (used) throw new Error('题目已被作业引用，无法删除')
  setQuestions(questions.filter((q) => q.id !== id))
  return true
}
