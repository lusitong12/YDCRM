/** 智能 SOP：素材库、SOP 定义、编排、执行、报表 */

export type ReviewStatus = 'pending' | 'preparing' | 'approved' | 'sent' | 'skipped'
export type ImagePathKind = 'edit' | 'generate' | 'api'
export type MaterialKind = 'text' | 'image' | 'video' | 'file' | 'voice'

/** 语音素材适用性别 */
export type MaterialVoiceGender = 'male' | 'female'

export const MATERIAL_VOICE_GENDER_LABEL: Record<MaterialVoiceGender, string> = {
  male: '男生',
  female: '女生'
}

export type MaterialEnableStatus = 'enabled' | 'disabled'

/** 素材库 · 一句指令常用提示词 */
export interface IntelliSopInstructionPrompt {
  id: string
  text: string
  updatedAt: string
}

/**
 * 素材库 · 动态文案
 * 正文插入【文案标题】占位；渲染时按标题取当前 content；已审/已发快照不回写
 */
export interface IntelliSopCommonPhrase {
  id: string
  title: string
  content: string
  status: MaterialEnableStatus
  /** 适用部门（覆盖根 id：选上级即含其全部下级，含以后新增的下级） */
  deptIds: string[]
  /** 适用部门名称（顿号拼接，列表展示用） */
  deptNames?: string
  /** 更新人 */
  updatedBy?: string
  /** 更新部门 */
  updatedDept?: string
  updatedAt: string
}

/**
 * 动态参数（已并入动态文案；类型与接口保留便于扩展）
 */
export interface IntelliSopDynamicParam {
  id: string
  name: string
  value: string
  description: string
  updatedAt: string
}

/** 素材库主区 Tab（含动态文案） */
export type MaterialLibraryTab = MaterialKind | 'phrase'

/** 正文动态文案占位：【文案标题】 */
export const INTELLI_SOP_PARAM_TOKEN_RE = /【([^】]+)】/g

/** 素材当前被哪些「启用中」的 SOP 模板引用 */
export interface IntelliSopMaterialActiveSopRef {
  sopId: string
  sopName: string
  /** 该 SOP 下是否仍有未生成任务（有则改素材会同步并提醒） */
  hasUngeneratedTasks?: boolean
}

export interface IntelliSopMaterialGroup {
  id: string
  name: string
  /** 可使用部门 id 列表 */
  deptIds: string[]
  deptNames?: string
}

export const INTELLI_MATERIAL_KIND_LABEL: Record<MaterialKind, string> = {
  text: '文本话术',
  image: '图片',
  video: '视频',
  file: '文件',
  voice: '语音'
}

/** 仅文本、图片支持指令编辑 / AI 处理 */
export function isMaterialAiEditable(kind: MaterialKind) {
  return kind === 'text' || kind === 'image'
}
export type SopDefStatus = 'enabled' | 'disabled'
export type TriggerKind = 'before_class' | 'fixed_time'

export type SopCampPhase = 'concept' | 'sales' | 'idle'

export interface IntelliSopMaterial {
  id: string
  kind: MaterialKind
  /** 素材标题（列表/选用展示） */
  title: string
  /** 兼容编排摘要 */
  name: string
  groupId: string
  groupName?: string
  /** 文本正文或图片 URL */
  content: string
  imagePath?: ImagePathKind
  /** 图片来源：上传底图 / AI 生成 */
  imageSource?: 'upload' | 'ai'
  /**
   * 素材来源：
   * manual=人工新增；ai-harness=由 AI 中台对话生成后回填、经人工确认入库
   */
  sourceType?: 'manual' | 'ai-harness'
  /** 来源为 AI 中台回填时记录的中台会话 id，便于回溯内容出处 */
  sourceSessionId?: string
  aigcLabeled?: boolean
  /** 更新人 */
  updatedBy?: string
  /** 更新部门 */
  updatedDept?: string
  updatedAt: string
  copiedFromId?: string
  status: MaterialEnableStatus
  /** 适用部门（多选；选上级覆盖下级；编辑权限按最高适用部门判定） */
  deptIds: string[]
  deptNames?: string
  complianceReviewed?: boolean
  /**
   * 发布前是否需要审核：
   * true → 执行 SOP 时需审核确认后发送；false → 到点直接发送
   */
  needReviewBeforeSend?: boolean
  /** 列表反查：当前启用 SOP 模板引用（历史/已禁用不计） */
  activeSopRefs?: IntelliSopMaterialActiveSopRef[]
  /** 语音素材适用性别（kind=voice 必填） */
  gender?: MaterialVoiceGender
  /** 图片素材：AI 改图参考图（多张；结果图仍在 content） */
  refImages?: string[]
}

export type SopSlotType = 'title' | 'body' | 'strategy' | 'market' | 'compliance' | 'image'

export interface SopTemplateSlotDef {
  key: string
  slotType: SopSlotType
  label: string
  materialTagRule: string
  variableKey: string
  locked: boolean
}

/** 模板执行配置：槽位+规则，不含当日具体内容 */
export interface SopTemplateExecConfig {
  generateTime: string
  remindTime: string
  applicableDateHint: string
  slots: SopTemplateSlotDef[]
  skipWhenAudienceEmpty: boolean
  skipWhenVariablesMissing: boolean
  allowManagerSkipToday: boolean
}

export interface AssembledSlotPreview {
  slotKey: string
  label: string
  fragmentId?: string
  fragmentName: string
  preview: string
  locked: boolean
  changed?: boolean
}

export const IMAGE_PATH_HINT: Record<ImagePathKind, string> = {
  edit: '上传品牌/产品原图 → 局部擦除/改字（IOPaint），直触客户首选，无产品水印',
  generate: '私有化 SD/Flux，内部预览；导出须带 AIGC 显式标识',
  api: '按张计费 API，无平台水印但须法务核对商用条款；直触需评估标识'
}

export interface IntelliSopDefinition {
  id: string
  name: string
  scene: string
  description: string
  status: SopDefStatus
  updatedAt: string
}

/** 编排发送位：可配置多条文本/图片，按序发出 */
export interface OrchestrationMaterialSlot {
  slotIndex: number
  kind: MaterialKind
  materialId: string
  materialName: string
}

export interface IntelliSopOrchestrationItem {
  id: string
  sopId: string
  sopName: string
  name: string
  /** 使用部门/销售组（模板实例维度） */
  deptName: string
  triggerKind: TriggerKind
  triggerDesc: string
  /** 草稿生成时刻（须不晚于提醒时刻） */
  generateTime: string
  remindTime: string
  audienceRule: string
  /** 本次发送文本条数 */
  textSendCount: number
  /** 本次发送图片条数 */
  imageSendCount: number
  materialSlots: OrchestrationMaterialSlot[]
  /** 列表摘要（首条或拼接） */
  textMaterialId: string
  textMaterialName: string
  imageMaterialId: string
  imageMaterialName: string
  enabled: boolean
}

/** 提醒时刻生成的策略执行任务（人工审核后发送） */
export interface IntelliSopExecutionTask {
  id: string
  sopId: string
  sopName: string
  orchestrationId: string
  orchestrationName: string
  groupName: string
  textMaterialId: string
  planTime: string
  sceneName: string
  classNames: string
  audienceSummary: string
  audienceTags: string[]
  copyDraft: string
  complianceLocked: string
  marketSnippet: string
  toneLabel: string
  imagePreview: string
  imagePath: ImagePathKind
  aigcLabeled: boolean
  status: ReviewStatus
  remindAt: string
  preGenAt: string
  marketReady: boolean
  /** 当日装配层 */
  draftDate?: string
  strategyTag?: string
  strategyTagOptions?: string[]
  assembledSlots?: AssembledSlotPreview[]
  revisionNote?: string
}

export interface IntelliSopExecutionReportRow {
  id: string
  groupName: string
  sopName: string
  orchestrationName: string
  execAt: string
  shouldSend: number
  actualSent: number
  failed: number
  failReason: string
  canResend: boolean
}

/** 模板执行层报表 · 汇总 */
export interface SopTemplateExecReportSummary {
  periodLabel: string
  draftGenSuccessRate: number
  remindReachRate: number
  reviewMinutesMedian: number
  sendSuccessRate: number
  skipRate: number
}

/** 模板执行层 · 按组/模板明细 */
export interface SopTemplateExecReportRow {
  id: string
  statDate: string
  groupName: string
  templateName: string
  draftsExpected: number
  draftsGenerated: number
  remindsDelivered: number
  remindsTarget: number
  reviewMinutesMedian: number
  sendsAttempted: number
  sendsSucceeded: number
  skippedCount: number
}

export interface SopSkipReasonRow {
  reason: string
  count: number
  ratio: number
}

/** 内容装配层报表 · 汇总 */
export interface SopAssemblyReportSummary {
  periodLabel: string
  firstPassRate: number
  avgRevisionCount: number
  draftsTotal: number
}

export interface SopRevisionTypeRow {
  type: string
  count: number
  ratio: number
}

export interface SopFragmentEffectRow {
  fragmentId: string
  fragmentName: string
  strategyTheme: string
  usageCount: number
  firstPassRate: number
}

export interface SopPhaseAssemblyRow {
  phase: SopCampPhase
  phaseLabel: string
  draftCount: number
  firstPassRate: number
  avgReviewMinutes: number
}

export interface SopReportDashboardData {
  templateExecSummary: SopTemplateExecReportSummary
  templateExecRows: SopTemplateExecReportRow[]
  skipReasons: SopSkipReasonRow[]
  assemblySummary: SopAssemblyReportSummary
  revisionTypes: SopRevisionTypeRow[]
  fragmentEffects: SopFragmentEffectRow[]
  phaseAssembly: SopPhaseAssemblyRow[]
}

export type SopWireLayout = 'materials' | 'scene' | 'instance' | 'send' | 'report'

export interface SopWireZone {
  label: string
  row: number
  col: number
  rowSpan?: number
  colSpan?: number
}

export interface SopProtoCard {
  key: string
  step: string
  title: string
  desc: string
  route: string
  layout: SopWireLayout
  zones: SopWireZone[]
}

export interface DashboardProtoItem {
  key: string
  title: string
  desc: string
  route: string
  priority: string
  zones: { label: string; height: number }[]
}

export const REVIEW_STATUS_LABEL: Record<ReviewStatus, string> = {
  pending: '待审核',
  preparing: '待准备',
  approved: '已通过',
  sent: '已发送',
  skipped: '已跳过'
}

export const IMAGE_PATH_LABEL: Record<ImagePathKind, string> = {
  edit: '原图处理',
  generate: '生成图片',
  api: '生成图片'
}

export const MATERIAL_ENABLE_LABEL: Record<MaterialEnableStatus, string> = {
  enabled: '启用',
  disabled: '禁用'
}

export const TRIGGER_KIND_LABEL: Record<TriggerKind, string> = {
  before_class: '开课前',
  fixed_time: '固定时刻'
}

export const SOP_DEF_STATUS_LABEL: Record<SopDefStatus, string> = {
  enabled: '启用',
  disabled: '停用'
}

/** @deprecated 旧全局编排，保留 mock 兼容 */
export interface IntelliSopOrchestrationConfig {
  triggerTime: string
  preGenMinutes: number
  requireMarket: boolean
  requireAudience: boolean
  defaultAudience: string
}

/** 句子式 SOP 模板：先建模板，再按天添加子任务 */
export type SopObjectRule = 'static' | 'dynamic'
export type SopSendMode = 'precise' | 'random_interval'
export type SopPlanStatus = 'running' | 'completed' | 'paused' | 'draft'

/** SOP 实例生命周期：未开始 / 进行中 / 已结束 / 已禁用 */
export type SopInstancePhase = 'not_started' | 'in_progress' | 'ended' | 'disabled'

/**
 * 报表「期次维度」的两个互斥区域
 * - in_progress：在期 SOP —— 只圈「未完期」＝已开始且未结束的期次，一期一行
 * - stock：库存 SOP —— 只圈「已完期」期次，客户归属按最近一次进班判断，一个 SOP 一行
 * 「未开始」的期次两个区域都不进，也不进任何模板的候选期次池。
 */
export type SopReportRegion = 'in_progress' | 'stock'

export const SOP_REPORT_REGION_LABEL: Record<SopReportRegion, string> = {
  in_progress: '在期 SOP',
  stock: '库存 SOP'
}

export const SOP_REPORT_REGION_HINT: Record<SopReportRegion, string> = {
  in_progress: '只圈「未完期」期次（已开始且未结束），每个期次的每个 SOP 各占一行。',
  stock:
    '只圈「已完期」期次（库存班），客户归属按最近一次进班判断；一个 SOP 一行，期次列展示模板圈定的期次。'
}

export type SopTaskRunStatus = 'normal' | 'abnormal' | 'pending' | 'cancelled'
export type SopContentKind = MaterialKind | 'voice'

export type TaskSendContentTab = 'text' | 'image' | 'video' | 'file' | 'voice'
/**
 * 单客户触达结果（互斥五态）
 * 目标数（生成时圈定） = 触达成功 + 触达失败 + 待发送 + 已失效 + 已取消。
 * - 非好友、已删好友、未登录等不再单列「已跳过」，一律归 failed，由 failReason 说明具体原因。
 * - 已失效：生成后、发送前 10 分钟冻结前，客户不再满足圈选条件（如进入新期次、期次状态变化、
 *   客户条件不再满足、被拉黑 / 删好友等），该客户不发送并标记为「已失效」，由 expiredReason 说明原因。
 * - 已取消：人工在「客户明细」批量取消发送（如圈错客户），取消后不再发送，
 *   由 cancelReason 说明取消原因；执行发送时已取消客户直接跳过。
 */
export type DeliveryStatus = 'success' | 'failed' | 'pending' | 'expired' | 'cancelled'

/**
 * 明细取消发送原因（必填）。
 * 用于「客户明细」批量取消发送：圈定后客户圈错时，人工取消该客户本次发送并留痕。
 */
export type SopRecipientCancelReason =
  | 'customer_mistake'
  | 'condition_changed'
  | 'manual_review'
  | 'customer_request'
  | 'other'

export const SOP_RECIPIENT_CANCEL_REASON_LABEL: Record<SopRecipientCancelReason, string> = {
  customer_mistake: '客户圈定错误（不该发）',
  condition_changed: '客户条件已变化，不再符合本次触达',
  manual_review: '人工复核后决定不发',
  customer_request: '客户主动要求不要发送',
  other: '其他原因'
}

export interface SopTemplateTaskContent {
  id: string
  kind: SopContentKind
  materialId?: string
  materialName: string
  preview: string
  /** 自定义内容完整正文/资源路径（审核页写入发送正文时优先使用） */
  rawContent?: string
  deleted?: boolean
  /** 来自素材库「是否审核」；任务内素材一致决定是否进待审核 */
  needReviewBeforeSend?: boolean
}

/** 发送任务里的一条待发内容；正文/图片由「问问小源」AI 助手确认后回填 */
export interface SopSendContentPiece {
  id: string
  order: number
  kind: SopContentKind
  name: string
  body: string
  media: string
  prompt: string
  /** 来自素材库引用时记录，用于去重 */
  materialId?: string
  /** 素材是否需审核（展示用） */
  needReviewBeforeSend?: boolean
  /** 图片素材是否由 AI 助手生成（展示「含 AIGC 标识」） */
  aigcLabeled?: boolean
}

/** 子任务开始时间基准 */
export type SopTaskTimeAnchor = 'plan_start' | 'course' | 'tag_time'

/** 计划开始基准下的计时方式 */
export type SopPlanTimeKind = 'day_clock' | 'offset_from_plan_start'

/** 打标签时间相对偏移单位（仅标签触发 + 任务日=触发当天） */
export type SopTagTimeOffsetUnit = 'second' | 'minute' | 'hour'

/** 课程时间基准点（第一/二节课开始或结束） */
export type SopCourseAnchorEvent = 'lesson_start' | 'lesson_end' | 'lesson2_start' | 'lesson2_end'

export interface SopTemplateTaskSchedule {
  anchor: SopTaskTimeAnchor
  /** anchor=plan_start */
  planTimeKind?: SopPlanTimeKind
  /** 第 N 天当日时刻 */
  clockTime?: string
  /** 相对计划起点（开营时刻）偏移分钟 */
  offsetMinutesFromPlan?: number
  /** anchor=course */
  courseEvent?: SopCourseAnchorEvent
  /** 相对课程锚点偏移分钟（负=之前） */
  courseOffsetMinutes?: number
  /** anchor=tag_time：相对打标签时刻，0=此刻 */
  tagTimeOffsetValue?: number
  tagTimeOffsetUnit?: SopTagTimeOffsetUnit
}

/** 子任务在模板客群上的追加条件（选填） */
export interface SopTaskAudienceExtra {
  enabled: boolean
  /** 条件组（组内或、组间且），与模板「按条件选择」一致 */
  conditionGroups?: SopAudienceConditionGroup[]
  /** @deprecated 由 conditionGroups 承接，加载时自动迁移 */
  filterRows?: SopAudienceFilterRow[]
  /** 预估触达（Mock） */
  estimatedReach?: number
}

/** 任务日内容审核默认 */
export type SopDayContentReviewDefault = 'required' | 'not_required'

/**
 * 子任务审核方式
 * - follow_day：跟随本日默认
 * - required / not_required：强制覆盖
 */
export type SopTaskContentReviewMode = 'follow_day' | 'required' | 'not_required'

export interface SopTemplateTask {
  id: string
  order: number
  name: string
  /** 解析后的调度 token（实例化用） */
  sendTime: string
  schedule: SopTemplateTaskSchedule
  contents: SopTemplateTaskContent[]
  /** 选填：在模板客户条件基础上追加筛选 */
  taskAudienceExtra?: SopTaskAudienceExtra
  /** 内容审核方式，默认 follow_day */
  contentReviewMode?: SopTaskContentReviewMode
}

/** 编排日时间锚点类型 */
export type SopDayAnchorType = 'plan_start_offset' | 'stage_lesson' | 'no_class' | 'no_class_index'

export interface SopTemplateDaySchedule {
  anchorType: SopDayAnchorType
  /** 相对模板「计划开始」日的偏移，0=当天 */
  planOffsetDays?: number
  /** 课程阶段名称（来自期型/课程类型规则） */
  courseStage?: string
  /** 阶段内第几节课（上课日序号） */
  lessonIndex?: number
  /** 无课日序号 N：第 N 个无课日 */
  noClassIndex?: number
}

export interface SopTemplateDay {
  dayIndex: number
  id?: string
  /** 任务日名称（弹窗录入） */
  name?: string
  schedule?: SopTemplateDaySchedule
  /** 本日内容审核默认，缺省为 required（需要审核） */
  contentReviewDefault?: SopDayContentReviewDefault
  tasks: SopTemplateTask[]
}

/** 计划开始基准：训练营进线起止；其他课程为开班 */
export type SopPlanStartBaseAnchor = 'inbound_start' | 'inbound_end' | 'class_open'

/**
 * 模板开始执行 / 触发方式：
 * - immediate：立即执行
 * - datetime：定时执行（指定日历日期时间）
 * - inbound_start / inbound_end：进线起止（训练营）
 * - class_open：开班时间（非训练营）
 * - tag_trigger：标签触发（打上所选任一标签即开始，多标签为或）
 */
export type SopPlanStartExecMode =
  | 'immediate'
  | 'datetime'
  | 'inbound_start'
  | 'inbound_end'
  | 'class_open'
  | 'tag_trigger'
  /** @deprecated 兼容旧值，归一为进线/开班锚点 */
  | 'scheduled'

/** 子任务内容生成提醒：每日固定时刻 或 相对发送时刻前移 */
export type SopTaskGenRemindMode = 'daily_fixed' | 'before_send'

/** 内容生成后提醒审核的角色 */
export type SopTaskGenRemindRole =
  | 'upgrade_leader'
  | 'upgrade_supervisor'
  | 'new_purchase_leader'
  | 'new_purchase_supervisor'
  | 'business_manager'
  | 'business_director'

export interface SopTaskGenRemindConfig {
  mode: SopTaskGenRemindMode
  /** mode=daily_fixed */
  dailyClock?: string
  /** mode=before_send */
  offsetUnit?: 'hour' | 'minute'
  offsetValue?: number
  remindRoles: SopTaskGenRemindRole[]
}

/**
 * 待审核任务 · 按「执行组」分派的审核人
 * 规则：一个任务一个执行组生成一条数据，由**该组主管**审核（小组不设主管，小组任务归一其所属组）；
 * 业务经理/业务总监作为上级**可代审**，谁先审谁生效，不覆盖组主管的默认审核权。
 */
export interface SopReviewAssignment {
  /** 执行组（适用部门） */
  groupName: string
  /** 该组对应的审核角色 */
  role: SopTaskGenRemindRole
  /** 审核角色名称 */
  roleLabel: string
  /** 默认审核人姓名（组主管） */
  reviewerName: string
  /** 审核人所在部门 */
  reviewerDeptName: string
  /** 审核人来源说明（含上级可代审名单） */
  sourceLabel: string
}

export type SopContentConfirmStatus = 'pending' | 'confirmed' | 'skipped' | 'not_required'
export type SopDailyConfirmStatus = 'pending' | 'partial' | 'done'

export type SopAudienceTargetMode = 'unified' | 'separate'
export type SopAudienceEntity = 'customer' | 'employee'
export type SopAudienceSelectMode = 'all' | 'segment' | 'condition' | 'precise'
export type SopFilterLogic = 'and' | 'or'
export type SopFilterOperator =
  | 'contains'
  | 'not_contains'
  | 'eq'
  | 'neq'
  | 'gt'
  | 'lt'
  | 'between'
  | 'gte'
  | 'lte'
export type SopLostReachPolicy = 'skip' | 'send'

/** 最近 N 分钟/小时/天 */
export type SopRecentWindowUnit = 'minute' | 'hour' | 'day'

export interface SopRecentWindow {
  value: number
  unit: SopRecentWindowUnit
}

/** 通话时长：比较单值 或 区间 */
export type SopCallDurationMode = 'compare' | 'range'

export interface SopAudienceFilterRow {
  id: string
  field: string
  operator: SopFilterOperator
  value: string
  /** 与同组下一条条件的关系（或/且）；组内最后一条忽略 */
  logicAfter?: SopFilterLogic
  /** 课程阶段：种草期 / 理念期 / 售卖期 */
  stage?: string
  /** 当前阶段第 N 节课 */
  lessonNo?: number
  /** 回复关键字，多项之间为「或」 */
  keywords?: string[]
  /** @deprecated 旧暗号判定时刻；私聊回复改为 recentWindow */
  checkSchedule?: SopTemplateTaskSchedule
  /** 作业情况：已做作业时的对错 */
  homeworkCorrect?: 'correct' | 'incorrect' | ''
  /** AI 行为动作 */
  aiAction?: string
  /** 最近时间窗（私聊回复 / AI行为 / 通话时长） */
  recentWindow?: SopRecentWindow
  /** 通话时长模式 */
  callDurationMode?: SopCallDurationMode
  /** 通话时长比较值（分钟） */
  durationMinutes?: number
  /** 通话时长区间（分钟） */
  durationMin?: number
  durationMax?: number
  /** 上次产品开通时间：单日期（晚于/早于） */
  dateValue?: string
  /** 上次产品开通时间：区间 [开始, 结束] */
  dateRange?: string[]
}

/** 条件组：组内条件为「或」，组与组之间为「且」 */
export interface SopAudienceConditionGroup {
  id: string
  conditions: SopAudienceFilterRow[]
}

/** 群发对象 / 客户条件筛选（句子式） */
export interface SopAudienceConfig {
  targetMode: SopAudienceTargetMode
  entity: SopAudienceEntity
  selectMode: SopAudienceSelectMode
  /** 按条件选择：条件组结构 */
  conditionGroups: SopAudienceConditionGroup[]
  /** @deprecated 仅用于旧数据迁移 */
  filterRows?: SopAudienceFilterRow[]
  lostReach: SopLostReachPolicy
  estimatedReach: number
}

export type SopTermScopeMode = 'all' | 'specified'

/** 期次状态：已完期（库存 SOP）/ 未完期（在期 SOP） */
export type SopTermCompletedState = 'completed' | 'in_progress'

/** 模板适用员工（含所属部门，用于领导可见与执行匹配） */
export interface SopTemplateScopeEmployee {
  id: string
  name: string
  deptId: string
  deptName: string
}

/** 模板适用：课程类型、期型、期次范围、适用部门 */
export interface SopTemplateScope {
  courseType: string
  /**
   * 适用期型展示文案（单选为自身；训练营多选为「开户期、社群期」）
   * 实际选项以 termTypes 为准
   */
  termType: string
  /** 适用期型；训练营可多选，其它课程仅一项 */
  termTypes: string[]
  termScopeMode: SopTermScopeMode
  termIds: string[]
  termScopeLabel?: string
  /**
   * 期次状态（三段联动第一段）：completed=已完期（库存 SOP）、in_progress=未完期（在期 SOP）。
   * 由该字段推导 isCompletedTerm，二者不可独立配置。
   */
  termCompletedState?: SopTermCompletedState
  /** 是否完期：是/否；由 termCompletedState 推导，保留以兼容历史数据 */
  isCompletedTerm?: 'yes' | 'no'
  /** 适用部门 id（department 模式下为配置入口，employee 模式下由员工反推） */
  deptIds: string[]
  deptNames?: string
  /** 适用范围模式：department=适用部门；employee=旧版适用员工，兼容历史数据 */
  scopeMode?: 'department' | 'employee'
  /** 适用员工 id（由适用部门派生，供执行匹配与领导可见性使用） */
  employeeIds: string[]
  /** 适用员工展示文案 */
  employeeLabels?: string
  /** 适用员工明细（含部门） */
  employees?: SopTemplateScopeEmployee[]
  /** 员工性别（选填，筛选/展示用） */
  employeeGender?: '' | MaterialVoiceGender
}

/** 私聊/标签 SOP 模板共用的「基本信息」字段 */
export type SopTemplateBasicInfoModel = {
  name: string
  audienceSummary: string
  audienceConfig: SopAudienceConfig
  scope: SopTemplateScope
  planStartExecMode?: SopPlanStartExecMode
  planStartDatetime?: string
  planStartOffsetDays: number
  planStartBaseAnchor: SopPlanStartBaseAnchor
  plannedStartHint: string
  taskGenRemind: SopTaskGenRemindConfig
  /**
   * 标签触发条件组：组内多标签为「或」，组与组之间为「且」
   * 需同时满足各组（且），组内命中任一标签（或）即该组成立
   */
  triggerTagGroups?: string[][]
  /** @deprecated 请用 triggerTagGroups；读取时会归一为一组 */
  triggerTags?: string[]
}

export interface IntelliSopTemplate extends SopTemplateBasicInfoModel {
  id: string
  /** 与期次名称拼接生成 SOP 实例名称 */
  instanceNameSuffix: string
  creator: string
  /** 最近更新人（列表展示） */
  updater?: string
  /** 执行配置层：槽位+时间规则（经理日常不接触） */
  execConfig: SopTemplateExecConfig
  objectRule: SopObjectRule
  sendMode: SopSendMode
  status: SopDefStatus
  dayCount: number
  taskCount: number
  updatedAt: string
  days: SopTemplateDay[]
  /**
   * 该模板是否已产生过任务（含历史实例上的任务）。
   * true 时编辑页锁定「课程类型 / 适用期型 / 期次状态 / 触发条件」四项——
   * 这几项一变会让已生成任务的归属期次与触发口径失效。
   */
  hasGeneratedTasks?: boolean
}

export interface IntelliSopPlanInstance {
  id: string
  templateId: string
  templateName: string
  planCode: string
  creator: string
  contentTags: string[]
  contentDeleted?: boolean
  managedAccountStatus: string
  /** 实例计划中的总任务数 */
  totalTasks: number
  /** 已生成并挂到实例上的任务数 */
  generatedTaskCount: number
  /** 无需审核任务数 */
  notRequiredTaskCount?: number
  /** 已审核（已确认或已跳过，不含无需审核）的任务数 */
  reviewedTaskCount: number
  /** 待审核子任务数 */
  pendingReviewTaskCount?: number
  /** 已执行子任务数 */
  executedTaskCount: number
  /** 待执行（已审核/无需审核、尚未发送）子任务数 */
  pendingExecuteTaskCount?: number
  /** 逾期待执行子任务数 */
  overduePendingTaskCount?: number
  /** 取消任务数 */
  cancelledTaskCount?: number
  /** 逾期执行子任务数 */
  overdueExecutedTaskCount?: number
  /** 未执行子任务数 */
  pendingTaskCount: number
  /** 已执行率（0–100） */
  executedRate: number
  audienceRule: string
  targetTotal: number
  successCount: number
  failCount: number
  /** 已失效客户数（生成后因不满足条件被移出发送、标记为已失效的客户） */
  expiredCount?: number
  /** 已取消客户数（人工在客户明细/待审核列表取消发送，取消后不发送） */
  cancelledCount?: number
  lostCount: number
  startAt: string
  /** 触发条件展示（具体时间或标签配置） */
  triggerConditionLabel?: string
  createdAt: string
  status: SopPlanStatus
  /** 实例状态（列表展示与筛选） */
  instancePhase: SopInstancePhase
  /** 禁用前状态，批量启用时恢复 */
  instancePhaseBeforeDisable?: SopInstancePhase
  /** 班级/期次 */
  termId?: string
  termName?: string
  /**
   * 本行所属报表区域（期次维度报表专用，由模板期次状态决定）：
   * - in_progress：在期 SOP，只圈「未完期」期次，一期一行
   * - stock：库存 SOP，只圈「已完期」期次，一个 SOP 一行，期次列展示指定期次
   * 两类互斥，由 derivePlanReportRegion() 单点推导，不在别处另算。
   */
  reportRegion?: SopReportRegion
  /**
   * 库存 SOP 行的期次集合：
   * 模板选「指定期次」时=所选期次；选「全部期次」时=该模板命中的全部已完期期次。
   * 期次列逗号分隔展示，气泡看全部。
   */
  termNameList?: string[]
  /** 该模板的期次范围模式，报表期次列文案依赖 */
  termScopeMode?: SopTermScopeMode
  /** 当前服务日（逐日确认内容） */
  serviceDate?: string
  dailyConfirmStatus?: SopDailyConfirmStatus
  /** 执行报表 · 班级阶段 */
  classPhase?: string
  /** 执行报表 · 服务员工 */
  staffName?: string
  /**
   * 适用部门（学员负责销售所属部门集合，多值用顿号拼接）
   * 一期可跨多部门
   */
  deptNames?: string
  /** 适用部门列表（筛选用） */
  deptNameList?: string[]
  /** 执行报表拆行：本行所负责的单个部门（学员销售所属） */
  deptScope?: string
  /** 已审核率 0–100 */
  reviewedRate?: number
  /** 未执行率 0–100 */
  unexecutedRate?: number
  overdueExecRate?: number
  overdueMissRate?: number
  reviewMinutesAvg?: number | null
  /** 发送覆盖率 0–100 */
  coverage?: number
  modifyRate?: number
  firstPassRate?: number
  sendFailRate?: number
  /** 发送成功客户率 0–100 */
  customerSuccessRate?: number
  /** 发送失败客户率 0–100 */
  customerFailRate?: number
  /** 发送失效客户率 0–100（动态复核期内标记已失效、不发送） */
  customerExpiredRate?: number
}

export interface IntelliSopPlanTaskRun {
  id: string
  planId: string
  dayIndex: number
  dayLabel: string
  taskId: string
  taskName: string
  scheduledAt: string
  endedAt: string
  status: SopTaskRunStatus
  managedAccountStatus: string
  targetTotal: number
  successCount: number
  failCount: number
  /** 已失效客户数（生成后、发送前 10 分钟冻结前被移除并标记失效的客户） */
  expiredCount?: number
  /** 已取消客户数（人工在明细批量取消发送，取消后不再发送） */
  cancelledCount?: number
  /** 子任务客户条件范围（模板客群 ± 本任务追加） */
  taskAudienceScope?: string
  serviceDate?: string
  contentGenRemindAt?: string
  contentConfirmStatus?: SopContentConfirmStatus
  /** 审核通过或跳过的时间 */
  reviewedAt?: string
  /** 审核后写回的发送内容；未审核时按模板内容现算 */
  sendContents?: SopSendContentPiece[]
  templateName?: string
  termName?: string
  /** 取消发送时间 */
  cancelledAt?: string
  /** 任务生成时算出的唯一归属期次（进入动态复核期，发送前 10 分钟冻结，仅作留痕） */
  lockedTermName?: string
  updatedAt?: string
  updater?: string
  /** 更新人所在部门；系统自动流转时为「系统」 */
  updaterDept?: string
  /** 聚合行预计算是否逾期（按子 run 判定） */
  isOverdue?: boolean
}

/** SOP 待审核发送列表行（按 SOP 模板 + 子任务 + 执行组唯一聚合，可含多期次） */
export interface IntelliSopSubTaskSendRow {
  id: string
  planId: string
  /** 聚合行覆盖的实例 planId */
  planIds?: string[]
  /** 聚合行覆盖的底层 taskRun id，审核写回用 */
  runIds?: string[]
  taskId?: string
  /** SOP 实例名称（期次 + 模板固定文案） */
  instanceName: string
  templateName: string
  /** 期次名称（多期次逗号拼接，便于筛选） */
  termName: string
  /** 适用期次列表 */
  termNames?: string[]
  /** 适用部门（学员负责销售所属，顿号拼接） */
  deptNames?: string
  /** 适用部门列表 */
  deptNameList?: string[]
  serviceDate: string
  dayLabel: string
  taskName: string
  taskAudienceScope: string
  contentGenRemindAt: string
  scheduledAt: string
  reviewedAt: string
  executedAt: string
  /** 取消发送时间 */
  cancelledAt?: string
  updatedAt?: string
  updater?: string
  /** 更新人所在部门 */
  updaterDept?: string
  sendContents: SopSendContentPiece[]
  contentConfirmStatus: SopContentConfirmStatus
  status: SopTaskRunStatus
  targetTotal: number
  successCount: number
  failCount: number
  /** 已失效客户数（生成后、发送前 10 分钟冻结前不再满足圈选条件的客户） */
  expiredCount?: number
  /** 已取消客户数（人工在客户明细批量取消发送，取消后不再发送） */
  cancelledCount?: number
  /** 聚合行预计算是否逾期（按子 run 判定） */
  isOverdue?: boolean
  /** 执行组（适用部门）· 一格一组一条数据 */
  execGroup?: string
  /** 审核人（按组对应角色向上逐级查找） */
  reviewAssignment?: SopReviewAssignment
  /** 生成时归属期次（生成后进入动态复核期，发送前 10 分钟冻结） */
  lockedTermName?: string
}

export interface IntelliSopRecipientDelivery {
  id: string
  planId: string
  taskRunId: string
  customerId: string
  /** 客户昵称 */
  customerName: string
  /** 归属期次（客户唯一归属期次，任务生成时随名单一起圈定，与任务挂靠期次一致） */
  termName?: string
  remarkName: string
  salesperson: string
  deptName: string
  managedAccount: string
  /** 客户手机号（列表隐藏中间 4 位，点击可直接调起外呼系统） */
  phone?: string
  status: DeliveryStatus
  failReason: string
  sentAt: string
  /** 已失效原因（status='expired' 时填写），如「归属期次已变更为 XX 期，不满足模板完期设定」 */
  expiredReason?: string
  /** 失效判定时间（status='expired' 时填写） */
  expiredAt?: string
  /** 取消原因（status='cancelled' 时填写）· 人工批量取消发送时必填 */
  cancelReason?: string
  /** 取消分类（status='cancelled' 时填写） */
  cancelReasonType?: SopRecipientCancelReason
  /** 取消时间（status='cancelled' 时填写） */
  cancelledAt?: string
  /** 取消操作人（status='cancelled' 时填写） */
  cancelledBy?: string
}

export const SOP_OBJECT_RULE_LABEL: Record<SopObjectRule, string> = {
  static: '静态（当前满足条件）',
  dynamic: '动态（开始前30分钟圈选）'
}

export const SOP_SEND_MODE_LABEL: Record<SopSendMode, string> = {
  precise: '时间点精确发送',
  random_interval: '时间段随机发送'
}

export const SOP_CONTENT_CONFIRM_STATUS_LABEL: Record<SopContentConfirmStatus, string> = {
  pending: '待确认',
  confirmed: '已确认',
  skipped: '已跳过',
  not_required: '无需审核'
}

export const SOP_PLAN_STATUS_LABEL: Record<SopPlanStatus, string> = {
  running: '进行中',
  completed: '已完成',
  paused: '已暂停',
  draft: '草稿'
}

export const SOP_INSTANCE_PHASE_LABEL: Record<SopInstancePhase, string> = {
  not_started: '未开始',
  in_progress: '进行中',
  ended: '已结束',
  disabled: '已禁用'
}

export const SOP_TASK_RUN_STATUS_LABEL: Record<SopTaskRunStatus, string> = {
  normal: '正常',
  abnormal: '异常',
  pending: '待执行',
  cancelled: '已取消'
}

export const DELIVERY_STATUS_LABEL: Record<DeliveryStatus, string> = {
  success: '触达成功',
  failed: '触达失败',
  pending: '待发送',
  expired: '已失效',
  cancelled: '已取消'
}

export const SOP_TASK_TIME_ANCHOR_LABEL: Record<SopTaskTimeAnchor, string> = {
  plan_start: '固定时间',
  course: '课程时间',
  tag_time: '打标签时间'
}

export const SOP_TAG_TIME_OFFSET_UNIT_LABEL: Record<SopTagTimeOffsetUnit, string> = {
  second: '秒',
  minute: '分',
  hour: '小时'
}

export const SOP_PLAN_TIME_KIND_LABEL: Record<SopPlanTimeKind, string> = {
  day_clock: '当日固定时刻',
  offset_from_plan_start: '相对计划起点'
}

export const SOP_COURSE_ANCHOR_LABEL: Record<SopCourseAnchorEvent, string> = {
  lesson_start: '第一节课开始时间',
  lesson_end: '第一节课结束时间',
  lesson2_start: '第二节课开始时间',
  lesson2_end: '第二节课结束时间'
}

export interface IntelliSopPlanDetailResult {
  plan: IntelliSopPlanInstance
  taskRuns: IntelliSopPlanTaskRun[]
  templateDays: SopTemplateDay[]
}

/**
 * 执行总览：相对计划发送时间的互斥落点
 * 不设「已跳过」：未发只有两种——逾期未发（overdue_unsent）与取消（cancelled，经理标记不发）。
 * 客群为 0 的任务不会生成，因此不存在「空客群跳过」这类落点。
 */
export type SopExecDisposition =
  | 'on_time'
  | 'pending'
  | 'overdue_sent'
  | 'overdue_unsent'
  | 'cancelled'

/** 取消原因：仅「经理标记不发」是真实原因 */
export type SopExecSkipReason = 'manager_skip'

export interface SopExecContentPiece {
  order: number
  kind: MaterialKind
  name: string
  body: string
}

/** 一条已生成的子任务事实，落点按计划发送时间事先判定 */
export interface SopExecTaskFact {
  id: string
  serviceDate: string
  termName: string
  phase: string
  staffName: string
  /** 所属部门（团队对比维度） */
  deptName: string
  plannedSendAt: string
  reviewedAt: string
  disposition: SopExecDisposition
  skipReason: SopExecSkipReason | ''
  shouldCount: number
  successCount: number
  failCount: number
  /** 已失效客户数（动态复核期内不再满足条件、标记已失效不发送） */
  expiredCount?: number
  modified: boolean
  /** 提醒到审核的分钟数；未审核为 -1 */
  reviewMinutes: number
  contents: SopExecContentPiece[]
  promptNote: string
  /** 任务本身无需内容审核 */
  reviewNotRequired?: boolean
}

export interface SopExecTermMeta {
  termName: string
  phase: string
  staffName: string
  totalTasks: number
}

export interface SopExecOverviewData {
  today: string
  yesterday: string
  terms: SopExecTermMeta[]
  tasks: SopExecTaskFact[]
}
