/**
 * 教学运营 / 小程序作业 API（v1.1）
 */

import * as mock from '@/mock/mini-program-ops'
import type {
  CollectQuery,
  HomeworkRuleForm,
  HomeworkRuleQuery,
  HomeworkTaskForm,
  HomeworkTaskQuery,
  QuestionForm,
  QuestionQuery,
  RuleStatus,
  TeachingPaperForm,
  TeachingPaperQuery
} from '@/types/mini-program-ops'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

function mockResponse<T>(data: T) {
  return new Promise<{ code: number; data: T; message: string }>((resolve) => {
    setTimeout(() => resolve({ code: 200, data, message: 'success' }), 280)
  })
}

function mockReject(err: unknown) {
  const message = err instanceof Error ? err.message : '操作失败'
  return Promise.reject(new Error(message))
}

/** 题库列表 */
export function fetchQuestionList(params: QuestionQuery) {
  if (USE_MOCK) return mockResponse(mock.getQuestionListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 启用题目（组卷） */
export function fetchEnabledQuestions() {
  if (USE_MOCK) return mockResponse(mock.getEnabledQuestionsMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 保存题目 */
export function saveQuestion(form: QuestionForm) {
  if (!USE_MOCK) return Promise.reject(new Error('请开启 Mock 模式'))
  try {
    return mockResponse(mock.saveQuestionMock(form))
  } catch (e) {
    return mockReject(e)
  }
}

/** 删除题目 */
export function deleteQuestion(id: number) {
  if (!USE_MOCK) return Promise.reject(new Error('请开启 Mock 模式'))
  try {
    return mockResponse(mock.deleteQuestionMock(id))
  } catch (e) {
    return mockReject(e)
  }
}

/** 组卷列表 */
export function fetchPaperList(params: TeachingPaperQuery) {
  if (USE_MOCK) return mockResponse(mock.getPaperListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 启用组卷（策略选题） */
export function fetchEnabledPapers() {
  if (USE_MOCK) return mockResponse(mock.getEnabledPapersMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 组卷详情（预览） */
export function fetchPaperDetail(id: number) {
  if (!USE_MOCK) return Promise.reject(new Error('请开启 Mock 模式'))
  try {
    return mockResponse(mock.getPaperDetailMock(id))
  } catch (e) {
    return mockReject(e)
  }
}

/** 保存组卷 */
export function savePaper(form: TeachingPaperForm) {
  if (!USE_MOCK) return Promise.reject(new Error('请开启 Mock 模式'))
  try {
    return mockResponse(mock.savePaperMock(form))
  } catch (e) {
    return mockReject(e)
  }
}

/** 删除组卷 */
export function deletePaper(id: number) {
  if (!USE_MOCK) return Promise.reject(new Error('请开启 Mock 模式'))
  try {
    return mockResponse(mock.deletePaperMock(id))
  } catch (e) {
    return mockReject(e)
  }
}

/** 作业任务列表 */
export function fetchHomeworkTaskList(params: HomeworkTaskQuery) {
  if (USE_MOCK) return mockResponse(mock.getHomeworkTaskListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 草稿列表 */
export function fetchDraftHomeworkTasks() {
  if (USE_MOCK) return mockResponse(mock.getDraftTasksMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 进行中作业列表（已生效未归档） */
export function fetchPublishedHomeworkTasks() {
  if (USE_MOCK) return mockResponse(mock.getPublishedTasksMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 已归档作业列表 */
export function fetchArchivedHomeworkTasks() {
  if (USE_MOCK) return mockResponse(mock.getArchivedTasksMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 作业任务详情 */
export function fetchHomeworkTask(id: number) {
  if (USE_MOCK) return mockResponse(mock.getHomeworkTaskMock(id))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 新建或保存作业 */
export function saveHomeworkTask(form: HomeworkTaskForm) {
  if (!USE_MOCK) return Promise.reject(new Error('请开启 Mock 模式'))
  try {
    return mockResponse(mock.saveHomeworkTaskMock(form))
  } catch (e) {
    return mockReject(e)
  }
}

/** 生效作业 */
export function publishHomeworkTask(id: number) {
  if (!USE_MOCK) return Promise.reject(new Error('请开启 Mock 模式'))
  try {
    return mockResponse(mock.publishHomeworkTaskMock(id))
  } catch (e) {
    return mockReject(e)
  }
}

/** 模拟自动发布到点发送 */
export function simulateScheduleSend(id: number) {
  if (!USE_MOCK) return Promise.reject(new Error('请开启 Mock 模式'))
  try {
    return mockResponse(mock.simulateScheduleSendMock(id))
  } catch (e) {
    return mockReject(e)
  }
}

/** 模拟学员回复触发固定消息以触发下发 */
export function simulateTriggerReply(id: number, studentId: string) {
  if (!USE_MOCK) return Promise.reject(new Error('请开启 Mock 模式'))
  try {
    return mockResponse(mock.simulateTriggerReplyMock(id, studentId))
  } catch (e) {
    return mockReject(e)
  }
}

/** 撤回发布 */
export function unpublishHomeworkTask(id: number) {
  if (!USE_MOCK) return Promise.reject(new Error('请开启 Mock 模式'))
  try {
    return mockResponse(mock.unpublishHomeworkTaskMock(id))
  } catch (e) {
    return mockReject(e)
  }
}

/** 手动归档（不可逆） */
export function archiveHomeworkTask(id: number) {
  if (!USE_MOCK) return Promise.reject(new Error('请开启 Mock 模式'))
  try {
    return mockResponse(mock.archiveHomeworkTaskMock(id))
  } catch (e) {
    return mockReject(e)
  }
}

/** 批量归档作业 */
export function batchArchiveHomeworkTasks(ids: number[]) {
  if (!USE_MOCK) return Promise.reject(new Error('请开启 Mock 模式'))
  try {
    return mockResponse(mock.batchArchiveHomeworkTasksMock(ids))
  } catch (e) {
    return mockReject(e)
  }
}

/** 作业专属链接 */
export function fetchHomeworkTaskLink(id: number) {
  if (USE_MOCK) return mockResponse(mock.getTaskLinkMock(id))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 回收明细 */
export function fetchHomeworkCollectList(params: CollectQuery) {
  if (USE_MOCK) return mockResponse(mock.getCollectListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 回收明细导出（当前筛选全量） */
export function exportHomeworkCollectList(params: CollectQuery) {
  if (!USE_MOCK) return Promise.reject(new Error('请开启 Mock 模式'))
  try {
    return mockResponse(mock.exportCollectListMock(params))
  } catch (e) {
    return mockReject(e)
  }
}

/** 批阅（判定正确/不正确，可附发给客户的消息与文档） */
export function reviewHomeworkCollect(
  id: number,
  pass: boolean,
  reason?: string,
  replyFiles?: { name: string; url: string }[],
  reached?: boolean,
  extras?: {
    rewardFiles?: { name: string; url: string }[]
    republish?: boolean
  }
) {
  if (!USE_MOCK) return Promise.reject(new Error('请开启 Mock 模式'))
  try {
    return mockResponse(mock.reviewCollectMock(id, pass, reason, replyFiles, reached, extras))
  } catch (e) {
    return mockReject(e)
  }
}

/** 批量批阅 */
export function batchReviewHomeworkCollect(
  ids: number[],
  pass: boolean,
  reason?: string,
  replyFiles?: { name: string; url: string }[],
  reached?: boolean,
  extras?: {
    rewardFiles?: { name: string; url: string }[]
    republish?: boolean
  }
) {
  if (!USE_MOCK) return Promise.reject(new Error('请开启 Mock 模式'))
  try {
    return mockResponse(mock.batchReviewCollectMock(ids, pass, reason, replyFiles, reached, extras))
  } catch (e) {
    return mockReject(e)
  }
}

/** 手动发送作业（待发送 → 已发送） */
export function sendHomeworkCollect(id: number) {
  if (!USE_MOCK) return Promise.reject(new Error('请开启 Mock 模式'))
  try {
    return mockResponse(mock.sendCollectMock(id))
  } catch (e) {
    return mockReject(e)
  }
}

/** 批量手动发送作业 */
export function batchSendHomeworkCollect(ids: number[]) {
  if (!USE_MOCK) return Promise.reject(new Error('请开启 Mock 模式'))
  try {
    return mockResponse(mock.batchSendCollectMock(ids))
  } catch (e) {
    return mockReject(e)
  }
}

/** 代登记微信提交 */
export function proxyRegisterHomeworkCollect(payload: {
  taskId: number
  studentName: string
  ownerName: string
  remark?: string
  totalReturn?: string
  screenshotUrl?: string
}) {
  if (!USE_MOCK) return Promise.reject(new Error('请开启 Mock 模式'))
  try {
    return mockResponse(mock.proxyRegisterCollectMock(payload))
  } catch (e) {
    return mockReject(e)
  }
}

/** 分析 */
export function fetchHomeworkAnalytics() {
  if (USE_MOCK) return mockResponse(mock.getHomeworkAnalyticsMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 外渠问卷 · 选项分布 */
export function fetchSurveyOptionStats(taskId: number) {
  if (USE_MOCK) {
    try {
      return mockResponse(mock.getSurveyOptionStatsMock(taskId))
    } catch (e) {
      return mockReject(e)
    }
  }
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 学员作业详情 */
export function fetchStudentHomework(taskId: number, studentId: string, from: string) {
  if (USE_MOCK) return mockResponse(mock.getStudentHomeworkMock(taskId, studentId, from))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 打开作业 */
export function openStudentHomework(taskId: number, studentId: string, from: string) {
  if (USE_MOCK) return mockResponse(mock.openStudentHomeworkMock(taskId, studentId, from))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 策略执行完成 */
export function completeBehaviorHomework(taskId: number, studentId: string, from: string) {
  if (!USE_MOCK) return Promise.reject(new Error('请开启 Mock 模式'))
  try {
    return mockResponse(mock.completeBehaviorMock(taskId, studentId, from))
  } catch (e) {
    return mockReject(e)
  }
}

/** 企微消息互动回复 */
export function replyWecomHomework(taskId: number, studentId: string, reply: string, from: string) {
  if (!USE_MOCK) return Promise.reject(new Error('请开启 Mock 模式'))
  try {
    return mockResponse(mock.completeWecomReplyMock(taskId, studentId, reply, from))
  } catch (e) {
    return mockReject(e)
  }
}

/** 问卷提交 */
export function submitFormHomework(
  taskId: number,
  studentId: string,
  answers: Record<string, string>,
  from: string
) {
  if (!USE_MOCK) return Promise.reject(new Error('请开启 Mock 模式'))
  try {
    return mockResponse(mock.submitFormHomeworkMock(taskId, studentId, answers, from))
  } catch (e) {
    return mockReject(e)
  }
}

/** 图片上传提交 */
export function submitUploadHomework(
  taskId: number,
  studentId: string,
  imageCount: number,
  from: string
) {
  if (!USE_MOCK) return Promise.reject(new Error('请开启 Mock 模式'))
  try {
    return mockResponse(mock.submitUploadHomeworkMock(taskId, studentId, imageCount, from))
  } catch (e) {
    return mockReject(e)
  }
}

/** 课次作业入口 */
export function fetchMpCourseHomework() {
  if (USE_MOCK) return mockResponse(mock.fetchMpCourseHomeworkMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 期次/课次/策略选项 */
export function fetchTermLessonOptions() {
  if (USE_MOCK) return mockResponse(mock.fetchTermLessonOptionsMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 作业规则策略列表 */
export function fetchHomeworkRuleList(params: HomeworkRuleQuery) {
  if (USE_MOCK) return mockResponse(mock.getHomeworkRuleListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 作业规则策略详情 */
export function fetchHomeworkRule(id: number) {
  if (!USE_MOCK) return Promise.reject(new Error('请开启 Mock 模式'))
  try {
    return mockResponse(mock.getHomeworkRuleMock(id))
  } catch (e) {
    return mockReject(e)
  }
}

/** 新建或保存作业规则策略 */
export function saveHomeworkRule(form: HomeworkRuleForm) {
  if (!USE_MOCK) return Promise.reject(new Error('请开启 Mock 模式'))
  try {
    return mockResponse(mock.saveHomeworkRuleMock(form))
  } catch (e) {
    return mockReject(e)
  }
}

/** 启用 / 停用作业规则策略 */
export function toggleHomeworkRule(id: number, status: RuleStatus) {
  if (!USE_MOCK) return Promise.reject(new Error('请开启 Mock 模式'))
  try {
    return mockResponse(mock.toggleHomeworkRuleMock(id, status))
  } catch (e) {
    return mockReject(e)
  }
}

/** 批量启用 / 停用作业规则策略 */
export function batchToggleHomeworkRule(ids: number[], status: RuleStatus) {
  if (!USE_MOCK) return Promise.reject(new Error('请开启 Mock 模式'))
  try {
    return mockResponse(mock.batchToggleHomeworkRuleMock(ids, status))
  } catch (e) {
    return mockReject(e)
  }
}

/** 删除作业规则策略 */
export function deleteHomeworkRule(id: number) {
  if (!USE_MOCK) return Promise.reject(new Error('请开启 Mock 模式'))
  try {
    return mockResponse(mock.deleteHomeworkRuleMock(id))
  } catch (e) {
    return mockReject(e)
  }
}

/** 批量删除作业规则策略 */
export function batchDeleteHomeworkRule(ids: number[]) {
  if (!USE_MOCK) return Promise.reject(new Error('请开启 Mock 模式'))
  try {
    return mockResponse(mock.batchDeleteHomeworkRuleMock(ids))
  } catch (e) {
    return mockReject(e)
  }
}

/** 复制作业规则策略：生成一条已停用的新规则 */
export function copyHomeworkRule(id: number) {
  if (!USE_MOCK) return Promise.reject(new Error('请开启 Mock 模式'))
  try {
    return mockResponse(mock.copyHomeworkRuleMock(id))
  } catch (e) {
    return mockReject(e)
  }
}

/** 规则表单选项（课程类型、适用期型、课节、作业类型、期次） */
export function fetchHomeworkRuleOptions() {
  if (USE_MOCK) return mockResponse(mock.getHomeworkRuleOptionsMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}
