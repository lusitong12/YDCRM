/** 教学运营 / 小程序作业 · 类型定义 */
export type HomeworkKind = 'strategy' | 'survey' | 'wecom' | 'upload'

/** 问卷渠道：系统内作答 / 火山 / 管理后台（外渠无标答，仅回收） */
export type SurveyChannel = 'crm' | 'volcano' | 'admin'

/** 外渠回收：单题作答展示 */
export interface SurveyAnswerItem {
  questionNo: number
  title: string
  type: 'single' | 'multiple' | 'short'
  answerDisplay: string
}

/** 选项分布统计（单题） */
export interface SurveyQuestionStat {
  questionNo: number
  title: string
  type: 'single' | 'multiple' | 'short'
  options?: { label: string; count: number; rate: string }[]
  textSamples?: string[]
}

/** 作业任务选项分布页数据 */
export interface SurveyOptionStatsData {
  taskId: number
  taskTitle: string
  surveyChannel: SurveyChannel
  externalSurveyName?: string
  recycledCount: number
  assignedCount: number
  recycleRate: string
  questions: SurveyQuestionStat[]
}
export type PublishMode = 'manual' | 'schedule' | 'trigger'
export type SoftwarePlatform = 'timing' | 'quant'
export type SubmitChannel = 'track' | 'proxy'

/** 客户完成作业的来源平台 */
export type CollectSourcePlatform = 'app' | 'pc' | 'miniprogram'

export const BACKTEST_STRATEGIES = ['买卖方法回测', '市净率战法', '因子组合回测'] as const

/** 作业内容附件（原型为本地 data URL） */
export interface HomeworkContentFile {
  name: string
  url: string
}

export type QuestionType = 'single' | 'multiple' | 'fill' | 'short'
export type AssignScope = 'term_lesson' | 'students' | 'my_customers'

/** 发布布置方式：按期型（可排除）或按期次多选 */
export type ScopeMode = 'term_type' | 'terms'

export interface TermTypeOption {
  name: string
  terms: string[]
}
export type TaskStatus = 'draft' | 'published' | 'closed' | 'archived'

/** 学员侧 / 回收状态 */
export type CollectStatus =
  | 'pending'
  | 'sent'
  | 'opened'
  | 'submitted'
  | 'done'
  | 'rejected'
  | 'overdue'

export type EntrySource = 'link' | 'course' | 'wecom' | '-'

export interface QuestionOption {
  key: string
  label: string
}

/** 填空题单个空及其参考答案 */
export interface QuestionFillBlank {
  key: string
  /** 空位说明，如「第一空：板块名称」 */
  label?: string
  answer: string
  /** 该空分值，默认 1 分 */
  score?: number
}

export interface QuestionItem {
  id: number
  title: string
  type: QuestionType
  options?: QuestionOption[]
  /** 客观题标准答案：单选为 key；多选为 key 逗号拼接；简答为参考答案 */
  answer?: string
  /** 填空题多空答案（优先于 answer） */
  fillBlanks?: QuestionFillBlank[]
  /** 题目默认分值（组卷时可覆盖） */
  score?: number
  required: boolean
  status: 'enabled' | 'disabled'
  createBy: string
  createTime: string
}

export interface QuestionQuery {
  page?: number
  pageSize?: number
  title?: string
  type?: QuestionType | ''
  status?: 'enabled' | 'disabled' | ''
}

export interface QuestionForm {
  id?: number
  title: string
  type: QuestionType
  options?: QuestionOption[]
  answer?: string
  fillBlanks?: QuestionFillBlank[]
  score?: number
  required: boolean
  status: 'enabled' | 'disabled'
}

export interface HomeworkTask {
  id: number
  title: string
  kind: HomeworkKind
  scope: AssignScope
  /** 布置方式：按期型 / 按期次 */
  scopeMode?: ScopeMode
  /** 期型名称（按期型时） */
  termType?: string
  /** 排除的期次（按期型时） */
  excludeTermNames?: string[]
  /** 指定期次列表（按期次时） */
  termNames?: string[]
  /** 展示用期次摘要（兼容旧字段） */
  termName: string
  lessonName: string
  strategyName?: string
  /** 软件执行型：关联回测策略（多选，匹配埋点） */
  strategyNames?: string[]
  softwarePlatform?: SoftwarePlatform
  publishMode?: PublishMode
  scheduleTime?: string
  triggerMessage?: string
  wecomText?: string
  /** 企微消息互动型：作业回收关键词（客户回复命中即完成） */
  collectKeywords?: string[]
  /** 企微消息互动型：预设正确答案（多选，客户回答命中其一即视为匹配） */
  correctAnswers?: string[]
  /** @deprecated 兼容旧数据，请用 correctAnswers */
  correctAnswer?: string
  contentFiles?: HomeworkContentFile[]
  /** 问卷：关联题库题目 id（内渠） */
  questionIds?: number[]
  /** 问卷渠道 */
  surveyChannel?: SurveyChannel
  /** 外渠问卷 ID */
  externalSurveyId?: string
  /** 外渠问卷名称快照 */
  externalSurveyName?: string
  /** 内渠组卷 id */
  paperId?: number
  paperName?: string
  /** 上传：最多张数 */
  maxImages?: number
  uploadHint?: string
  status: TaskStatus
  deadline: string
  /** 作业实际发布时间 */
  publishedAt?: string
  /** 计划归档时间（选填；到点自动归档） */
  plannedArchiveTime?: string
  /** 实际归档时间 */
  archivedAt?: string
  assignedCount: number
  sentCount: number
  openedCount: number
  submittedCount: number
  doneCount: number
  pendingCount?: number
  /** 已发放奖励客户数 */
  rewardCount?: number
  /** 规则快照：是否开启奖励 */
  rewardEnabled?: boolean
  /** 软件执行型：累计收益 ≥ 此值（%）视为作业正确 */
  passReturnThreshold?: number
  /** 规则快照：达标收益阈值（软件执行型发奖） */
  rewardThreshold?: number
  /** 规则快照：奖励说明 */
  rewardDesc?: string
  /** 规则快照：奖励素材（批改发奖默认） */
  rewardFiles?: HomeworkContentFile[]
  /** 企微互动型：批改方式快照 */
  reviewMode?: WecomReviewMode
  /** 企微互动型：奖励发放方式快照 */
  rewardDispatchMode?: RewardDispatchMode
  /** 关联策略 id（发布快照） */
  ruleId?: number
  /** 策略发布内容快照（手动发送时按此下发） */
  publishContents?: PublishContentItem[]
  createBy: string
  createTime: string
  description?: string
}

export interface HomeworkTaskQuery {
  page?: number
  pageSize?: number
  title?: string
  kind?: HomeworkKind | ''
  status?: TaskStatus | ''
  termName?: string
}

/** 相对课次时机的锚点：课前 / 课后 / 课程开始 */
export type TimingAnchor = 'before_lesson' | 'after_lesson' | 'lesson_start'

/** 相对课次时机的偏移单位 */
export type TimingUnit = 'minute' | 'hour' | 'day'

/**
 * 发布时机模式
 * - schedule：到达时间自动发送（按课次时间推算时点）
 * - keyword：在有效期内学员发送暗号后触发（仅命中学员）
 */
export type TimingMode = 'schedule' | 'keyword'

/** 暗号触发后自动回复次数 */
export type TriggerReplyLimit = 'once' | 'unlimited'

/** 关键词触发有效期的偏移单位 */
export type KeywordValidUnit = 'hour' | 'day'

/** 发布内容形态 */
export type PublishContentType =
  | 'text'
  | 'miniprogram'
  | 'image'
  | 'video'
  | 'survey_link_pc'
  | 'survey_link_app'

/** 组卷（CRM 内问卷） */
export interface TeachingPaper {
  id: number
  name: string
  description?: string
  /** 固定组卷：题目 id 顺序 */
  questionIds: number[]
  /** 卷内每题分值（questionId → 分；填空题为各空之和） */
  questionScores?: Record<number, number>
  /** 卷内填空各空分值 questionId → blankKey → 分 */
  questionBlankScores?: Record<number, Record<string, number>>
  status: 'enabled' | 'disabled'
  createBy: string
  createTime: string
  updateTime?: string
}

export interface TeachingPaperQuery {
  page?: number
  pageSize?: number
  name?: string
  status?: 'enabled' | 'disabled' | ''
}

export interface TeachingPaperForm {
  id?: number
  name: string
  description?: string
  questionIds: number[]
  questionScores?: Record<number, number>
  questionBlankScores?: Record<number, Record<string, number>>
  status: 'enabled' | 'disabled'
}

/** 单条发布内容（触发/定时生效后按 delaySeconds 发送） */
export interface PublishContentItem {
  id: string
  type: PublishContentType
  /** 文本内容 */
  text?: string
  /** 小程序 AppID（必填，否则链接无法打开） */
  mpAppId?: string
  /** 小程序路径 */
  mpPath?: string
  /** 卡片顶部小程序名称 */
  mpTitle?: string
  /** 封面图上方加粗标题文案 */
  mpDesc?: string
  /** 小程序封面图 */
  mpCover?: HomeworkContentFile
  /** 图片/视频文件 */
  file?: HomeworkContentFile
  /** 发送时间到达后延迟秒数，默认 0 */
  delaySeconds: number
  /** 问卷链接：关联组卷 id */
  surveyPaperId?: number
  /** 问卷链接展示标题 */
  surveyLinkTitle?: string
  /** 问卷链接 URL（PC / APP 各一条） */
  surveyLinkUrl?: string
}

/**
 * 发布时机（相对课次）
 * 两种模式互斥：mode 为 schedule 时以 anchor/offset/unit/atTime 为准；
 * mode 为 keyword 时以 keywords（暗号）/validAnchor/validFrom/validTo/validUnit/replyLimit 为准。
 */
export interface LessonTiming {
  /** 发布时机模式 */
  mode: TimingMode
  /** 到达时间模式：偏移锚点 */
  anchor: TimingAnchor
  /** 到达时间模式：偏移量，>= 0 */
  offset: number
  /** 到达时间模式：偏移单位 */
  unit: TimingUnit
  /** 到达时间模式：固定时刻（HH:mm）；按「天」偏移时可指定，如 09:00 */
  atTime?: string
  /** 暗号（任一命中即触发），最多 20 个、单个 <= 20 字 */
  keywords: string[]
  /** 暗号模式：触发回复次数 */
  replyLimit: TriggerReplyLimit
  /** 暗号模式：有效期相对锚点（课前 / 课程开始 / 课后） */
  validAnchor: TimingAnchor
  /** 暗号模式：有效期起点（相对 validAnchor 偏移量） */
  validFrom: number
  /** 暗号模式：有效期终点（相对 validAnchor 偏移量），须大于 validFrom */
  validTo: number
  /** 关键词模式：有效期偏移单位 */
  validUnit: KeywordValidUnit
}

/** 作业截止口径：发布后 N 天 / 课后 N 天 */
export type DeadlineMode = 'after_publish' | 'after_lesson'

/**
 * 规则中的课节作业配置
 * 每条规则只配置一个课节：不再发作业时可单独停用该条规则，不影响其它课节
 */
export interface RuleLesson {
  /** 第几节课 */
  lessonNo: number
  /** 作业标题 */
  title: string
  /** 作业类型（软件执行型 / 企微消息互动型） */
  kind: HomeworkKind
  /**
   * 软件执行型：关联回测策略名称（多选）
   * 用于匹配对应策略的回测埋点数据
   */
  strategyNames?: string[]
  /** 发布时机（相对课次） */
  timing: LessonTiming
  /** 截止口径 */
  deadlineMode: DeadlineMode
  /** 截止天数，>= 1 */
  deadlineDays: number
  /** 企微消息互动型：作业回收关键词（客户回复任一命中即完成），最多 20 个 */
  collectKeywords?: string[]
  /** 企微消息互动型：预设正确答案（多选） */
  correctAnswers?: string[]
  /** @deprecated 兼容旧数据 */
  correctAnswer?: string
  /** 兼容旧字段：企微消息文本；优先用 publishContents */
  wecomText?: string
  /** 兼容旧字段：企微消息附件 */
  contentFiles: HomeworkContentFile[]
  /** 发布内容项（文本/小程序/图片/视频，各配延迟秒） */
  publishContents: PublishContentItem[]
  /** 问卷型：渠道 */
  surveyChannel?: SurveyChannel
  /** 问卷型（外渠）：外部问卷 ID */
  externalSurveyId?: string
  /** 问卷型（外渠）：问卷名称快照 */
  externalSurveyName?: string
  /** 问卷型（内渠）：题库题目 id（兼容旧数据） */
  questionIds?: number[]
  /** 问卷型（内渠）：关联组卷 id */
  paperId?: number
  /** 组卷名称快照 */
  paperName?: string
}

/** 规则状态 */
export type RuleStatus = 'enabled' | 'disabled'

/** 作业批改方式（软件执行型 / 企微互动型） */
export type WecomReviewMode = 'auto' | 'manual'

/** @alias WecomReviewMode */
export type ReviewMode = WecomReviewMode

/** 奖励发放方式（企微互动型可配置；软件执行型默认手动） */
export type RewardDispatchMode = 'auto' | 'manual'

/** 生效期次范围：全部期次 / 指定期次 */
export type RuleTermScope = 'all' | 'specified'

/**
 * 作业规则策略（发布规则定义）
 * 课程类型 + 适用期型 + 单个课节作业 → 符合条件的班级到达课节时间点或暗号触发后自动发布
 */
export interface HomeworkRule {
  id: number
  /** 规则名称 */
  name: string
  /** 课程类型：训练营 / 实战掘金 / 策略解盘 / 量化掘金 */
  courseType: string
  /** 适用期型：社群期 / 开户期 / 服务期 / 营销期（受课程类型约束） */
  termType: string
  /** 生效期次范围 */
  termScope: RuleTermScope
  /** 指定期次（termScope 为 specified 时生效） */
  termNames: string[]
  /** 适用部门（权限内业务 X 部；只给这些部门客户下发） */
  deptNames: string[]
  /** 排除客户标签（命中任一不自动下发） */
  excludeTags: string[]
  /** 是否配置达标奖励 */
  rewardEnabled?: boolean
  /** 软件执行型：累计收益 ≥ 此值（%）视为作业正确 */
  passReturnThreshold?: number
  /** 达标奖励：策略累计收益阈值（百分比数值，如 300 表示 ≥300%） */
  rewardThreshold?: number
  /** 奖励说明 */
  rewardDesc?: string
  /** 奖励素材（文档/图片） */
  rewardFiles: HomeworkContentFile[]
  /** 企微互动型：自动批改 / 手动确认 */
  reviewMode?: WecomReviewMode
  /** 企微互动型且开启奖励：自动发放 / 手动确认 */
  rewardDispatchMode?: RewardDispatchMode
  /** 课节作业：一条规则一个课节 */
  lesson: RuleLesson
  status: RuleStatus
  remark?: string
  createBy: string
  createTime: string
  updateTime: string
}

export interface HomeworkRuleQuery {
  page?: number
  pageSize?: number
  name?: string
  courseType?: string
  termType?: string
  status?: RuleStatus | ''
}

/** 新增 / 编辑规则表单 */
export interface HomeworkRuleForm {
  id?: number
  name: string
  courseType: string
  termType: string
  termScope: RuleTermScope
  termNames: string[]
  deptNames: string[]
  excludeTags: string[]
  rewardEnabled?: boolean
  /** 软件执行型：正确标准（累计收益 %） */
  passReturnThreshold?: number
  rewardThreshold?: number
  rewardDesc?: string
  rewardFiles: HomeworkContentFile[]
  /** 批改方式：自动批改 / 手动确认 */
  reviewMode?: WecomReviewMode
  /** 开启奖励时：自动发放 / 手动确认 */
  rewardDispatchMode?: RewardDispatchMode
  lesson: RuleLesson
  status: RuleStatus
  remark?: string
}

/** 规则表单所需选项 */
export interface RuleKindOption {
  value: HomeworkKind
  label: string
  disabled?: boolean
}

/** 适用部门树节点 */
export interface RuleDeptNode {
  id: number | string
  label: string
  children?: RuleDeptNode[]
}

export interface HomeworkRuleOptions {
  /** 课程类型 */
  courseTypes: string[]
  /** 课程类型 → 可选适用期型（联动约束） */
  termTypesByCourse: Record<string, string[]>
  /** 可选课节 */
  lessonNos: number[]
  /** 作业类型 */
  kinds: RuleKindOption[]
  /** 指定期次可选期次：课程类型 → 适用期型 → 期次列表 */
  termOptions: Record<string, Record<string, string[]>>
  /** 可排除的客户标签 */
  customerTags: string[]
  /** 权限内可选适用部门树（业务 X 部） */
  deptTree: RuleDeptNode[]
  /** 软件执行型可选回测策略名称 */
  strategies: string[]
}

export interface HomeworkTaskForm {
  id?: number
  title: string
  kind: HomeworkKind
  scope: AssignScope
  scopeMode?: ScopeMode
  termType?: string
  excludeTermNames?: string[]
  termNames?: string[]
  termName: string
  lessonName: string
  strategyName?: string
  /** 软件执行型：关联回测策略（多选） */
  strategyNames?: string[]
  softwarePlatform?: SoftwarePlatform
  publishMode?: PublishMode
  scheduleTime?: string
  triggerMessage?: string
  wecomText?: string
  /** 企微消息互动型：作业回收关键词 */
  collectKeywords?: string[]
  /** 企微消息互动型：预设正确答案（多选） */
  correctAnswers?: string[]
  /** @deprecated 兼容旧数据 */
  correctAnswer?: string
  contentFiles?: HomeworkContentFile[]
  questionIds?: number[]
  maxImages?: number
  uploadHint?: string
  deadline: string
  /** 计划归档时间（选填） */
  plannedArchiveTime?: string
  description?: string
  studentNames?: string
}

/** 客户操作状态变更记录（悬浮展示） */
export interface CollectActionTimelineItem {
  label: string
  time: string
  /** 发送类操作附带的发布内容摘要 */
  detail?: string
}

export interface CollectRow {
  id: number
  taskId: number
  taskTitle: string
  kind: HomeworkKind
  /** 客户 ID */
  studentId: string
  /** 兼容旧字段，展示优先 customerNickname */
  studentName: string
  /** 客户姓名 */
  customerName?: string
  /** 客户昵称 */
  customerNickname?: string
  ownerName: string
  /** 服务销售人员 */
  serviceSalesName?: string
  /** 服务部门 */
  serviceDeptName?: string
  termName: string
  lessonName: string
  status: CollectStatus
  /** 客户操作状态变更时间线 */
  actionTimeline?: CollectActionTimelineItem[]
  entrySource: EntrySource
  openTime?: string
  submitTime?: string
  doneTime?: string
  /** 批改时间（判定正确/不正确的时间） */
  reviewTime?: string
  /** 批改结论：正确 / 不正确 */
  reviewPass?: boolean
  /** 达标标记：判定正确时必填，已达标 / 未达标 */
  reached?: boolean
  /** 是否已发放奖励（兼容旧字段） */
  rewardSent?: boolean
  /** 奖励素材（批改时选填下发） */
  rewardFiles?: HomeworkContentFile[]
  /** 所选策略因子（策略型作业） */
  strategyFactors?: string
  /** 来源平台：APP / PC / 小程序 */
  sourcePlatform?: CollectSourcePlatform
  /** 不正确后是否重新发布作业 */
  republished?: boolean
  rejectReason?: string
  behaviorSummary?: string
  formSummary?: string
  imageCount?: number
  /** 是否含简答（需人工批阅） */
  needReview?: boolean
  strategyName?: string
  softwarePlatform?: SoftwarePlatform
  submitChannel?: SubmitChannel
  wecomSentTime?: string
  totalReturn?: string
  annualReturn?: string
  winRate?: string
  maxDrawdown?: string
  trackTime?: string
  replyMessage?: string
  /** 确认不正确时发给学员的附件 */
  replyFiles?: HomeworkContentFile[]
  /** 代登记微信截图（Mock 为 data URL） */
  screenshotUrl?: string
  wecomReply?: string
  /** 企微消息互动型：解析后的客户回答（如 A / B） */
  customerAnswer?: string
  /** 下发快照：关联回测策略（软件执行型） */
  snapshotStrategyNames?: string[]
  /** 下发快照：正确标准收益阈值（软件执行型，%） */
  snapshotPassReturnThreshold?: number
  /** 下发快照：达标发奖收益阈值（软件执行型，%） */
  snapshotRewardThreshold?: number
  /** 下发快照：发布内容（企微互动型） */
  snapshotPublishContents?: PublishContentItem[]
  /** 下发快照：预设正确答案（企微互动型） */
  snapshotCorrectAnswers?: string[]
  /** 下发快照：批改方式（企微互动型） */
  snapshotReviewMode?: WecomReviewMode
  /** 下发快照：奖励发放方式（企微互动型） */
  snapshotRewardDispatchMode?: RewardDispatchMode
  /** 问卷型：渠道 */
  surveyChannel?: SurveyChannel
  /** 外渠回收答卷 ID */
  externalResponseId?: string
  /** 外渠回收：逐题作答 */
  surveyAnswers?: SurveyAnswerItem[]
}

export interface CollectQuery {
  page?: number
  pageSize?: number
  taskId?: number
  taskTitle?: string
  kind?: HomeworkKind | ''
  status?: CollectStatus | ''
  /** 批改结果筛选（详情页） */
  reviewStatus?: import('./mini-program-ops-format').CollectReviewFilter
  /** 奖励状态筛选（详情页） */
  rewardStatus?: import('./mini-program-ops-format').CollectRewardStatusFilter
  /** 客户关键词类型：客户 ID / 姓名昵称 */
  customerKeywordType?: 'customerId' | 'nameNickname' | 'all' | ''
  customerKeyword?: string
  /** 服务部门 */
  serviceDeptName?: string
  /** 服务销售人员 */
  serviceSalesName?: string
  /** 客户操作状态 */
  actionStatus?: import('./mini-program-ops-format').CollectActionStatus | ''
  ownerName?: string
  entrySource?: EntrySource | ''
  termName?: string
  submitChannel?: SubmitChannel | ''
  /** 策略累计收益下限（百分比数值） */
  returnMin?: number | ''
  /** 策略累计收益上限（百分比数值） */
  returnMax?: number | ''
}

export interface AnalyticsSummary {
  taskCount: number
  assignedTotal: number
  sentTotal: number
  openedTotal: number
  submittedTotal: number
  doneTotal: number
  openRate: string
  submitRate: string
  doneRate: string
  overdueRate: string
  strategyDoneRate: string
  surveyDoneRate: string
  wecomDoneRate: string
  uploadDoneRate: string
}

export interface AnalyticsByTask {
  taskId: number
  title: string
  kind: HomeworkKind
  surveyChannel?: SurveyChannel
  assigned: number
  sent: number
  opened: number
  submitted: number
  done: number
  openRate: string
  submitRate: string
  doneRate: string
}

export interface AnalyticsByOwner {
  ownerName: string
  assigned: number
  done: number
  doneRate: string
}

export interface AnalyticsByKind {
  kind: HomeworkKind
  label: string
  sent: number
  opened: number
  submitted: number
  done: number
  openRate: string
  submitRate: string
  doneRate: string
}

export interface HomeworkAnalyticsData {
  summary: AnalyticsSummary
  byTask: AnalyticsByTask[]
  byOwner: AnalyticsByOwner[]
  byKind: AnalyticsByKind[]
}

/** 作业统计 · 作答/结果分布（各题型通用块） */
export interface HomeworkDistributionBucket {
  label: string
  count: number
  rate: string
}

export interface HomeworkDistributionBlock {
  questionNo: number
  title: string
  type: 'single' | 'multiple' | 'fill' | 'short' | 'metric'
  options?: HomeworkDistributionBucket[]
  textSamples?: string[]
  /** 策略型等指标分段 */
  buckets?: HomeworkDistributionBucket[]
  /** 填空：各空作答/正确率分布 */
  blankStats?: {
    blankKey: string
    label?: string
    maxScore: number
    options?: HomeworkDistributionBucket[]
  }[]
}

/** 作答分析页 · 汇总指标 */
export interface HomeworkDistributionMetrics {
  sentCount: number
  openedCount: number
  submittedCount: number
  correctCount: number
  rewardSentCount: number
  openRate: string
  submitRate: string
  correctRate: string
  rewardRate: string
  /** 卷面满分（CRM 问卷组卷时有值） */
  paperTotalScore?: number
  rewardEnabled?: boolean
}

export interface HomeworkDistributionData {
  taskId: number
  taskTitle: string
  kind: HomeworkKind
  surveyChannel?: SurveyChannel
  recycledCount: number
  assignedCount: number
  recycleRate: string
  metrics: HomeworkDistributionMetrics
  questions: HomeworkDistributionBlock[]
}

export * from './mini-program-ops-student'
export * from './mini-program-ops-format'
