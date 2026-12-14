/**
 * 作业管理 Mock 数据
 */

import type {
  Homework,
  HomeworkFormData,
  HomeworkListParams,
  HomeworkQuestionItem
} from '@/types/homework/homework'
import { getQuestionDetailMock } from '@/mock/homework/question'
import { createCrudMock } from '@/utils/crud'

let homeworks: Homework[] = [
  {
    id: 1,
    title: '安全规范基础知识测验',
    description: '涵盖安全标识、防护用品及现场管理相关内容，用于新员工入职培训。',
    mode: 'normal',
    status: 'ongoing',
    deadline: '2026-07-15 23:59:59',
    maxSubmit: 3,
    scoreStrategy: 'highest',
    questions: [
      { questionId: 1, stem: '以下哪项属于安全作业的基本要求？', type: 'single', score: 5, sort: 1 },
      { questionId: 2, stem: '以下哪些属于正确的现场管理措施？（多选）', type: 'multiple', score: 10, sort: 2 },
      { questionId: 3, stem: '标准作业流程中，开工前必须完成的检查简称是____。', type: 'fill', score: 5, sort: 3 }
    ],
    assignment: {
      classIds: [1, 2],
      classNames: ['2026春季一班', '2026春季二班'],
      studentIds: [],
      studentNames: [],
      assignedCount: 48
    },
    totalScore: 20,
    submittedCount: 36,
    submitRate: 75,
    createTime: '2026-06-20 09:00:00',
    updateTime: '2026-06-20 10:00:00',
    publishTime: '2026-06-20 10:00:00'
  },
  {
    id: 2,
    title: '设备异常处理实操考核',
    description: '限时作答，考察学员对设备异常标准处理流程的掌握程度。',
    mode: 'timed',
    status: 'grading',
    deadline: '2026-07-10 18:00:00',
    duration: 60,
    maxSubmit: 1,
    scoreStrategy: 'latest',
    questions: [
      { questionId: 4, stem: '请简述遇到设备异常时的标准处理步骤。', type: 'short_answer', score: 15, sort: 1 },
      { questionId: 5, stem: '请上传现场安全标识摆放的照片（至少 1 张）。', type: 'photo', score: 10, sort: 2 }
    ],
    assignment: {
      classIds: [1],
      classNames: ['2026春季一班'],
      studentIds: [101, 102],
      studentNames: ['张三', '李四'],
      assignedCount: 26
    },
    totalScore: 25,
    submittedCount: 22,
    submitRate: 85,
    createTime: '2026-06-15 14:00:00',
    updateTime: '2026-07-06 08:30:00',
    publishTime: '2026-06-16 09:00:00'
  },
  {
    id: 3,
    title: '综合技能评估（文件提交）',
    description: '要求学员上传完整检查记录文档，AI 辅助批改后教师复核。',
    mode: 'normal',
    status: 'completed',
    deadline: '2026-06-30 23:59:59',
    maxSubmit: 2,
    scoreStrategy: 'highest',
    questions: [
      { questionId: 6, stem: '请上传本次作业的检查表或记录文档。', type: 'file', score: 20, sort: 1 }
    ],
    assignment: {
      classIds: [2],
      classNames: ['2026春季二班'],
      studentIds: [],
      studentNames: [],
      assignedCount: 22
    },
    totalScore: 20,
    submittedCount: 22,
    submitRate: 100,
    createTime: '2026-06-01 09:00:00',
    updateTime: '2026-07-01 16:00:00',
    publishTime: '2026-06-02 10:00:00'
  },
  {
    id: 4,
    title: '暑期预习作业（草稿）',
    description: '暑期预习内容，待教师确认题目后发布。',
    mode: 'normal',
    status: 'draft',
    deadline: '2026-08-31 23:59:59',
    maxSubmit: 1,
    scoreStrategy: 'latest',
    questions: [
      { questionId: 1, stem: '以下哪项属于安全作业的基本要求？', type: 'single', score: 5, sort: 1 }
    ],
    assignment: {
      classIds: [],
      classNames: [],
      studentIds: [],
      studentNames: [],
      assignedCount: 0
    },
    totalScore: 5,
    submittedCount: 0,
    submitRate: 0,
    createTime: '2026-07-05 11:00:00',
    updateTime: '2026-07-05 11:00:00'
  },
  {
    id: 5,
    title: '五月安全月专项练习',
    description: '五月安全月主题活动配套练习，已截止。',
    mode: 'normal',
    status: 'deadline',
    deadline: '2026-05-31 23:59:59',
    maxSubmit: 2,
    scoreStrategy: 'highest',
    questions: [
      { questionId: 2, stem: '以下哪些属于正确的现场管理措施？（多选）', type: 'multiple', score: 10, sort: 1 },
      { questionId: 3, stem: '标准作业流程中，开工前必须完成的检查简称是____。', type: 'fill', score: 5, sort: 2 }
    ],
    assignment: {
      classIds: [1, 2],
      classNames: ['2026春季一班', '2026春季二班'],
      studentIds: [],
      studentNames: [],
      assignedCount: 48
    },
    totalScore: 15,
    submittedCount: 40,
    submitRate: 83,
    createTime: '2026-05-01 09:00:00',
    updateTime: '2026-06-01 00:00:00',
    publishTime: '2026-05-02 10:00:00'
  },
  {
    id: 6,
    title: '临时抽查作业（已撤回）',
    description: '因题目调整临时撤回，待重新发布。',
    mode: 'normal',
    status: 'withdrawn',
    deadline: '2026-07-20 23:59:59',
    maxSubmit: 1,
    scoreStrategy: 'latest',
    questions: [
      { questionId: 4, stem: '请简述遇到设备异常时的标准处理步骤。', type: 'short_answer', score: 15, sort: 1 }
    ],
    assignment: {
      classIds: [1],
      classNames: ['2026春季一班'],
      studentIds: [],
      studentNames: [],
      assignedCount: 24
    },
    totalScore: 15,
    submittedCount: 5,
    submitRate: 21,
    createTime: '2026-07-01 09:00:00',
    updateTime: '2026-07-03 15:00:00',
    publishTime: '2026-07-02 10:00:00'
  }
]

const homeworkCrud = createCrudMock<Homework>(homeworks, {
  searchFields: ['title']
})

const syncHomeworks = () => {
  homeworks = homeworkCrud.getData()
}

const CLASS_OPTIONS = [
  { id: 1, name: '2026春季一班', studentCount: 24 },
  { id: 2, name: '2026春季二班', studentCount: 24 }
]

const STUDENT_OPTIONS = [
  { id: 101, name: '张三', classId: 1 },
  { id: 102, name: '李四', classId: 1 },
  { id: 103, name: '王五', classId: 2 }
]

const buildQuestions = (questionIds: number[]): HomeworkQuestionItem[] => {
  return questionIds
    .map((questionId, index) => {
      const detail = getQuestionDetailMock(questionId)
      if (!detail) return null
      return {
        questionId: detail.id,
        stem: detail.stem,
        type: detail.type,
        score: detail.score,
        sort: index + 1
      }
    })
    .filter((item): item is HomeworkQuestionItem => item !== null)
}

const buildAssignment = (classIds: number[], studentIds: number[]) => {
  const classNames = CLASS_OPTIONS.filter((item) => classIds.includes(item.id)).map(
    (item) => item.name
  )
  const studentNames = STUDENT_OPTIONS.filter((item) => studentIds.includes(item.id)).map(
    (item) => item.name
  )
  const classStudentCount = CLASS_OPTIONS.filter((item) => classIds.includes(item.id)).reduce(
    (sum, item) => sum + item.studentCount,
    0
  )
  const extraStudents = studentIds.filter(
    (id) => !STUDENT_OPTIONS.find((s) => s.id === id && classIds.includes(s.classId))
  ).length

  return {
    classIds,
    classNames,
    studentIds,
    studentNames,
    assignedCount: classStudentCount + extraStudents
  }
}

const calcTotalScore = (questions: HomeworkQuestionItem[]) =>
  questions.reduce((sum, item) => sum + item.score, 0)

const formatNow = () => {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
}

/**
 * 获取作业列表 Mock
 */
export function getHomeworkListMock(params: HomeworkListParams) {
  const { status, mode, ...rest } = params
  const result = homeworkCrud.getList({
    ...rest,
    status: status || undefined,
    mode: mode || undefined
  })
  syncHomeworks()
  return result
}

/**
 * 获取作业详情 Mock
 */
export function getHomeworkDetailMock(id: number) {
  syncHomeworks()
  return homeworkCrud.getDetail(id)
}

/**
 * 新增作业 Mock
 */
export function addHomeworkMock(data: HomeworkFormData) {
  const questions = buildQuestions(data.questionIds)
  const assignment = buildAssignment(data.classIds, data.studentIds)
  const now = formatNow()

  const result = homeworkCrud.add({
    title: data.title,
    description: data.description,
    mode: data.mode,
    status: 'draft',
    deadline: data.deadline,
    duration: data.mode === 'timed' ? data.duration : undefined,
    maxSubmit: data.maxSubmit,
    scoreStrategy: data.scoreStrategy,
    questions,
    assignment,
    totalScore: calcTotalScore(questions),
    submittedCount: 0,
    submitRate: 0,
    createTime: now,
    updateTime: now
  })
  syncHomeworks()
  return result
}

/**
 * 更新作业 Mock
 */
export function updateHomeworkMock(id: number, data: HomeworkFormData) {
  const existing = homeworkCrud.getDetail(id)
  if (!existing) {
    throw new Error('作业不存在')
  }
  if (existing.status !== 'draft' && existing.status !== 'withdrawn') {
    throw new Error('仅草稿或已撤回状态的作业可编辑')
  }

  const questions = buildQuestions(data.questionIds)
  const assignment = buildAssignment(data.classIds, data.studentIds)
  const now = formatNow()

  const result = homeworkCrud.update({
    id,
    title: data.title,
    description: data.description,
    mode: data.mode,
    deadline: data.deadline,
    duration: data.mode === 'timed' ? data.duration : undefined,
    maxSubmit: data.maxSubmit,
    scoreStrategy: data.scoreStrategy,
    questions,
    assignment,
    totalScore: calcTotalScore(questions),
    updateTime: now
  })
  syncHomeworks()
  return result
}

/**
 * 删除作业 Mock
 */
export function deleteHomeworkMock(id: number) {
  const existing = homeworkCrud.getDetail(id)
  if (!existing) return false
  if (existing.status !== 'draft' && existing.status !== 'withdrawn') {
    throw new Error('仅草稿或已撤回状态的作业可删除')
  }
  const result = homeworkCrud.delete(id)
  syncHomeworks()
  return result
}

/**
 * 复制作业 Mock
 */
export function copyHomeworkMock(id: number) {
  const existing = homeworkCrud.getDetail(id)
  if (!existing) {
    throw new Error('作业不存在')
  }
  const now = formatNow()
  const result = homeworkCrud.add({
    ...existing,
    id: undefined,
    title: `${existing.title}（副本）`,
    status: 'draft',
    submittedCount: 0,
    submitRate: 0,
    publishTime: undefined,
    createTime: now,
    updateTime: now
  })
  syncHomeworks()
  return result
}

/**
 * 发布作业 Mock
 */
export function publishHomeworkMock(id: number) {
  const existing = homeworkCrud.getDetail(id)
  if (!existing) {
    throw new Error('作业不存在')
  }
  if (existing.status !== 'draft') {
    throw new Error('仅草稿状态的作业可发布')
  }
  if (existing.questions.length === 0) {
    throw new Error('请至少添加一道题目')
  }
  if (existing.assignment.assignedCount === 0) {
    throw new Error('请至少指定一个期次或学员')
  }

  const now = formatNow()
  const result = homeworkCrud.update({
    id,
    status: 'ongoing',
    publishTime: now,
    updateTime: now
  })
  syncHomeworks()
  return result
}

/**
 * 撤回作业 Mock
 */
export function withdrawHomeworkMock(id: number) {
  const existing = homeworkCrud.getDetail(id)
  if (!existing) {
    throw new Error('作业不存在')
  }
  if (existing.status !== 'ongoing' && existing.status !== 'grading') {
    throw new Error('仅进行中或批改中的作业可撤回')
  }

  const now = formatNow()
  const result = homeworkCrud.update({
    id,
    status: 'withdrawn',
    updateTime: now
  })
  syncHomeworks()
  return result
}

/** 获取期次选项（供表单使用） */
export function getHomeworkClassOptionsMock() {
  return CLASS_OPTIONS
}

/** 获取学员选项（供表单使用） */
export function getHomeworkStudentOptionsMock() {
  return STUDENT_OPTIONS
}
