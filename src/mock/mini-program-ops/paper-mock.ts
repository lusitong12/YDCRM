import type {
  QuestionItem,
  TeachingPaper,
  TeachingPaperForm,
  TeachingPaperQuery
} from '@/types/mini-program-ops'
import {
  bumpPaperSeq,
  paginate,
  papers,
  questions,
  rules,
  setPapers,
  tasks
} from './data'

function resolveQuestions(ids: number[]): QuestionItem[] {
  return ids
    .map((id) => questions.find((q) => q.id === id))
    .filter((q): q is QuestionItem => !!q && q.status === 'enabled')
}

/** 组卷列表 */
export function getPaperListMock(params: TeachingPaperQuery) {
  let list = [...papers]
  if (params.name) list = list.filter((p) => p.name.includes(String(params.name)))
  if (params.status) list = list.filter((p) => p.status === params.status)
  const { list: records, total } = paginate(list, params.page, params.pageSize)
  return { records, total }
}

/** 启用中的组卷（策略选题） */
export function getEnabledPapersMock() {
  return papers.filter((p) => p.status === 'enabled')
}

/** 组卷详情（含题目） */
export function getPaperDetailMock(id: number) {
  const paper = papers.find((p) => p.id === id)
  if (!paper) throw new Error('组卷不存在')
  return {
    paper,
    questions: resolveQuestions(paper.questionIds)
  }
}

/** 保存组卷 */
export function savePaperMock(form: TeachingPaperForm): TeachingPaper {
  const name = form.name?.trim()
  if (!name) throw new Error('请填写问卷名称')
  if (!form.questionIds?.length) throw new Error('请至少选择 1 道题目')
  const invalid = form.questionIds.find((id) => !questions.some((q) => q.id === id && q.status === 'enabled'))
  if (invalid) throw new Error('存在不可用题目，请重新选择')

  const now = '2026-10-03 12:00:00'
  if (form.id) {
    const idx = papers.findIndex((p) => p.id === form.id)
    if (idx >= 0) {
      const row: TeachingPaper = {
        ...papers[idx],
        name,
        description: form.description?.trim() || '',
        questionIds: [...form.questionIds],
        questionScores: { ...(form.questionScores || {}) },
        questionBlankScores: form.questionBlankScores
          ? JSON.parse(JSON.stringify(form.questionBlankScores))
          : undefined,
        status: form.status
      }
      const next = [...papers]
      next[idx] = row
      setPapers(next)
      return row
    }
  }
  const row: TeachingPaper = {
    id: bumpPaperSeq(),
    name,
    description: form.description?.trim() || '',
    questionIds: [...form.questionIds],
    questionScores: { ...(form.questionScores || {}) },
    questionBlankScores: form.questionBlankScores
      ? JSON.parse(JSON.stringify(form.questionBlankScores))
      : undefined,
    status: form.status,
    createBy: '当前用户',
    createTime: now,
    updateTime: now
  }
  setPapers([row, ...papers])
  return row
}

/** 删除组卷 */
export function deletePaperMock(id: number) {
  const usedRule = rules.some((r) => r.lesson.paperId === id)
  const usedTask = tasks.some((t) => t.paperId === id)
  if (usedRule || usedTask) throw new Error('组卷已被策略或作业引用，无法删除')
  setPapers(papers.filter((p) => p.id !== id))
  return true
}
