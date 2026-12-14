import type {
  QuestionMaintainItem,
  QuestionMaintainQuery,
  QuestionMaintainSave
} from '@/types/question-maintain'

const OPERATOR = '管理员'

let seq = 7

let questions: QuestionMaintainItem[] = [
  {
    id: 'q1',
    title: '本节回测你主要用的是哪类策略？',
    kind: 'single',
    status: 'enabled',
    remark: '课中单选',
    options: [
      { text: '择时策略', correct: true },
      { text: '轮动定制', correct: false },
      { text: '策略分仓', correct: false }
    ],
    fillMode: '',
    numberAnswer: '',
    keywords: [],
    updateBy: '鲁思彤',
    updateTime: '2026-11-10 09:20:00'
  },
  {
    id: 'q2',
    title: '以下哪些动作算完成本节作业？',
    kind: 'multiple',
    status: 'enabled',
    remark: '',
    options: [
      { text: '完成回测并保存', correct: true },
      { text: '只看直播不做操作', correct: false },
      { text: '按要求回复暗号', correct: true }
    ],
    fillMode: '',
    numberAnswer: '',
    keywords: [],
    updateBy: '鲁思彤',
    updateTime: '2026-11-12 14:06:00'
  },
  {
    id: 'q3',
    title: '策略累计收益达到多少算达标？',
    kind: 'fill',
    status: 'enabled',
    remark: '单位：百分比',
    options: [],
    fillMode: 'number',
    numberAnswer: '300',
    keywords: [],
    updateBy: '任希永',
    updateTime: '2026-11-15 11:30:00'
  },
  {
    id: 'q4',
    title: '请回复本节作业暗号',
    kind: 'fill',
    status: 'enabled',
    remark: '命中任一关键字即正确',
    options: [],
    fillMode: 'keyword',
    numberAnswer: '',
    keywords: ['已完成', '做完了'],
    updateBy: '任希永',
    updateTime: '2026-11-16 16:40:00'
  },
  {
    id: 'q5',
    title: '今天直播你是否听完？',
    kind: 'single',
    status: 'disabled',
    remark: '停用示例',
    options: [
      { text: '听完了', correct: true },
      { text: '没听完', correct: false }
    ],
    fillMode: '',
    numberAnswer: '',
    keywords: [],
    updateBy: '管理员',
    updateTime: '2026-11-17 10:00:00'
  },
  {
    id: 'q6',
    title: '当前操作卡在哪一步？',
    kind: 'multiple',
    status: 'disabled',
    remark: '',
    options: [
      { text: '找不到功能入口', correct: true },
      { text: '回测后没有保存', correct: true },
      { text: '已经做完', correct: false }
    ],
    fillMode: '',
    numberAnswer: '',
    keywords: [],
    updateBy: '管理员',
    updateTime: '2026-11-18 09:12:00'
  }
]

function nowText(): string {
  const date = new Date()
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

function copyItem(item: QuestionMaintainItem): QuestionMaintainItem {
  return {
    ...item,
    options: item.options.map((option) => ({ ...option })),
    keywords: [...item.keywords]
  }
}

function normalize(
  payload: QuestionMaintainSave
): Omit<QuestionMaintainItem, 'id' | 'updateBy' | 'updateTime'> {
  const choice = payload.kind !== 'fill'
  return {
    title: payload.title.trim(),
    kind: payload.kind,
    status: payload.status,
    remark: payload.remark.trim(),
    options: choice
      ? payload.options.map((option) => ({ text: option.text.trim(), correct: option.correct }))
      : [],
    fillMode: payload.kind === 'fill' ? payload.fillMode : '',
    numberAnswer:
      payload.kind === 'fill' && payload.fillMode === 'number' ? payload.numberAnswer.trim() : '',
    keywords:
      payload.kind === 'fill' && payload.fillMode === 'keyword'
        ? payload.keywords.map((item) => item.trim())
        : []
  }
}

/**
 * 问题维护列表
 * GET /engine-config/question-maintain/list
 */
export function fetchQuestionMaintainListMock(query: QuestionMaintainQuery) {
  const title = query.title?.trim() || ''
  const filtered = questions.filter((item) => {
    if (title && !item.title.includes(title)) return false
    if (query.kind && item.kind !== query.kind) return false
    if (query.status && item.status !== query.status) return false
    return true
  })
  const sorted = [...filtered].sort((a, b) => b.updateTime.localeCompare(a.updateTime))
  const start = (query.page - 1) * query.pageSize
  return {
    list: sorted.slice(start, start + query.pageSize).map(copyItem),
    total: sorted.length
  }
}

/**
 * 新增或更新问题
 * POST /engine-config/question-maintain/save
 */
export function saveQuestionMaintainMock(payload: QuestionMaintainSave): QuestionMaintainItem {
  const title = payload.title.trim()
  const duplicated = questions.some((item) => item.title === title && item.id !== payload.id)
  if (duplicated) throw new Error('该问题已存在')
  const next = normalize(payload)
  if (payload.id) {
    const index = questions.findIndex((item) => item.id === payload.id)
    if (index < 0) throw new Error('问题不存在')
    questions[index] = { ...questions[index], ...next, updateBy: OPERATOR, updateTime: nowText() }
    return copyItem(questions[index])
  }
  const created: QuestionMaintainItem = {
    id: `q${seq}`,
    ...next,
    updateBy: OPERATOR,
    updateTime: nowText()
  }
  seq += 1
  questions = [created, ...questions]
  return copyItem(created)
}

/**
 * 启用或禁用问题
 * POST /engine-config/question-maintain/status
 */
export function setQuestionMaintainStatusMock(id: string, status: QuestionMaintainItem['status']) {
  const target = questions.find((item) => item.id === id)
  if (!target) throw new Error('问题不存在')
  if (target.status === status) {
    throw new Error(status === 'enabled' ? '已启用的问题不可操作启用' : '已禁用的问题不可操作禁用')
  }
  target.status = status
  target.updateBy = OPERATOR
  target.updateTime = nowText()
  return copyItem(target)
}

/**
 * 删除问题
 * POST /engine-config/question-maintain/delete
 */
export function deleteQuestionMaintainMock(id: string) {
  const exists = questions.some((item) => item.id === id)
  if (!exists) throw new Error('问题不存在')
  questions = questions.filter((item) => item.id !== id)
  return true
}
