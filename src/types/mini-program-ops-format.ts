/**
 * 作业相关展示文案与格式化工具（从类型文件拆出，控制单文件行数）
 */
import type {
  AssignScope,
  CollectActionTimelineItem,
  CollectRow,
  CollectStatus,
  DeadlineMode,
  EntrySource,
  HomeworkKind,
  HomeworkRule,
  KeywordValidUnit,
  LessonTiming,
  PublishContentItem,
  PublishContentType,
  PublishMode,
  QuestionFillBlank,
  QuestionItem,
  QuestionType,
  TeachingPaper,
  RuleLesson,
  RuleStatus,
  RuleTermScope,
  ScopeMode,
  SoftwarePlatform,
  SubmitChannel,
  TaskStatus,
  TimingAnchor,
  TimingMode,
  TimingUnit,
  TriggerReplyLimit,
  WecomReviewMode,
  RewardDispatchMode,
  HomeworkTask
} from './mini-program-ops'

export const HOMEWORK_KIND_LABEL: Record<HomeworkKind, string> = {
  strategy: '软件执行型',
  survey: '问卷型',
  wecom: '企微消息互动型',
  upload: '图片上传'
}

export const SURVEY_CHANNEL_LABEL: Record<import('./mini-program-ops').SurveyChannel, string> = {
  crm: '系统内（CRM）',
  volcano: '火山问卷',
  admin: '管理后台问卷'
}

/** 外渠问卷：无标答，仅回收与分析 */
export function isExternalSurveyTask(kind?: HomeworkKind, channel?: import('./mini-program-ops').SurveyChannel) {
  return kind === 'survey' && channel !== undefined && channel !== 'crm'
}

export function formatSurveyKindLabel(kind: HomeworkKind, channel?: import('./mini-program-ops').SurveyChannel) {
  if (kind !== 'survey') return HOMEWORK_KIND_LABEL[kind]
  if (channel === 'crm') return '问卷型（系统内）'
  if (channel) return `问卷型（${SURVEY_CHANNEL_LABEL[channel]}）`
  return HOMEWORK_KIND_LABEL.survey
}

export const PUBLISH_MODE_LABEL: Record<PublishMode, string> = {
  manual: '手动发布',
  schedule: '自动发布',
  trigger: '触发自动发布'
}

export const SOFTWARE_PLATFORM_LABEL: Record<SoftwarePlatform, string> = {
  timing: '择时策略',
  quant: '量化平台-定制'
}

export const SUBMIT_CHANNEL_LABEL: Record<SubmitChannel, string> = {
  track: '埋点回传',
  proxy: '代登记'
}

export const DISTRIBUTION_TYPE_LABEL: Record<
  'single' | 'multiple' | 'fill' | 'short' | 'metric',
  string
> = {
  single: '单选',
  multiple: '多选',
  fill: '填空',
  short: '简答',
  metric: '指标分布'
}

export const QUESTION_TYPE_LABEL: Record<QuestionType, string> = {
  single: '单选',
  multiple: '多选',
  fill: '填空',
  short: '简答'
}

export const ASSIGN_SCOPE_LABEL: Record<AssignScope, string> = {
  term_lesson: '整期次课次',
  students: '指定学员',
  my_customers: '我的客户'
}

export const SCOPE_MODE_LABEL: Record<ScopeMode, string> = {
  term_type: '按期型',
  terms: '按期次'
}

/** 列表展示用期次/期型摘要 */
export function formatTaskTermLabel(task: {
  scopeMode?: ScopeMode
  termType?: string
  excludeTermNames?: string[]
  termNames?: string[]
  termName: string
}) {
  if (task.scopeMode === 'term_type') {
    const name = task.termType || task.termName
    const n = task.excludeTermNames?.length || 0
    return n ? `${name}（排除 ${n}）` : name
  }
  if (task.scopeMode === 'terms' && task.termNames?.length) {
    return task.termNames.join('、')
  }
  return task.termName
}

export const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
  draft: '待发布',
  published: '进行中',
  closed: '已截止',
  archived: '已归档'
}

export const COLLECT_STATUS_LABEL: Record<CollectStatus, string> = {
  pending: '待发送',
  sent: '已发送',
  opened: '已打开',
  submitted: '待确认',
  done: '正确',
  rejected: '不正确',
  overdue: '已逾期'
}

export const ENTRY_SOURCE_LABEL: Record<EntrySource, string> = {
  link: '专属链接',
  course: '课次入口',
  wecom: '企微消息',
  '-': '-'
}

export const TIMING_ANCHOR_LABEL: Record<TimingAnchor, string> = {
  before_lesson: '课前',
  after_lesson: '课后',
  lesson_start: '课程开始'
}

export const TIMING_UNIT_LABEL: Record<TimingUnit, string> = {
  minute: '分钟',
  hour: '小时',
  day: '天'
}

export const DEADLINE_MODE_LABEL: Record<DeadlineMode, string> = {
  after_publish: '发送后',
  after_lesson: '课后'
}

export const RULE_STATUS_LABEL: Record<RuleStatus, string> = {
  enabled: '已启用',
  disabled: '已停用'
}

export const RULE_TERM_SCOPE_LABEL: Record<RuleTermScope, string> = {
  all: '全部期次',
  specified: '指定期次'
}

/** 发布时机模式 */
export const TIMING_MODE_LABEL: Record<TimingMode, string> = {
  schedule: '到达时间自动发送',
  keyword: '触发暗号后发送'
}

/** 暗号有效期偏移单位 */
export const KEYWORD_VALID_UNIT_LABEL: Record<KeywordValidUnit, string> = {
  hour: '小时',
  day: '天'
}

/** 暗号触发后回复次数 */
export const TRIGGER_REPLY_LIMIT_LABEL: Record<TriggerReplyLimit, string> = {
  once: '仅一次',
  unlimited: '无限制'
}

/** 发布内容形态 */
export const PUBLISH_CONTENT_TYPE_LABEL: Record<PublishContentType, string> = {
  text: '文本',
  miniprogram: '小程序',
  image: '图片',
  video: '视频',
  survey_link_pc: '问卷链接（PC）',
  survey_link_app: '问卷链接（APP）'
}

/** 组卷作答链接（Mock 固定域名） */
/** 填空题干占位符，与空位 key 对应，如 {{1}} {{2}} */
export const FILL_BLANK_PLACEHOLDER_HINT = '题干中用 {{1}}、{{2}} 标记各空位置'

export function blankScoreOf(blank: QuestionFillBlank): number {
  const n = Number(blank.score)
  return Number.isFinite(n) && n > 0 ? n : 1
}

/** 填空题按空计分的默认总分 */
export function computeFillQuestionScore(blanks?: QuestionFillBlank[]): number {
  if (!blanks?.length) return 1
  return blanks.reduce((sum, b) => sum + blankScoreOf(b), 0)
}

/** 题库题目默认分值（填空=各空之和） */
export function computeQuestionDefaultScore(
  q: Pick<QuestionItem, 'type' | 'score' | 'fillBlanks'>
): number {
  if (q.type === 'fill') return computeFillQuestionScore(q.fillBlanks)
  const n = Number(q.score)
  return Number.isFinite(n) && n > 0 ? n : 5
}

/** 卷内单题分值（含填空各空 override） */
export function resolvePaperQuestionScore(
  paper: Pick<TeachingPaper, 'questionScores' | 'questionBlankScores'>,
  q: QuestionItem
): number {
  if (q.type === 'fill') {
    const overrides = paper.questionBlankScores?.[q.id]
    const blanks = q.fillBlanks?.length ? q.fillBlanks : [{ key: '1', label: '', answer: q.answer || '' }]
    if (overrides && Object.keys(overrides).length) {
      return blanks.reduce((sum, b) => sum + (Number(overrides[b.key]) || blankScoreOf(b)), 0)
    }
    const cached = paper.questionScores?.[q.id]
    if (Number.isFinite(Number(cached)) && Number(cached) > 0) return Number(cached)
    return computeFillQuestionScore(blanks)
  }
  const cached = paper.questionScores?.[q.id]
  if (Number.isFinite(Number(cached)) && Number(cached) > 0) return Number(cached)
  return computeQuestionDefaultScore(q)
}

/** 卷面总分 */
export function computePaperTotalScore(
  paper: Pick<TeachingPaper, 'questionIds' | 'questionScores' | 'questionBlankScores'>,
  questionBank: QuestionItem[]
): number {
  return (paper.questionIds || []).reduce((sum, id) => {
    const q = questionBank.find((item) => item.id === id)
    if (!q) return sum
    return sum + resolvePaperQuestionScore(paper, q)
  }, 0)
}

export function buildPaperSurveyLinks(paperId: number) {
  return {
    pcUrl: `https://survey.yuanda-crm.local/pc/paper/${paperId}`,
    appUrl: `https://survey.yuanda-crm.local/app/paper/${paperId}`,
    appScheme: `yuanda://survey/paper/${paperId}`
  }
}

/** 文本发布内容内嵌问卷链接占位符（下发时替换为真实 URL） */
export const SURVEY_TEXT_TOKEN_PC = '{{问卷PC链接}}'
export const SURVEY_TEXT_TOKEN_APP = '{{问卷APP链接}}'

export function insertSurveyTextToken(text: string, variant: 'pc' | 'app') {
  const token = variant === 'pc' ? SURVEY_TEXT_TOKEN_PC : SURVEY_TEXT_TOKEN_APP
  const base = text?.trimEnd() || ''
  return base ? `${base}\n${token}` : token
}

export function resolveSurveyTextTokens(
  text: string,
  links: { pcUrl: string; appUrl: string; name?: string }
) {
  return (text || '')
    .replaceAll(SURVEY_TEXT_TOKEN_PC, links.pcUrl)
    .replaceAll(SURVEY_TEXT_TOKEN_APP, links.appUrl)
}

/** 暗号触发配置上限 */
export const KEYWORD_MAX_COUNT = 20
export const KEYWORD_MAX_LENGTH = 20
export const PUBLISH_CONTENT_MAX_COUNT = 8
/** 企微互动型：作业回收关键词上限（与发送暗号一致） */
export const COLLECT_KEYWORD_MAX_COUNT = 20
export const COLLECT_KEYWORD_MAX_LENGTH = 20

/** 客户操作环节（详情页「客户操作状态」列） */
export type CollectActionStatus = 'unsent' | 'sent' | 'opened' | 'completed' | 'reviewed'

export const COLLECT_ACTION_LABEL: Record<CollectActionStatus, string> = {
  unsent: '待发送',
  sent: '已发送',
  opened: '已打开',
  completed: '已提交',
  reviewed: '已提交'
}

/** 批改结果筛选项 */
export type CollectReviewFilter = '' | 'pending_review' | 'done' | 'rejected' | 'overdue' | 'none'

export const COLLECT_REVIEW_FILTER_LABEL: Record<Exclude<CollectReviewFilter, ''>, string> = {
  pending_review: '待批改',
  done: '正确',
  rejected: '不正确',
  overdue: '已逾期',
  none: '未批改'
}

/** 奖励状态筛选项 */
export type CollectRewardStatusFilter = '' | 'sent' | 'not_sent'

export const COLLECT_REWARD_STATUS_FILTER_LABEL: Record<
  Exclude<CollectRewardStatusFilter, ''>,
  string
> = {
  sent: '已发放',
  not_sent: '未发放'
}

/** 批改结果展示（兼容旧引用） */
export function collectReviewStatus(row: Pick<CollectRow, 'status'>): string {
  switch (row.status) {
    case 'done':
      return '正确'
    case 'rejected':
      return '不正确'
    case 'submitted':
      return '待批改'
    case 'overdue':
      return '已逾期'
    default:
      return '—'
  }
}

/** 来源平台文案 */
export const COLLECT_SOURCE_PLATFORM_LABEL: Record<
  import('./mini-program-ops').CollectSourcePlatform,
  string
> = {
  app: 'APP',
  pc: 'PC',
  miniprogram: '小程序'
}

/** 来源平台展示 */
export function formatCollectSourcePlatform(
  row: Pick<CollectRow, 'sourcePlatform'>
): string {
  if (!row.sourcePlatform) return '—'
  return COLLECT_SOURCE_PLATFORM_LABEL[row.sourcePlatform]
}

/** 解析策略累计收益百分比数值 */
export function parseStrategyReturnPercent(value?: string): number | undefined {
  if (!value) return undefined
  const num = Number(String(value).replace(/%/g, '').trim())
  return Number.isFinite(num) ? num : undefined
}

/** 策略累计收益是否达到规则配置的达标阈值（%） */
export function isCollectReturnReached(
  totalReturn: string | undefined,
  rewardThreshold: number | undefined
): boolean | undefined {
  if (rewardThreshold === undefined || rewardThreshold === null) return undefined
  const val = parseStrategyReturnPercent(totalReturn)
  if (val === undefined) return false
  return val >= rewardThreshold
}

/** 客户是否已提交作业（提交后才展示达标状态） */
export function hasCollectSubmission(
  row: Pick<CollectRow, 'status' | 'submitTime'>
): boolean {
  if (row.submitTime) return true
  return row.status === 'submitted' || row.status === 'done' || row.status === 'rejected'
}

/** 软件执行型：奖励达标（累计收益与发奖阈值比对） */
export function formatCollectReachStatus(
  row: Pick<CollectRow, 'status' | 'reached' | 'reviewPass' | 'totalReturn' | 'submitTime'>,
  rewardThreshold?: number
): string {
  if (!hasCollectSubmission(row)) return '—'
  if (row.status === 'done' && row.reviewPass === true) {
    if (row.reached === true) return '已达标'
    if (row.reached === false) return '未达标'
  }
  if (!row.totalReturn) return '—'
  const reached = isCollectReturnReached(row.totalReturn, rewardThreshold)
  if (reached === undefined) return '—'
  return reached ? '已达标' : '未达标'
}

/** 企微互动型：奖励达标（已批改以批改结果为准，待批改按答题匹配） */
export function formatCollectWecomRewardReachStatus(
  row: Pick<
    CollectRow,
    'status' | 'submitTime' | 'customerAnswer' | 'snapshotCorrectAnswers' | 'reviewPass' | 'reviewTime'
  >,
  correctAnswers?: string[]
): string {
  if (!hasCollectSubmission(row)) return '—'
  if (row.reviewTime) return row.reviewPass === true ? '已达标' : '未达标'
  if (!row.customerAnswer?.trim()) return '—'
  const answers = resolveCorrectAnswers({
    snapshotCorrectAnswers: row.snapshotCorrectAnswers,
    correctAnswers
  })
  const matched = isCollectAnswerMatched(row.customerAnswer, answers)
  if (matched === undefined) return '—'
  return matched ? '已达标' : '未达标'
}

/** 奖励达标展示（按作业类型） */
export function formatCollectRewardReachStatus(
  row: Pick<
    CollectRow,
    | 'kind'
    | 'status'
    | 'reached'
    | 'reviewPass'
    | 'reviewTime'
    | 'totalReturn'
    | 'submitTime'
    | 'customerAnswer'
    | 'snapshotCorrectAnswers'
  >,
  rewardThreshold?: number,
  correctAnswers?: string[]
): string {
  if (row.kind === 'wecom') {
    return formatCollectWecomRewardReachStatus(row, correctAnswers)
  }
  return formatCollectReachStatus(row, rewardThreshold)
}

/** 解析预设正确答案（兼容旧单选字段） */
export function resolveCorrectAnswers(source: {
  correctAnswers?: string[]
  correctAnswer?: string
  snapshotCorrectAnswers?: string[]
}): string[] {
  if (source.snapshotCorrectAnswers?.length) {
    return source.snapshotCorrectAnswers.map((item) => String(item).trim()).filter(Boolean)
  }
  if (source.correctAnswers?.length) {
    return source.correctAnswers.map((item) => String(item).trim()).filter(Boolean)
  }
  if (source.correctAnswer?.trim()) return [source.correctAnswer.trim()]
  return []
}

/** 企微发布内容展示：合并文本条目 */
export function formatWecomPublishContent(
  contents?: { type: string; text?: string }[],
  fallbackText?: string
): string {
  const texts = (contents || [])
    .filter((item) => item.type === 'text' && item.text?.trim())
    .map((item) => item.text!.trim())
  if (texts.length) return texts.join('\n')
  return fallbackText?.trim() || '—'
}

/** 企微作业题目：优先取发布内容文本 */
export function formatWecomQuestion(source: {
  publishContents?: { type: string; text?: string }[]
  snapshotPublishContents?: { type: string; text?: string }[]
  wecomText?: string
}): string {
  return formatWecomPublishContent(
    source.snapshotPublishContents || source.publishContents,
    source.wecomText
  )
}

/** 客户回答是否命中任一预设正确答案 */
export function isCollectAnswerMatched(
  customerAnswer: string | undefined,
  correctAnswers?: string[]
): boolean | undefined {
  const answers = (correctAnswers || []).map((item) => item.trim()).filter(Boolean)
  if (!answers.length) return undefined
  if (!customerAnswer?.trim()) return false
  const normalized = customerAnswer.trim().toUpperCase()
  return answers.some((item) => item.toUpperCase() === normalized)
}

/** 答题匹配展示（企微互动型） */
export function formatCollectAnswerMatch(
  row: Pick<CollectRow, 'status' | 'submitTime' | 'customerAnswer' | 'snapshotCorrectAnswers'>,
  correctAnswers?: string[]
): string {
  if (!hasCollectSubmission(row)) return '—'
  if (!row.customerAnswer?.trim()) return '—'
  const answers = resolveCorrectAnswers({
    snapshotCorrectAnswers: row.snapshotCorrectAnswers,
    correctAnswers
  })
  const matched = isCollectAnswerMatched(row.customerAnswer, answers)
  if (matched === undefined) return '—'
  return matched ? '一致' : '不一致'
}

/** 预设正确答案展示 */
export function formatCorrectAnswersDisplay(correctAnswers?: string[]): string {
  const answers = (correctAnswers || []).map((item) => item.trim()).filter(Boolean)
  if (!answers.length) return '—'
  return answers.join('、')
}

/** 取客户记录对应的预设正确答案（优先下发快照） */
export function getCollectCorrectAnswers(
  row: Pick<CollectRow, 'snapshotCorrectAnswers'>,
  task?: { correctAnswers?: string[]; correctAnswer?: string }
): string[] {
  return resolveCorrectAnswers({
    snapshotCorrectAnswers: row.snapshotCorrectAnswers,
    correctAnswers: task?.correctAnswers,
    correctAnswer: task?.correctAnswer
  })
}

/** 下发快照：回测策略展示 */
export function formatCollectSnapshotStrategies(
  row: Pick<CollectRow, 'snapshotStrategyNames' | 'strategyName'>,
  taskStrategyNames?: string[]
): string {
  if (row.snapshotStrategyNames?.length) return row.snapshotStrategyNames.join('、')
  if (taskStrategyNames?.length) return taskStrategyNames.join('、')
  return row.strategyName?.trim() || '—'
}

/** 奖励内容展示（文件名，逗号分隔） */
export function formatCollectRewardContent(
  row: Pick<CollectRow, 'rewardFiles' | 'replyFiles' | 'rewardSent'>
): string {
  const files = row.rewardFiles?.length
    ? row.rewardFiles
    : row.rewardSent && row.replyFiles?.length
      ? row.replyFiles
      : []
  if (!files.length) return '—'
  return files.map((f) => f.name).join('、')
}

/** 是否具备发奖资格（奖励达标且批改未否定） */
export function isCollectRewardEligible(
  row: Pick<
    CollectRow,
    | 'reviewPass'
    | 'reached'
    | 'kind'
    | 'status'
    | 'submitTime'
    | 'reviewTime'
    | 'customerAnswer'
    | 'snapshotCorrectAnswers'
    | 'totalReturn'
  >,
  rewardEnabled?: boolean,
  rewardThreshold?: number,
  correctAnswers?: string[]
): boolean {
  if (!rewardEnabled) return false
  return formatCollectRewardReachStatus(row, rewardThreshold, correctAnswers) === '已达标'
}

/** 奖励状态展示：已发放 / 未发放 */
export function formatCollectRewardStatus(
  row: Pick<
    CollectRow,
    | 'rewardSent'
    | 'reviewPass'
    | 'reached'
    | 'kind'
    | 'status'
    | 'submitTime'
    | 'reviewTime'
    | 'customerAnswer'
    | 'snapshotCorrectAnswers'
    | 'totalReturn'
  >,
  rewardEnabled?: boolean,
  rewardThreshold?: number,
  correctAnswers?: string[]
): string {
  if (row.rewardSent === true) return '已发放'
  if (!isCollectRewardEligible(row, rewardEnabled, rewardThreshold, correctAnswers)) return '—'
  return '未发放'
}

/** 奖励状态 Tag 类型 */
export function collectRewardStatusTagType(
  row: Pick<
    CollectRow,
    | 'rewardSent'
    | 'reviewPass'
    | 'reached'
    | 'kind'
    | 'status'
    | 'submitTime'
    | 'reviewTime'
    | 'customerAnswer'
    | 'snapshotCorrectAnswers'
    | 'totalReturn'
  >,
  rewardEnabled?: boolean,
  rewardThreshold?: number,
  correctAnswers?: string[]
): 'success' | 'warning' | 'info' {
  const status = formatCollectRewardStatus(row, rewardEnabled, rewardThreshold, correctAnswers)
  if (status === '已发放') return 'success'
  if (status === '未发放') return 'warning'
  return 'info'
}

/** 客户姓名展示 */
export function formatCollectCustomerName(row: Pick<CollectRow, 'customerName' | 'studentName'>): string {
  return row.customerName?.trim() || row.studentName?.trim() || '—'
}

/** 客户昵称展示 */
export function formatCollectCustomerNickname(
  row: Pick<CollectRow, 'customerNickname' | 'studentName'>
): string {
  return row.customerNickname?.trim() || row.studentName?.trim() || '—'
}

/** 客户操作状态筛选匹配 */
export function matchCollectActionFilter(
  row: Pick<CollectRow, 'status'>,
  filter: CollectActionStatus | ''
): boolean {
  if (!filter) return true
  return collectActionStatus(row) === filter
}

/** 未提交前可再次手动发送作业 */
export function canResendCollect(row: Pick<CollectRow, 'status'>): boolean {
  return row.status === 'pending' || row.status === 'sent' || row.status === 'opened'
}

/** 批改结果筛选匹配 */
export function matchCollectReviewFilter(
  row: Pick<CollectRow, 'status'>,
  filter: CollectReviewFilter
): boolean {
  if (!filter) return true
  switch (filter) {
    case 'pending_review':
      return row.status === 'submitted'
    case 'done':
      return row.status === 'done'
    case 'rejected':
      return row.status === 'rejected'
    case 'overdue':
      return row.status === 'overdue'
    case 'none':
      return row.status === 'pending' || row.status === 'sent' || row.status === 'opened'
    default:
      return true
  }
}

/** 奖励状态筛选匹配 */
export function matchCollectRewardFilter(
  row: Pick<
    CollectRow,
    | 'rewardSent'
    | 'reviewPass'
    | 'reached'
    | 'kind'
    | 'status'
    | 'submitTime'
    | 'reviewTime'
    | 'customerAnswer'
    | 'snapshotCorrectAnswers'
    | 'totalReturn'
  >,
  filter: CollectRewardStatusFilter,
  rewardEnabled?: boolean,
  rewardThreshold?: number,
  correctAnswers?: string[]
): boolean {
  if (!filter) return true
  const status = formatCollectRewardStatus(row, rewardEnabled, rewardThreshold, correctAnswers)
  if (filter === 'sent') return status === '已发放'
  if (filter === 'not_sent') return status === '未发放'
  return true
}

/**
 * 规则校验提示文案：表单校验与 Mock 校验共用，避免两侧提示不一致
 */
export const RULE_MESSAGE = {
  nameRequired: '请填写策略名称',
  nameTooLong: '策略名称最长 50 字',
  nameDuplicated: '策略名称已存在，请更换',
  remarkTooLong: '备注最长 200 字',
  courseTypeRequired: '请选择课程类型',
  courseTypeInvalid: '课程类型错误，请重新选择！',
  termTypeRequired: '请选择适用期型',
  termTypeInvalid: '适用期型错误，请重新选择！',
  termNamesRequired: '指定期次范围时，请至少选择一个期次',
  deptNamesRequired: '请至少选择一个适用部门',
  lessonNoRequired: '请选择课节',
  lessonNoInvalid: '课节错误，请重新选择！',
  lessonTitleRequired: '请填写作业标题',
  lessonKindInvalid: '作业类型错误，请重新选择！',
  strategyNamesRequired: '请至少选择一个回测策略',
  strategyNameInvalid: '回测策略错误，请重新选择！',
  timingRequired: '请填写发布时机的偏移量',
  timingNegative: '发布时机的偏移量不能为负',
  timingUnitInvalid: '发布时机的单位错误，请重新选择！',
  deadlineModeInvalid: '截止口径错误，请重新选择！',
  deadlineDaysMin: '截止天数至少为 1 天',
  termScopeInvalid: '生效期次范围错误，请重新选择！',
  statusInvalid: '规则状态错误，请重新选择！',
  timingAnchorInvalid: '发布时机的锚点错误，请重新选择！',
  timingModeInvalid: '发布时机模式错误，请重新选择！',
  keywordsRequired: '请至少配置 1 个触发暗号',
  keywordsTooMany: '触发暗号最多 20 个',
  keywordEmpty: '触发暗号不能为空',
  keywordTooLong: '单个触发暗号最长 20 字',
  collectKeywordsRequired: '请至少配置 1 个作业回收关键词',
  collectKeywordsTooMany: '作业回收关键词最多 20 个',
  collectKeywordEmpty: '作业回收关键词不能为空',
  collectKeywordTooLong: '单个作业回收关键词最长 20 字',
  collectKeywordMiss: '回复未命中作业回收关键词',
  correctAnswersRequired: '请至少选择一个预设正确答案',
  correctAnswersInvalid: '预设正确答案须为已配置的回收关键词',
  publishContentTextOnly: '企微消息互动型发布内容仅支持文本',
  surveyChannelRequired: '请选择问卷渠道',
  externalSurveyIdRequired: '请填写外部问卷 ID',
  externalSurveyNameRequired: '请填写问卷名称（快照）',
  paperIdRequired: '请选择 CRM 组卷',
  surveyLinkRequired: '问卷链接缺少 URL，请重新选择组卷或插入链接',
  surveyReviewManualOnly: '外渠问卷无标准答案，仅支持手动确认批改',
  replyLimitInvalid: '触发回复次数错误，请重新选择！',
  validRangeInvalid: '有效期结束时间必须晚于开始时间',
  validOffsetNegative: '有效期偏移量不能为负',
  validAnchorInvalid: '有效期锚点错误，请重新选择！',
  validUnitInvalid: '有效期单位错误，请重新选择！',
  wecomTextTooLong: '文本内容最长 500 字',
  publishContentsRequired: '请至少配置 1 条发布内容',
  publishContentsTooMany: '发布内容最多 8 条',
  publishContentTypeInvalid: '发布内容类型错误，请重新选择！',
  publishContentEmpty: '发布内容不能为空',
  publishDelayInvalid: '延迟秒数须为 0 或正整数',
  mpAppIdRequired: '请填写小程序 AppID',
  mpDescRequired: '请填写小程序描述文案',
  mpCoverRequired: '请上传小程序封面图',
  rewardThresholdRequired: '请填写达标收益阈值',
  rewardFilesRequired: '请上传奖励素材',
  rewardThresholdInvalid: '达标收益阈值须为不小于 0 的数字',
  passReturnThresholdRequired: '请填写正确标准（累计收益阈值）',
  passReturnThresholdOptionalHint: '开启达标奖励且为自动批改（或企微互动型）时须填写',
  reviewModeInvalid: '批改方式错误，请重新选择',
  rewardDispatchModeInvalid: '奖励发放方式错误，请重新选择'
} as const

export const WECOM_REVIEW_MODE_LABEL: Record<WecomReviewMode, string> = {
  auto: '自动批改',
  manual: '手动确认'
}

export const REWARD_DISPATCH_MODE_LABEL: Record<RewardDispatchMode, string> = {
  auto: '自动发放',
  manual: '手动确认'
}

export function formatWecomReviewMode(mode?: WecomReviewMode): string {
  if (!mode) return '—'
  return WECOM_REVIEW_MODE_LABEL[mode]
}

export function formatRewardDispatchMode(mode?: RewardDispatchMode): string {
  if (!mode) return '—'
  return REWARD_DISPATCH_MODE_LABEL[mode]
}

/** 解析客户回复中的选项值（命中回收关键词） */
export function parseWecomCustomerAnswer(reply: string, keywords: string[]): string {
  const text = reply.trim()
  if (!text) return ''
  const normalized = text.toUpperCase()
  const hit = keywords.find(
    (keyword) =>
      normalized === keyword.toUpperCase() || normalized.includes(keyword.toUpperCase())
  )
  return hit || text
}

/** 软件执行型：累计收益是否达到正确标准 */
export function isCollectPassReached(
  totalReturn: string | undefined,
  passReturnThreshold: number | undefined,
  snapshotPassReturnThreshold?: number
): boolean | undefined {
  const threshold = snapshotPassReturnThreshold ?? passReturnThreshold
  return isCollectReturnReached(totalReturn, threshold)
}

/** 正确状态展示（软件执行型：对比正确标准） */
export function formatCollectPassStatus(
  row: Pick<CollectRow, 'status' | 'submitTime' | 'totalReturn' | 'snapshotPassReturnThreshold'>,
  passReturnThreshold?: number
): string {
  if (!hasCollectSubmission(row)) return '—'
  if (!row.totalReturn) return '—'
  const passed = isCollectPassReached(
    row.totalReturn,
    passReturnThreshold,
    row.snapshotPassReturnThreshold
  )
  if (passed === undefined) return '—'
  return passed ? '正确' : '不正确'
}

/**
 * 批改结果（自动或手动批改后的结论）
 * 仅已批改记录展示正确/不正确；待批改展示待批改
 */
export function formatCollectVerdict(
  row: Pick<
    CollectRow,
    | 'status'
    | 'submitTime'
    | 'reviewPass'
    | 'reviewTime'
  >
): string {
  if (row.status === 'done' || (row.reviewTime && row.reviewPass === true)) return '正确'
  if (row.status === 'rejected' || (row.reviewTime && row.reviewPass === false)) return '不正确'
  if (row.status === 'overdue') return '已逾期'
  if (row.status === 'submitted') return '待批改'
  return '—'
}

export function formatPercentThreshold(value?: number): string {
  if (value === undefined || value === null || !Number.isFinite(Number(value))) return '—'
  return `≥ ${value}%`
}

/**
 * 正确标准必填：
 * - 自动批改时必填（自动判题依赖正确标准）
 * - 企微互动型且开启达标奖励时必填（是否达标以「是否正确」为准）
 */
export function isCorrectStandardRequired(input: {
  kind: HomeworkKind
  reviewMode?: WecomReviewMode
  rewardEnabled?: boolean
}): boolean {
  if (input.reviewMode === 'auto') return true
  if (input.kind === 'wecom' && input.rewardEnabled) return true
  return false
}

/** 本次作业要求 · 单行摘要（详情页顶栏） */
export function formatHomeworkCriteriaSummary(input: {
  kind?: HomeworkKind
  strategyNames?: string[]
  passReturnThreshold?: number
  rewardEnabled?: boolean
  rewardThreshold?: number
  reviewMode?: WecomReviewMode
  rewardDispatchMode?: RewardDispatchMode
  publishContents?: PublishContentItem[]
  correctAnswers?: string[]
  wecomText?: string
}): string {
  const parts: string[] = []
  if (input.kind === 'strategy') {
    const strategies = input.strategyNames?.length ? input.strategyNames.join('、') : '—'
    parts.push(`回测策略 ${strategies}`)
    parts.push(`正确标准 ${formatPercentThreshold(input.passReturnThreshold)}`)
    if (input.rewardEnabled) {
      parts.push(`发奖条件 ${formatPercentThreshold(input.rewardThreshold)}`)
    }
    parts.push(`批改 ${formatWecomReviewMode(input.reviewMode)}`)
    if (input.rewardEnabled) {
      parts.push(`奖励发放 ${formatRewardDispatchMode(input.rewardDispatchMode)}`)
    }
  } else if (input.kind === 'wecom') {
    const raw = formatWecomPublishContent(input.publishContents, input.wecomText)
    const brief = raw.replace(/\s+/g, ' ')
    parts.push(`作业内容 ${brief.length > 36 ? `${brief.slice(0, 36)}…` : brief || '—'}`)
    parts.push(`预设答案 ${formatCorrectAnswersDisplay(input.correctAnswers)}`)
    parts.push(`批改 ${formatWecomReviewMode(input.reviewMode)}`)
    if (input.rewardEnabled) {
      parts.push(`奖励发放 ${formatRewardDispatchMode(input.rewardDispatchMode)}`)
    }
  }
  return parts.join(' · ')
}

/** 企微型：过滤「已打开」节点（无法感知企微已读） */
export function collectCustomerActionTimelineForKind(row: CollectRow): CollectActionTimelineItem[] {
  const timeline = collectCustomerActionTimeline(row)
  if (row.kind !== 'wecom') return timeline
  return timeline.filter((item) => item.label !== '已打开')
}

/** 软件执行型提交后：自动批改 / 自动发奖 */
export function applyStrategyAutoReview(row: CollectRow, task: HomeworkTask, reviewedAt: string) {
  const reviewMode = row.snapshotReviewMode ?? task.reviewMode ?? 'manual'
  const passed = isCollectPassReached(
    row.totalReturn,
    task.passReturnThreshold,
    row.snapshotPassReturnThreshold
  )

  if (reviewMode === 'auto' && passed === true) {
    row.status = 'done'
    row.reviewPass = true
    row.reviewTime = reviewedAt
    row.doneTime = reviewedAt
    row.needReview = false
    const rewardThreshold = row.snapshotRewardThreshold ?? task.rewardThreshold
    row.reached = isCollectReturnReached(row.totalReturn, rewardThreshold) === true

    const rewardOn = !!task.rewardEnabled && !!(task.rewardFiles?.length)
    const dispatchMode = row.snapshotRewardDispatchMode ?? task.rewardDispatchMode ?? 'manual'
    if (rewardOn && dispatchMode === 'auto' && row.reached) {
      row.rewardFiles = (task.rewardFiles || []).map((file) => ({ ...file }))
      row.rewardSent = true
    }
    return
  }

  row.status = 'submitted'
  row.needReview = true
  row.reviewPass = undefined
  row.reviewTime = undefined
  row.doneTime = undefined
  row.reached = undefined
}

/** 企微提交后：自动批改 / 自动发奖（按策略快照） */
export function applyWecomAutoReview(row: CollectRow, task: HomeworkTask, reviewedAt: string) {
  const reviewMode = row.snapshotReviewMode ?? task.reviewMode ?? 'manual'
  const correctAnswers = resolveCorrectAnswers({
    snapshotCorrectAnswers: row.snapshotCorrectAnswers,
    correctAnswers: task.correctAnswers,
    correctAnswer: task.correctAnswer
  })
  const matched = isCollectAnswerMatched(row.customerAnswer, correctAnswers)

  if (reviewMode === 'auto' && matched === true) {
    row.status = 'done'
    row.reviewPass = true
    row.reviewTime = reviewedAt
    row.doneTime = reviewedAt
    row.needReview = false
    row.reached = undefined

    const rewardOn = !!task.rewardEnabled && !!(task.rewardFiles?.length)
    const dispatchMode = row.snapshotRewardDispatchMode ?? task.rewardDispatchMode ?? 'manual'
    if (rewardOn && dispatchMode === 'auto') {
      row.rewardFiles = (task.rewardFiles || []).map((file) => ({ ...file }))
      row.rewardSent = true
    }
    return
  }

  row.status = 'submitted'
  row.needReview = true
  row.reviewPass = undefined
  row.reviewTime = undefined
  row.doneTime = undefined
}

/** 期次不属于所选课程类型/期型时的提示 */
export function ruleTermNameInvalidMessage(termName: string) {
  return `期次「${termName}」不属于所选课程类型与适用期型，请重新选择`
}

/** 期型不属于所选课程类型时的提示 */
export function ruleTermTypeInvalidMessage(courseType: string, termType: string) {
  return `课程类型「${courseType}」不支持适用期型「${termType}」，请重新选择`
}

/** 发布时机展示文案，如「课后30分钟」「课后次日 09:00」「课后0~24小时内回复暗号」 */
export function formatLessonTiming(timing: LessonTiming): string {
  if (timing.mode === 'keyword') {
    const anchor = TIMING_ANCHOR_LABEL[timing.validAnchor || 'after_lesson']
    const range = `${timing.validFrom}~${timing.validTo}${KEYWORD_VALID_UNIT_LABEL[timing.validUnit]}`
    const limit = TRIGGER_REPLY_LIMIT_LABEL[timing.replyLimit || 'unlimited']
    return `${anchor}${range}内回复暗号（${limit}）`
  }
  if (timing.anchor === 'lesson_start') {
    return `课程开始${timing.offset}${TIMING_UNIT_LABEL[timing.unit]}`
  }
  const isNextDay = timing.anchor === 'after_lesson' && timing.unit === 'day' && timing.offset === 1
  const base = isNextDay
    ? '课后次日'
    : `${TIMING_ANCHOR_LABEL[timing.anchor]}${timing.offset}${TIMING_UNIT_LABEL[timing.unit]}`
  // 时刻仅对「按天偏移」有意义；分钟/小时单位下忽略残留值，避免展示成「课后1分钟 09:00」
  const showAtTime = timing.unit === 'day' && !!timing.atTime
  return showAtTime ? `${base} ${timing.atTime}` : base
}

/** 课节文案：如「第2课」 */
export function formatRuleLessonNo(lesson?: RuleLesson): string {
  return lesson?.lessonNo ? `第${lesson.lessonNo}课` : '—'
}

/** 发布时机摘要：如「第2课 课后30分钟」 */
export function formatRuleTiming(lesson?: RuleLesson): string {
  if (!lesson?.lessonNo) return '—'
  return `${formatRuleLessonNo(lesson)} ${formatLessonTiming(lesson.timing)}`
}

/** 截止时间摘要：如「课后3天」「发布后3天」 */
export function formatRuleDeadline(lesson?: RuleLesson): string {
  if (!lesson?.lessonNo) return '—'
  return `${DEADLINE_MODE_LABEL[lesson.deadlineMode]}${lesson.deadlineDays}天`
}

/** 生效期次范围摘要：如「全部期次」「指定期次（2026年第32期·量化新购）」 */
export function formatRuleTermScope(rule: Pick<HomeworkRule, 'termScope' | 'termNames'>): string {
  const label = RULE_TERM_SCOPE_LABEL[rule.termScope]
  if (rule.termScope === 'all' || !rule.termNames?.length) return label
  return `${label}（${rule.termNames.join('、')}）`
}

/** 适用部门摘要 */
export function formatRuleDepts(rule: Pick<HomeworkRule, 'deptNames'>): string {
  if (!rule.deptNames?.length) return '—'
  return rule.deptNames.join('、')
}

/**
 * 客户操作状态：由回收状态推导学员当前所处的最远环节
 * 逾期（overdue）以「已发送未提交」呈现
 */
export function collectActionStatus(row: Pick<CollectRow, 'status'>): CollectActionStatus {
  switch (row.status) {
    case 'pending':
      return 'unsent'
    case 'opened':
      return 'opened'
    case 'submitted':
    case 'done':
    case 'rejected':
      return 'completed'
    default:
      return 'sent'
  }
}

/** 从字段或时间线推导客户操作记录 */
export function collectCustomerActionTimeline(row: CollectRow): CollectActionTimelineItem[] {
  if (row.actionTimeline?.length) return [...row.actionTimeline]
  const timeline: CollectActionTimelineItem[] = []
  if (row.wecomSentTime) timeline.push({ label: '已发送', time: row.wecomSentTime })
  if (row.openTime) timeline.push({ label: '已打开', time: row.openTime })
  if (row.submitTime) timeline.push({ label: '已提交', time: row.submitTime })
  return timeline
}

/** 列表「操作时间」：取客户操作时间线中最新一条 */
export function collectLatestCustomerActionTime(row: CollectRow): string {
  const timeline = collectCustomerActionTimeline(row)
  if (!timeline.length) return '—'
  return timeline[timeline.length - 1].time
}
