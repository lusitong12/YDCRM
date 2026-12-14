/**
 * 教学运营 / 小程序作业 Mock — 作业发布 / 回收 / 分析
 */

import type {
  CollectRow,
  HomeworkAnalyticsData,
  HomeworkKind,
  HomeworkTask,
  HomeworkTaskForm,
  HomeworkTaskQuery,
  CollectStatus
} from '@/types/mini-program-ops'
import {
  COLLECT_KEYWORD_MAX_COUNT,
  COLLECT_KEYWORD_MAX_LENGTH,
  RULE_MESSAGE,
  formatTaskTermLabel
} from '@/types/mini-program-ops'
import { RULE_STRATEGY_OPTIONS } from './seed-rules'
import {
  bumpCollectSeq,
  bumpTaskSeq,
  collects,
  paginate,
  setCollects,
  setTasks,
  tasks
} from './data'

const TERM_TYPE_OPTIONS = [
  {
    name: '量化三星（新购）',
    terms: ['量化三星2班（新购）', '量化三星3班（新购）']
  },
  {
    name: '量化三星（升级）',
    terms: ['六星服务A班（升级）']
  }
]

const DEMO_STUDENTS = [
  {
    studentId: 'S1001',
    studentName: '海风',
    customerName: '陈海',
    customerNickname: '海风',
    ownerName: '张三',
    serviceSalesName: '李顾问',
    serviceDeptName: '业务一部',
    termName: '量化三星2班（新购）'
  },
  {
    studentId: 'S1002',
    studentName: '阿杰',
    customerName: '王杰',
    customerNickname: '阿杰',
    ownerName: '张三',
    serviceSalesName: '李顾问',
    serviceDeptName: '业务一部',
    termName: '量化三星2班（新购）'
  },
  {
    studentId: 'S2001',
    studentName: '小满',
    customerName: '李小满',
    customerNickname: '小满',
    ownerName: '张三',
    serviceSalesName: '王顾问',
    serviceDeptName: '销售运营部',
    termName: '量化三星3班（新购）'
  },
  {
    studentId: 'S2002',
    studentName: '北辰',
    customerName: '张北辰',
    customerNickname: '北辰',
    ownerName: '吴九',
    serviceSalesName: '赵顾问',
    serviceDeptName: '综合部',
    termName: '六星服务A班（升级）'
  }
]

const SENT_STATUS: CollectStatus[] = ['sent', 'opened', 'submitted', 'done', 'rejected', 'overdue']
const OPENED_STATUS: CollectStatus[] = ['opened', 'submitted', 'done', 'rejected', 'overdue']
const DONE_HW_STATUS: CollectStatus[] = ['submitted', 'done', 'rejected']

function resolveScopeFields(form: HomeworkTaskForm) {
  const scopeMode = form.scopeMode || 'terms'
  if (scopeMode === 'term_type') {
    if (!form.termType?.trim()) throw new Error('请选择期型')
    const opt = TERM_TYPE_OPTIONS.find((t) => t.name === form.termType)
    if (!opt) throw new Error('期型不存在')
    const exclude = form.excludeTermNames || []
    const included = opt.terms.filter((name) => !exclude.includes(name))
    if (!included.length) throw new Error('排除后无可布置期次，请调整排除列表')
    return {
      scopeMode: 'term_type' as const,
      termType: form.termType,
      excludeTermNames: exclude,
      termNames: included,
      termName: formatTaskTermLabel({
        scopeMode: 'term_type',
        termType: form.termType,
        excludeTermNames: exclude,
        termName: included[0]
      })
    }
  }
  const termNames = (form.termNames || []).filter(Boolean)
  if (!termNames.length && form.termName) termNames.push(form.termName)
  if (!termNames.length) throw new Error('请至少选择一个期次')
  return {
    scopeMode: 'terms' as const,
    termType: undefined,
    excludeTermNames: undefined,
    termNames,
    termName: formatTaskTermLabel({
      scopeMode: 'terms',
      termNames,
      termName: termNames[0]
    })
  }
}

export function recountTask(taskId: number) {
  const t = tasks.find((x) => x.id === taskId)
  if (!t) return
  const rows = collects.filter((c) => c.taskId === taskId)
  t.assignedCount = rows.length
  t.sentCount = rows.filter((r) => SENT_STATUS.includes(r.status)).length
  t.openedCount =
    t.kind === 'wecom'
      ? 0
      : rows.filter((r) => OPENED_STATUS.includes(r.status)).length
  t.submittedCount = rows.filter((r) => DONE_HW_STATUS.includes(r.status)).length
  t.doneCount = rows.filter((r) => r.status === 'done').length
  t.pendingCount = rows.filter((r) => r.status === 'submitted').length
  t.rewardCount = rows.filter((r) => r.rewardSent).length
}

function markSent(row: CollectRow) {
  if (row.status !== 'pending') return
  row.status = 'sent'
  row.entrySource = 'wecom'
  row.wecomSentTime = '2026-09-07 19:30:00'
}

/** 回收行展示用：多选策略用顿号拼接 */
function formatTaskStrategies(task: HomeworkTask) {
  if (task.strategyNames?.length) return task.strategyNames.join('、')
  return task.strategyName
}

function ensureRangeRows(task: HomeworkTask) {
  const targetTerms =
    task.termNames && task.termNames.length ? task.termNames : [task.termName].filter(Boolean)
  const existed = new Set(collects.filter((c) => c.taskId === task.id).map((c) => c.studentId))
  const created = DEMO_STUDENTS.filter(
    (s) => targetTerms.includes(s.termName) && !existed.has(s.studentId)
  ).map((s) => {
    const collectId = bumpCollectSeq()
    return {
      id: collectId,
      taskId: task.id,
      taskTitle: task.title,
      kind: task.kind,
      studentId: s.studentId,
      studentName: s.studentName,
      customerName: s.customerName,
      customerNickname: s.customerNickname,
      ownerName: s.ownerName,
      serviceSalesName: s.serviceSalesName,
      serviceDeptName: s.serviceDeptName,
      termName: s.termName,
      lessonName: task.lessonName,
      status: 'pending' as const,
      entrySource: '-' as const,
      strategyName: formatTaskStrategies(task),
      needReview: true
    }
  })
  if (created.length) setCollects([...created, ...collects])
}

function recountAllTasks() {
  tasks.forEach((t) => recountTask(t.id))
}

/** 作业列表 */
export function getHomeworkTaskListMock(params: HomeworkTaskQuery) {
  applyAutoArchiveMock()
  recountAllTasks()
  let list = [...tasks]
  if (params.title) list = list.filter((t) => t.title.includes(String(params.title)))
  if (params.kind) list = list.filter((t) => t.kind === params.kind)
  if (params.status) list = list.filter((t) => t.status === params.status)
  if (params.termName) list = list.filter((t) => t.termName.includes(String(params.termName)))
  const { list: records, total } = paginate(list, params.page, params.pageSize)
  return { records, total }
}

function nowText() {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

/** 截止时间已到则自动标记为已截止，未提交客户记为已逾期 */
export function applyAutoDeadlineMock() {
  const now = nowText()
  tasks.forEach((t) => {
    if (t.status === 'closed' && t.deadline && t.deadline > now) {
      t.status = 'published'
    }
    if (t.status === 'published' && t.deadline && t.deadline <= now) {
      t.status = 'closed'
    }
    if (t.status !== 'closed' && t.status !== 'archived') return
    collects
      .filter((row) => row.taskId === t.id)
      .forEach((row) => {
        if (row.status === 'pending' || row.status === 'sent' || row.status === 'opened') {
          row.status = 'overdue'
        }
      })
  })
}

/** 计划归档时间已到则自动归档（作业管理侧） */
export function applyAutoArchiveMock() {
  applyAutoDeadlineMock()
  const now = nowText()
  tasks.forEach((t) => {
    if (t.status !== 'published' && t.status !== 'closed') return
    if (!t.plannedArchiveTime) return
    if (t.plannedArchiveTime > now) return
    t.status = 'archived'
    t.archivedAt = now
  })
}

function activeTaskStatuses(status: HomeworkTask['status']) {
  return status === 'published' || status === 'closed'
}

/** 草稿作业（待发布） */
export function getDraftTasksMock() {
  applyAutoArchiveMock()
  recountAllTasks()
  return tasks.filter((t) => t.status === 'draft')
}

/** 批改台可见作业（进行中 + 已截止，不含已归档） */
export function getPublishedTasksMock() {
  applyAutoDeadlineMock()
  recountAllTasks()
  return tasks.filter((t) => t.status === 'published' || t.status === 'closed')
}

/** 已归档作业 */
export function getArchivedTasksMock() {
  applyAutoArchiveMock()
  recountAllTasks()
  return tasks.filter((t) => t.status === 'archived')
}

/** 保存作业（草稿） */
export function saveHomeworkTaskMock(form: HomeworkTaskForm) {
  if (form.kind !== 'strategy' && form.kind !== 'wecom') {
    throw new Error('CRM 仅支持软件执行型、企微消息互动型作业；问卷请走管理后台/火山')
  }
  if (form.kind === 'strategy') {
    const names = (form.strategyNames || [])
      .map((item) => String(item).trim())
      .filter(Boolean)
    const resolved = names.length ? names : form.strategyName ? [form.strategyName] : []
    if (!resolved.length) throw new Error(RULE_MESSAGE.strategyNamesRequired)
    const bad = resolved.find((name) => !RULE_STRATEGY_OPTIONS.includes(name))
    if (bad) throw new Error(RULE_MESSAGE.strategyNameInvalid)
  }
  if (form.kind === 'wecom' && !form.wecomText?.trim() && !form.description?.trim()) {
    throw new Error('请填写作业内容')
  }
  if (form.kind === 'wecom') {
    const keywords = (form.collectKeywords || []).map((item) => String(item).trim()).filter(Boolean)
    if (!keywords.length) throw new Error(RULE_MESSAGE.collectKeywordsRequired)
    if (keywords.length > COLLECT_KEYWORD_MAX_COUNT) {
      throw new Error(RULE_MESSAGE.collectKeywordsTooMany)
    }
    if (keywords.some((item) => item.length > COLLECT_KEYWORD_MAX_LENGTH)) {
      throw new Error(RULE_MESSAGE.collectKeywordTooLong)
    }
  }
  if (form.publishMode === 'schedule' && !form.scheduleTime) {
    throw new Error('请选择自动发布时间')
  }
  if (form.publishMode === 'trigger' && !form.triggerMessage?.trim()) {
    throw new Error('请填写触发固定消息')
  }
  const scopeFields = resolveScopeFields(form)
  const strategyNames =
    form.kind === 'strategy'
      ? (form.strategyNames || [])
          .map((item) => String(item).trim())
          .filter(Boolean)
          .concat(form.strategyName && !(form.strategyNames || []).length ? [form.strategyName] : [])
          .filter((name, index, arr) => arr.indexOf(name) === index)
      : undefined
  const strategyName = strategyNames?.[0]

  if (form.id) {
    const idx = tasks.findIndex((t) => t.id === form.id)
    if (idx >= 0) {
      if (tasks[idx].status === 'published' || tasks[idx].status === 'closed') {
        throw new Error('已生效作业请先撤回再编辑')
      }
      if (tasks[idx].status === 'archived') throw new Error('已归档作业不可编辑')
      tasks[idx] = {
        ...tasks[idx],
        ...form,
        ...scopeFields,
        id: form.id,
        status: 'draft',
        strategyName,
        strategyNames,
        plannedArchiveTime: form.plannedArchiveTime || undefined,
        sentCount: tasks[idx].sentCount
      }
      return tasks[idx]
    }
  }

  const id = bumpTaskSeq()
  const row: HomeworkTask = {
    id,
    title: form.title,
    kind: form.kind,
    scope: form.scope,
    ...scopeFields,
    lessonName: form.lessonName,
    strategyName,
    strategyNames,
    publishMode: form.publishMode || 'manual',
    scheduleTime: form.scheduleTime,
    triggerMessage: form.triggerMessage,
    wecomText: form.wecomText || form.description,
    collectKeywords:
      form.kind === 'wecom'
        ? (form.collectKeywords || []).map((item) => String(item).trim()).filter(Boolean)
        : undefined,
    contentFiles: form.contentFiles || [],
    questionIds: form.questionIds,
    maxImages: form.maxImages ?? 3,
    uploadHint: form.uploadHint,
    status: 'draft',
    deadline: form.deadline,
    plannedArchiveTime: form.plannedArchiveTime || undefined,
    assignedCount: 0,
    sentCount: 0,
    openedCount: 0,
    submittedCount: 0,
    doneCount: 0,
    createBy: '当前用户',
    createTime: '2026-09-07 19:00:00',
    description: form.description
  }
  setTasks([row, ...tasks])
  return row
}

/** 生效作业（按发布方式下发） */
export function publishHomeworkTaskMock(id: number) {
  const t = tasks.find((x) => x.id === id)
  if (!t) throw new Error('作业不存在')
  if (t.status === 'archived') throw new Error('已归档作业不可再次生效')
  if (t.status === 'published' || t.status === 'closed') throw new Error('作业已生效')
  t.status = 'published'
  ensureRangeRows(t)
  const mode = t.publishMode || 'manual'
  if (mode === 'manual') {
    collects.filter((c) => c.taskId === id).forEach(markSent)
  }
  recountTask(id)
  applyAutoArchiveMock()
  return t
}

/** 手动归档（不可逆） */
export function archiveHomeworkTaskMock(id: number) {
  const t = tasks.find((x) => x.id === id)
  if (!t) throw new Error('作业不存在')
  if (t.status === 'archived') throw new Error('作业已归档')
  if (t.status !== 'published' && t.status !== 'closed') {
    throw new Error('仅进行中的作业可归档')
  }
  t.status = 'archived'
  t.archivedAt = nowText()
  return t
}

/** 批量归档 */
export function batchArchiveHomeworkTasksMock(ids: number[]) {
  if (!ids.length) throw new Error('请先选择作业')
  ids.forEach((id) => archiveHomeworkTaskMock(id))
  return { count: ids.length }
}

/** 模拟定时到点群发 */
export function simulateScheduleSendMock(id: number) {
  const t = tasks.find((x) => x.id === id)
  if (!t) throw new Error('作业不存在')
  if (t.publishMode !== 'schedule') throw new Error('仅自动发布作业可模拟到点发送')
  if (t.status !== 'published') throw new Error('请先生效作业')
  collects.filter((c) => c.taskId === id).forEach(markSent)
  recountTask(id)
  return t
}

/** 模拟学员发送触发固定消息，触发下发 */
export function simulateTriggerReplyMock(id: number, studentId: string) {
  const t = tasks.find((x) => x.id === id)
  if (!t) throw new Error('作业不存在')
  if (t.publishMode !== 'trigger') throw new Error('仅触发自动发布可模拟回复')
  if (t.status !== 'published') throw new Error('请先生效作业')
  const row = collects.find((c) => c.taskId === id && c.studentId === studentId)
  if (!row) throw new Error('该学员不在本次范围内')
  if (row.status !== 'pending') throw new Error('该学员已发送过作业')
  markSent(row)
  recountTask(id)
  return row
}

/** 撤回为草稿 */
export function unpublishHomeworkTaskMock(id: number) {
  const t = tasks.find((x) => x.id === id)
  if (!t) throw new Error('作业不存在')
  if (t.status === 'archived') throw new Error('已归档作业不可撤回')
  t.status = 'draft'
  return t
}

export function getTaskLinkMock(id: number) {
  return `/mini-program/student-homework/${id}?studentId=S1001&from=wecom`
}

export function getHomeworkTaskMock(id: number) {
  recountAllTasks()
  const task = tasks.find((t) => t.id === id)
  if (!task) throw new Error('作业不存在')
  // 返回快照副本：模拟 HTTP 语义，避免视图持有 mock 内部对象引用，
  // 导致批改后 recount 原地更新计数时统计条不刷新
  return { ...task }
}

export interface ProxyRegisterPayload {
  taskId: number
  studentName: string
  ownerName: string
  remark?: string
  totalReturn?: string
  screenshotUrl?: string
}

/** 代登记微信截图提交 */
export function proxyRegisterCollectMock(payload: ProxyRegisterPayload) {
  const task = tasks.find((t) => t.id === payload.taskId)
  if (!task) throw new Error('作业不存在')
  if (task.status === 'archived') throw new Error('已归档作业不可代登记')
  if (task.status !== 'published' && task.status !== 'closed')
    throw new Error('仅进行中作业可代登记')
  const name = payload.studentName.trim()
  if (!name) throw new Error('请填写学员姓名')
  if (!payload.screenshotUrl?.trim()) throw new Error('请上传微信截图')
  const id = bumpCollectSeq()
  const row: CollectRow = {
    id,
    taskId: task.id,
    taskTitle: task.title,
    kind: task.kind,
    studentId: `P${id}`,
    studentName: name,
    ownerName: payload.ownerName.trim() || '张三',
    termName: task.termName,
    lessonName: task.lessonName,
    status: 'submitted',
    entrySource: 'wecom',
    strategyName: formatTaskStrategies(task),
    wecomSentTime: '2026-09-07 19:30:00',
    submitTime: '2026-09-07 19:32:00',
    submitChannel: 'proxy',
    totalReturn: payload.totalReturn || '—',
    behaviorSummary: payload.remark?.trim() || '微信截图代登记',
    screenshotUrl: payload.screenshotUrl,
    needReview: true
  }
  setCollects([row, ...collects])
  recountTask(task.id)
  return row
}

export function getHomeworkAnalyticsMock(): HomeworkAnalyticsData {
  applyAutoArchiveMock()
  recountAllTasks()
  const active = tasks.filter((t) => t.status === 'published' || t.status === 'closed')
  const activeIds = new Set(active.map((t) => t.id))
  const sentRows = collects.filter((r) => activeIds.has(r.taskId) && SENT_STATUS.includes(r.status))
  const openedRows = collects.filter(
    (r) => activeIds.has(r.taskId) && OPENED_STATUS.includes(r.status)
  )
  const completedRows = collects.filter(
    (r) => activeIds.has(r.taskId) && DONE_HW_STATUS.includes(r.status)
  )
  const correctRows = collects.filter((r) => activeIds.has(r.taskId) && r.status === 'done')
  const sentTotal = sentRows.length
  const rate = (n: number, d: number) => (d ? `${Math.round((n / d) * 1000) / 10}%` : '0%')
  const kindRate = (kind: HomeworkKind) => {
    const rows = completedRows.filter((r) => r.kind === kind)
    return rate(rows.filter((r) => r.status === 'done').length, rows.length)
  }

  return {
    summary: {
      taskCount: active.length,
      assignedTotal: active.reduce((s, t) => s + t.assignedCount, 0),
      sentTotal,
      openedTotal: openedRows.length,
      submittedTotal: completedRows.length,
      doneTotal: correctRows.length,
      openRate: rate(openedRows.length, sentTotal),
      submitRate: rate(completedRows.length, sentTotal),
      doneRate: rate(correctRows.length, completedRows.length),
      overdueRate: '0.0%',
      strategyDoneRate: kindRate('strategy'),
      surveyDoneRate: kindRate('survey'),
      wecomDoneRate: kindRate('wecom'),
      uploadDoneRate: '0.0%'
    },
    byTask: active.map((t) => ({
      taskId: t.id,
      title: t.title,
      kind: t.kind,
      surveyChannel: t.surveyChannel,
      assigned: t.assignedCount,
      sent: t.sentCount,
      opened: t.openedCount,
      submitted: t.submittedCount,
      done: t.doneCount,
      openRate: rate(t.openedCount, t.sentCount),
      submitRate: rate(t.submittedCount, t.sentCount),
      doneRate: rate(t.doneCount, t.submittedCount)
    })),
    byKind: (['strategy', 'survey', 'wecom'] as const).map((kind) => {
      const rows = sentRows.filter((r) => r.kind === kind)
      const opened = rows.filter((r) => OPENED_STATUS.includes(r.status)).length
      const completed = rows.filter((r) => DONE_HW_STATUS.includes(r.status)).length
      const correct = rows.filter((r) => r.status === 'done').length
      return {
        kind,
        label: kind === 'strategy' ? '软件执行型' : kind === 'survey' ? '问卷型' : '企微消息互动型',
        sent: rows.length,
        opened,
        submitted: completed,
        done: correct,
        openRate: rate(opened, rows.length),
        submitRate: rate(completed, rows.length),
        doneRate: rate(correct, completed)
      }
    }),
    byOwner: Array.from(
      sentRows.reduce((map, row) => {
        const cur = map.get(row.ownerName) || { assigned: 0, completed: 0, done: 0 }
        cur.assigned += 1
        if (['submitted', 'done', 'rejected'].includes(row.status)) cur.completed += 1
        if (row.status === 'done') cur.done += 1
        map.set(row.ownerName, cur)
        return map
      }, new Map<string, { assigned: number; completed: number; done: number }>())
    ).map(([ownerName, cur]) => ({
      ownerName,
      assigned: cur.assigned,
      done: cur.done,
      doneRate: rate(cur.done, cur.completed)
    }))
  }
}
