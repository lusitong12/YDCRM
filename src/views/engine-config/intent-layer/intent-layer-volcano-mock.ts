/** 火山问卷 Mock（意向分层 · 问卷/题目/选项） */

export interface VolcanoOption {
  id: string
  label: string
}

export interface VolcanoQuestion {
  id: string
  title: string
  options: VolcanoOption[]
}

export interface VolcanoQuestionnaire {
  id: string
  name: string
  questions: VolcanoQuestion[]
}

export const VOLCANO_QUESTIONNAIRES: VolcanoQuestionnaire[] = [
  {
    id: 'vq-pre',
    name: '新购训前调研',
    questions: [
      {
        id: 'vq-pre-q1',
        title: '是否有股票投资经验',
        options: [
          { id: 'vq-pre-q1-o1', label: '无经验' },
          { id: 'vq-pre-q1-o2', label: '1年以内' },
          { id: 'vq-pre-q1-o3', label: '1年以上' }
        ]
      },
      {
        id: 'vq-pre-q2',
        title: '可投入学习时间',
        options: [
          { id: 'vq-pre-q2-o1', label: '每天30分钟内' },
          { id: 'vq-pre-q2-o2', label: '每天1小时左右' },
          { id: 'vq-pre-q2-o3', label: '每天2小时以上' }
        ]
      }
    ]
  },
  {
    id: 'vq-live',
    name: '直播课中问卷',
    questions: [
      {
        id: 'vq-live-q1',
        title: '对本节课程理解程度',
        options: [
          { id: 'vq-live-q1-o1', label: '完全理解' },
          { id: 'vq-live-q1-o2', label: '基本理解' },
          { id: 'vq-live-q1-o3', label: '不太理解' }
        ]
      }
    ]
  }
]

export function volcanoQuestionnaireName(id?: string): string {
  return VOLCANO_QUESTIONNAIRES.find((q) => q.id === id)?.name ?? ''
}

export function volcanoQuestionTitle(questionnaireId?: string, questionId?: string): string {
  const qn = VOLCANO_QUESTIONNAIRES.find((q) => q.id === questionnaireId)
  return qn?.questions.find((q) => q.id === questionId)?.title ?? ''
}

export function volcanoOptionLabel(
  questionnaireId?: string,
  questionId?: string,
  optionId?: string
): string {
  const qn = VOLCANO_QUESTIONNAIRES.find((q) => q.id === questionnaireId)
  const question = qn?.questions.find((q) => q.id === questionId)
  return question?.options.find((o) => o.id === optionId)?.label ?? ''
}
