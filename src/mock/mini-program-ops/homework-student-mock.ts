/**
 * 教学运营 / 小程序作业 Mock — 学员端提交、课次入口、选项
 */

import type {
  CollectRow,
  HomeworkTask,
  StudentHomeworkView,
  SurveyQuestionView
} from '@/types/mini-program-ops'
import { RULE_MESSAGE } from '@/types/mini-program-ops'
import {
  applyStrategyAutoReview,
  applyWecomAutoReview,
  parseWecomCustomerAnswer
} from '@/types/mini-program-ops-format'
import { bumpCollectSeq, collects, questions, setCollects, tasks } from './data'
import { recountTask } from './homework-mock'

function surveyNeedReview(questionIds: number[] = []) {
  return questionIds.some((id) => questions.find((q) => q.id === id)?.type === 'short')
}

function taskNeedReview(task: HomeworkTask) {
  if (task.kind === 'strategy' || task.kind === 'upload') return true
  if (task.kind === 'survey') return surveyNeedReview(task.questionIds)
  return false
}

function objectiveAllCorrect(questionIds: number[] = [], answers: Record<string, string>) {
  for (const id of questionIds) {
    const q = questions.find((x) => x.id === id)
    if (!q || q.type === 'short') continue
    const raw = answers[String(id)] ?? answers[`q${id}`] ?? ''
    if (q.type === 'multiple') {
      const expect = String(q.answer || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .sort()
        .join(',')
      const got = String(raw)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .sort()
        .join(',')
      if (expect && got !== expect) return false
    } else if (q.answer && String(raw).trim() !== String(q.answer).trim()) {
      return false
    }
  }
  return true
}

function assertCanSubmit(status: CollectRow['status']) {
  if (status === 'submitted' || status === 'done') {
    throw new Error('已交卷或已完成，无需重复提交')
  }
}

function toSurveyQuestions(ids: number[] = []): SurveyQuestionView[] {
  return ids
    .map((id) => questions.find((q) => q.id === id && q.status === 'enabled'))
    .filter(Boolean)
    .map((q) => ({
      id: q!.id,
      title: q!.title,
      type: q!.type,
      options: q!.options,
      required: q!.required
    }))
}

function ensureCollect(taskId: number, studentId: string, from: string) {
  let row = collects.find((c) => c.taskId === taskId && c.studentId === studentId)
  const task = tasks.find((t) => t.id === taskId)
  if (!task) throw new Error('作业不存在')
  if (!row) {
    const id = bumpCollectSeq()
    row = {
      id,
      taskId,
      taskTitle: task.title,
      kind: task.kind,
      studentId,
      studentName: studentId === 'S1001' ? '海风' : '学员',
      ownerName: '张三',
      termName: task.termName,
      lessonName: task.lessonName,
      status: 'pending',
      entrySource: from === 'course' ? 'course' : 'link',
      strategyName: task.strategyNames?.length
        ? task.strategyNames.join('、')
        : task.strategyName,
      softwarePlatform: task.softwarePlatform,
      needReview: taskNeedReview(task)
    }
    setCollects([row, ...collects])
  }
  return { row, task }
}

function buildStudentView(task: HomeworkTask, row: CollectRow, from: string): StudentHomeworkView {
  return {
    taskId: task.id,
    studentId: row.studentId,
    studentName: row.studentName,
    title: task.title,
    kind: task.kind,
    description: task.description || '',
    contentFiles: task.contentFiles,
    wecomReply: row.wecomReply,
    strategyName: task.strategyNames?.length
      ? task.strategyNames.join('、')
      : task.strategyName,
    softwarePlatform: task.softwarePlatform,
    totalReturn: row.totalReturn,
    annualReturn: row.annualReturn,
    winRate: row.winRate,
    maxDrawdown: row.maxDrawdown,
    questions: task.kind === 'survey' ? toSurveyQuestions(task.questionIds) : undefined,
    maxImages: task.maxImages,
    uploadHint: task.uploadHint,
    status: row.status,
    deadline: task.deadline,
    lessonName: `${task.termName} · ${task.lessonName}`,
    entrySource: from === 'course' ? 'course' : 'link',
    rejectReason: row.rejectReason,
    needReview:
      task.kind === 'strategy' ||
      task.kind === 'upload' ||
      (task.kind === 'survey' && surveyNeedReview(task.questionIds))
  }
}

export function getStudentHomeworkMock(taskId: number, studentId: string, from: string) {
  const { row, task } = ensureCollect(taskId, studentId, from)
  return buildStudentView(task, row, from)
}

export function openStudentHomeworkMock(taskId: number, studentId: string, from: string) {
  const { row, task } = ensureCollect(taskId, studentId, from)
  if (row.status === 'pending') {
    throw new Error('尚未收到企微作业，请先发送或等待触发')
  }
  if (row.status === 'sent') {
    row.status = 'opened'
    row.openTime = '2026-09-07 19:35:00'
  }
  const t = tasks.find((x) => x.id === taskId)
  if (t) {
    t.openedCount = collects.filter(
      (c) =>
        c.taskId === taskId &&
        ['opened', 'submitted', 'done', 'rejected', 'overdue'].includes(c.status)
    ).length
  }
  return buildStudentView(task, row, from)
}

export function completeBehaviorMock(taskId: number, studentId: string, from: string) {
  const { row, task } = ensureCollect(taskId, studentId, from)
  if (task.kind !== 'strategy') throw new Error('非软件执行型作业')
  if (row.status === 'pending') throw new Error('尚未收到企微作业')
  assertCanSubmit(row.status)
  const metrics =
    task.strategyName === '因子组合回测' || task.strategyNames?.includes('因子组合回测')
      ? {
          totalReturn: '326.5%',
          annualReturn: '118.0%',
          winRate: '62.0%',
          maxDrawdown: '21.3%'
        }
      : {
          totalReturn: '86.2%',
          annualReturn: '41.5%',
          winRate: '58.0%',
          maxDrawdown: '12.4%'
        }
  if (row.status === 'sent') {
    row.status = 'opened'
    row.openTime = '2026-09-07 19:35:00'
  }
  row.submitTime = '2026-09-07 16:20:00'
  row.trackTime = row.submitTime
  row.submitChannel = 'track'
  row.softwarePlatform = task.softwarePlatform
  row.totalReturn = metrics.totalReturn
  row.annualReturn = metrics.annualReturn
  row.winRate = metrics.winRate
  row.maxDrawdown = metrics.maxDrawdown
  row.strategyName = row.strategyName || '量化平台'
  row.strategyFactors = row.strategyFactors || '深证A股，总股本，股价'
  row.sourcePlatform = row.sourcePlatform || 'app'
  row.rejectReason = undefined
  row.republished = undefined
  row.behaviorSummary = `${
    task.strategyNames?.length ? task.strategyNames.join('、') : task.strategyName || '回测'
  } · 累计收益 ${metrics.totalReturn}`
  applyStrategyAutoReview(row, task, row.submitTime)
  recountTask(taskId)
  return buildStudentView(task, row, from)
}

export function submitFormHomeworkMock(
  taskId: number,
  studentId: string,
  answers: Record<string, string>,
  from: string
) {
  const { row, task } = ensureCollect(taskId, studentId, from)
  if (task.kind !== 'survey') throw new Error('非问卷作业')
  if (row.status === 'pending') throw new Error('尚未收到企微作业')
  assertCanSubmit(row.status)
  if (row.status === 'sent') {
    row.status = 'opened'
    row.openTime = '2026-09-07 19:35:00'
  }
  const need = surveyNeedReview(task.questionIds)
  const allOk = objectiveAllCorrect(task.questionIds, answers || {})
  row.submitTime = '2026-08-15 16:25:00'
  row.rejectReason = undefined
  row.needReview = need || !allOk
  if (need || !allOk) {
    row.status = 'submitted'
    row.formSummary = need ? '已交卷（含简答，待批阅）' : '已交卷（客观题有误，待批阅）'
  } else {
    row.status = 'done'
    row.doneTime = row.submitTime
    row.formSummary = '已交卷 · 客观题自动通过'
  }
  recountTask(taskId)
  return buildStudentView(task, row, from)
}

export function completeWecomReplyMock(
  taskId: number,
  studentId: string,
  reply: string,
  from: string
) {
  const { row, task } = ensureCollect(taskId, studentId, from)
  if (task.kind !== 'wecom') throw new Error('非企微消息互动型作业')
  if (row.status === 'pending') throw new Error('尚未收到企微作业')
  assertCanSubmit(row.status)
  const text = reply.trim()
  if (!text) throw new Error('请填写回复内容')
  const keywords = (task.collectKeywords || []).map((item) => String(item).trim()).filter(Boolean)
  if (!keywords.length) throw new Error(RULE_MESSAGE.collectKeywordsRequired)
  if (!keywords.some((keyword) => text.includes(keyword))) {
    throw new Error(RULE_MESSAGE.collectKeywordMiss)
  }
  if (row.status === 'sent') {
    row.status = 'opened'
    row.openTime = '2026-09-07 19:35:00'
  }
  row.submitTime = '2026-09-07 20:16:00'
  row.wecomReply = text
  row.customerAnswer = parseWecomCustomerAnswer(text, keywords)
  row.rejectReason = undefined
  row.behaviorSummary = `企微回复：${text}`
  applyWecomAutoReview(row, task, row.submitTime)
  recountTask(taskId)
  return buildStudentView(task, row, from)
}

export function submitUploadHomeworkMock(
  taskId: number,
  studentId: string,
  imageCount: number,
  from: string
) {
  const { row, task } = ensureCollect(taskId, studentId, from)
  if (task.kind !== 'upload') throw new Error('非上传作业')
  assertCanSubmit(row.status)
  row.status = 'submitted'
  row.submitTime = '2026-08-15 16:30:00'
  row.imageCount = imageCount
  row.needReview = true
  row.rejectReason = undefined
  recountTask(taskId)
  return buildStudentView(task, row, from)
}

export function fetchMpCourseHomeworkMock() {
  const published = tasks.filter(
    (t) => t.status === 'published' && t.termName === '量化三星2班（新购）'
  )
  const lessons = [
    {
      id: 1,
      name: '第1课',
      hasHomework: false,
      taskId: null as number | null,
      statusText: '本节无作业'
    },
    {
      id: 2,
      name: '第2课',
      hasHomework: true,
      taskId: 1,
      statusText: '待提交 · 择时策略回测'
    },
    { id: 3, name: '第3课', hasHomework: false, taskId: null, statusText: '本节无作业' },
    {
      id: 4,
      name: '第4课',
      hasHomework: true,
      taskId: 2,
      statusText: '待提交 · 量化平台定制回测'
    }
  ]
  const mine = collects.find((c) => c.studentId === 'S1001' && c.taskId === 1)
  if (mine?.status === 'done') lessons[1].statusText = '正确 · 买卖方法回测'
  else if (mine?.status === 'submitted') lessons[1].statusText = '已完成 · 待确认'
  else if (mine?.status === 'rejected') lessons[1].statusText = '不正确 · 买卖方法回测'
  else if (mine?.status === 'opened') lessons[1].statusText = '已打开策略'
  else if (mine?.status === 'sent') lessons[1].statusText = '已发企微 · 待做回测'
  const mine2 = collects.find((c) => c.studentId === 'S1001' && c.taskId === 2)
  if (mine2?.status === 'done') lessons[3].statusText = '正确 · 因子组合回测'
  else if (mine2?.status === 'submitted') lessons[3].statusText = '已完成 · 待确认'
  else if (mine2?.status === 'rejected') lessons[3].statusText = '不正确 · 因子组合回测'
  else if (mine2?.status === 'opened') lessons[3].statusText = '已打开策略'
  else if (mine2?.status === 'sent') lessons[3].statusText = '已发企微 · 待做回测'
  else if (mine2?.status === 'pending') lessons[3].statusText = '未发送 · 等待回复「作业」'
  return { termName: '量化三星2班（新购）', lessons, publishedCount: published.length }
}

export function fetchTermLessonOptionsMock() {
  const termTypes = [
    {
      name: '量化三星（新购）',
      terms: ['量化三星2班（新购）', '量化三星3班（新购）']
    },
    {
      name: '量化三星（升级）',
      terms: ['六星服务A班（升级）']
    }
  ]
  return {
    termTypes,
    terms: termTypes.flatMap((t) => t.terms),
    lessons: ['第1课', '第2课', '第3课', '第4课'],
    strategies: ['买卖方法回测', '市净率战法', '因子组合回测', '择时策略回测', '动量因子回测'],
    platforms: [
      { id: 'timing', name: '择时策略' },
      { id: 'quant', name: '量化平台-定制' }
    ]
  }
}
