/**
 * 作业组卷题目列表
 */

import type { Question } from '@/types/homework/question'

const mockDelay = <T>(data: T) =>
  new Promise<{ code: number; data: T; message: string }>((resolve) => {
    setTimeout(() => {
      resolve({ code: 200, data, message: 'success' })
    }, 300)
  })

const QUESTIONS: Question[] = [
  { id: 1, type: 'single', stem: '今日看点应先确认哪一项？', score: 10 },
  { id: 2, type: 'judge', stem: '发送前需要经理审核。', score: 10 }
]

/**
 * 获取可组卷题目
 */
export function getQuestionList(params: { page: number; pageSize: number }) {
  const list = QUESTIONS.slice(0, params.pageSize).map((item) => ({ ...item }))
  return mockDelay({ list })
}
