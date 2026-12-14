/**
 * 教学运营 / 小程序作业 Mock（v1.1）
 * 对外统一从本文件 re-export，导入路径 `@/mock/mini-program-ops` 不变
 */

export {
  getQuestionListMock,
  getEnabledQuestionsMock,
  saveQuestionMock,
  deleteQuestionMock
} from './question-mock'

export {
  getPaperListMock,
  getEnabledPapersMock,
  getPaperDetailMock,
  savePaperMock,
  deletePaperMock
} from './paper-mock'

export {
  getHomeworkTaskListMock,
  getDraftTasksMock,
  getPublishedTasksMock,
  getArchivedTasksMock,
  saveHomeworkTaskMock,
  publishHomeworkTaskMock,
  archiveHomeworkTaskMock,
  batchArchiveHomeworkTasksMock,
  unpublishHomeworkTaskMock,
  getTaskLinkMock,
  getHomeworkTaskMock,
  getHomeworkAnalyticsMock,
  simulateScheduleSendMock,
  simulateTriggerReplyMock,
  proxyRegisterCollectMock,
  applyAutoArchiveMock,
  applyAutoDeadlineMock,
  recountTask
} from './homework-mock'

export { getSurveyOptionStatsMock } from './survey-stats-mock'
export { getHomeworkDistributionMock } from './homework-distribution-mock'

export {
  getCollectListMock,
  exportCollectListMock,
  reviewCollectMock,
  batchReviewCollectMock,
  sendCollectMock,
  batchSendCollectMock
} from './collect-mock'

export {
  getStudentHomeworkMock,
  openStudentHomeworkMock,
  completeBehaviorMock,
  completeWecomReplyMock,
  submitFormHomeworkMock,
  submitUploadHomeworkMock,
  fetchMpCourseHomeworkMock,
  fetchTermLessonOptionsMock
} from './homework-student-mock'

export {
  getHomeworkRuleListMock,
  getHomeworkRuleMock,
  saveHomeworkRuleMock,
  toggleHomeworkRuleMock,
  batchToggleHomeworkRuleMock,
  deleteHomeworkRuleMock,
  batchDeleteHomeworkRuleMock,
  copyHomeworkRuleMock,
  getHomeworkRuleOptionsMock
} from './rule-mock'
