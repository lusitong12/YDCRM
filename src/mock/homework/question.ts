import type { Question } from '@/types/homework/question'

const QUESTIONS: Question[] = [
  { id: 1, type: 'single', stem: '以下哪项属于安全作业的基本要求？', score: 5 },
  { id: 2, type: 'multiple', stem: '以下哪些属于正确的现场管理措施？', score: 10 },
  { id: 3, type: 'fill', stem: '标准作业流程中，开工前必须完成的检查简称是____。', score: 5 }
]

/** 按题目 id 取详情，组卷时补全题干 */
export function getQuestionDetailMock(id: number) {
  return QUESTIONS.find((item) => item.id === id) ?? null
}
