/** 业务配置 / 引擎 / 客户池 / 加微统计 共用类型 */

import { stageLessonRefLabel } from '@/views/engine-config/intent-layer/intent-layer-stage-lesson'
import { volcanoOptionLabel as resolveVolcanoOptionLabel } from '@/views/engine-config/intent-layer/intent-layer-volcano-mock'

export interface CourseTypeItem {
  id: number
  name: string
  classDays: number
  updateTime: string
}

export interface ClassManageItem {
  id: number
  name: string
  courseType: string
  courseTypeId: number
  enrollStartTime: string
  startTime: string
  endTime: string
  createTime: string
}

export type SopStatus = 'enabled' | 'disabled'

export interface SopItem {
  id: number
  name: string
  description: string
  type: '班服SOP'
  /** 课程类型：训练营 / 实战掘金 / 策略解盘 / 量化掘金 */
  courseType: string
  deptIds: string[]
  deptNames: string[]
  status: SopStatus
  createTime: string
  hasLeadData: boolean
  /** 是否被阶段配置引用 */
  referencedByStage?: boolean
}

export const SOP_COURSE_TYPES = ['训练营', '实战掘金', '策略解盘', '量化掘金'] as const

/** 阶段时间规则：此刻 / 前·后 N 天某时 / 中某时 */
export type TimeRuleMode = 'now' | 'before' | 'after' | 'at'

export interface StageTimeRule {
  anchor: string
  mode: TimeRuleMode
  days?: number
  time?: string
}

export interface StageItem {
  id: number
  name: string
  sopId: number
  sopName: string
  courseType: string
  startRule: string
  endRule: string
  startConfig: StageTimeRule
  endConfig: StageTimeRule
  createTime: string
  hasIntentLayer: boolean
}

export type YesNo = 'yes' | 'no' | ''

export interface IntentCondition {
  openedAccount: YesNo
  bubbleCountOp: 'gte' | 'lte' | 'eq' | ''
  bubbleCount?: number
  continuousBubbleDays?: number
  watchedPreview: YesNo
  installedBlueDisk: YesNo
  claimedIndicator: YesNo
  ordered: YesNo
  /** 第N天看课（分钟，≥） */
  day1WatchMin?: number
  fundAmountOp: 'gte' | 'lte' | 'eq' | ''
  fundAmountLevel?: string
  /** AI 捕捉行为动作（可多条） */
  aiCaptureActions?: string[]
  /** 课前约课：开课日期前是否有约课 */
  preClassBooking?: boolean
  /** 约课状态：第 N 天上课约课，1~5 */
  bookingDays?: number[]
  /** 表达认可（与 AI 日志联动） */
  expressRecognition?: boolean
  /** 高精尖理念认可（与 AI 日志联动） */
  highPrecisionRecognition?: boolean
  /** 量化理念认可（与 AI 日志联动） */
  quantRecognition?: boolean
}

/** 意向分层规则行（条件组内单条） */
export interface IntentRuleRow {
  id: string
  metricKey: string
  operator: string
  value: string | number | boolean | string[] | number[]
  /** 约课/作业/看课等：一级阶段第几天课，如 seedling:3 */
  stageLessonRef?: string
  /** 火山问卷：问卷 / 题目 / 选项 */
  volcanoQuestionnaireId?: string
  volcanoQuestionId?: string
  volcanoOptionId?: string
}

/** 意向分层条件组：组内 OR，组间 AND */
export interface IntentConditionGroup {
  id: string
  rules: IntentRuleRow[]
}

export interface IntentLayerItem {
  id: number
  sort: number
  tagName: string
  sopId: number
  sopName: string
  stageId?: number
  stageName?: string
  color: string
  /** 意向标签备注 */
  remark?: string
  status: SopStatus
  conditions: IntentCondition
  /** 可视化条件组（优先于扁平 conditions 编辑） */
  conditionGroups?: IntentConditionGroup[]
  conditionsSummary: string
  createTime: string
}

export interface FieldEngineItem {
  id: number
  fieldName: string
  apiName: string
  showInList: boolean
  showInQuery: boolean
  sort: number
  fixed?: boolean
  /** 适用部门 ID，空表示全部门 */
  deptIds?: string[]
}

export type FriendStatus = 'added' | 'never' | 'deleted'

export const WECOM_ADD_STATUS_LABEL: Record<FriendStatus, string> = {
  added: '已加微',
  never: '未加微',
  deleted: '已删微'
}
export type PoolTab = 'all' | 'current' | 'month' | 'stock'

export interface CustomerPoolItem {
  id: number
  /** CRM 客户 ID（企微画像、详情跳转等业务主键） */
  customerId: number
  customerNickname: string
  wecomNickname: string
  customerName: string
  mobile: string
  className: string
  courseType: string
  customerGrade: string
  intentTag: string
  /** 线索标签（兼容旧字段，展示侧优先用 behaviorTags） */
  clueTags: string
  /** 行为自动标签名列表（按筛选期次过滤后附带） */
  behaviorTags?: string[]
  bubbleCount: number
  continuousBubble: number
  watchedPreview: boolean
  installedBlueDisk: boolean
  claimedIndicator: boolean
  ordered: boolean
  openedAccount: boolean
  fundAmount: string
  serviceSales: string
  friendStatus: FriendStatus
  /** 新购等级（实验组白名单客户，如 新购S）；非实验组为空 */
  newPurchaseLevel?: string
  /** 客户分析（SHAP 文案） */
  customerAnalysis?: string
  sopName: string
  deptName: string
  /** 客户所属分层 Tab（不含 all） */
  tab: Exclude<PoolTab, 'all'>
  endDate: string
}

export interface FollowLessonItem {
  dayLabel: string
  date: string
  links: Array<'微' | '微+手' | '手'>
  bookStatus: 'success' | 'fail' | ''
}

export interface UpgradeWechatStatRow {
  id: string
  deptName: string
  employeeName?: string
  className: string
  resourceCount: number
  wecomFriendCount: number
  beforeFriendCount: number
  needAddCount: number
  afterNewFriendCount: number
  afterSuccessAddCount: number
  deleteCount: number
  deleteRate: string
  afterSuccessRate: string
  pushReachCount: number
  pushSuccessCount: number
  pushSuccessRate: string
  push1hCount: number
  push2hCount: number
  pushSameDayCount: number
  push24hCount: number
  push1hRate: string
  push2hRate: string
  pushSameDayRate: string
  push24hRate: string
  manualSuccessCount: number
  manualSuccessRate: string
  neverAddCount: number
  neverAddRate: string
}

export interface PageResult<T> {
  list: T[]
  total: number
}

export function formatTimeRule(rule: StageTimeRule): string {
  if (!rule?.anchor) return ''
  if (rule.mode === 'now') return `${rule.anchor}-此刻`
  if (rule.mode === 'at') return `${rule.anchor}-中 ${rule.time || '00:00'}`
  const prefix = rule.mode === 'before' ? '前' : '后'
  return `${rule.anchor}-${prefix}${rule.days ?? 0}天 ${rule.time || '00:00'}`
}

export function summarizeIntentConditions(c: IntentCondition): string {
  const parts: string[] = []
  if (c.openedAccount) parts.push(`开户=${c.openedAccount === 'yes' ? '是' : '否'}`)
  if (c.bubbleCountOp && c.bubbleCount !== undefined) {
    const op = { gte: '≥', lte: '≤', eq: '=' }[c.bubbleCountOp]
    parts.push(`累计冒泡${op}${c.bubbleCount}`)
  }
  if (c.continuousBubbleDays !== undefined && c.continuousBubbleDays !== null) {
    parts.push(`连续冒泡≥${c.continuousBubbleDays}天`)
  }
  if (c.watchedPreview) parts.push(`看先导=${c.watchedPreview === 'yes' ? '是' : '否'}`)
  if (c.installedBlueDisk) parts.push(`安蓝盘=${c.installedBlueDisk === 'yes' ? '是' : '否'}`)
  if (c.claimedIndicator) parts.push(`领指标=${c.claimedIndicator === 'yes' ? '是' : '否'}`)
  if (c.ordered) parts.push(`下单=${c.ordered === 'yes' ? '是' : '否'}`)
  if (c.day1WatchMin !== undefined && c.day1WatchMin !== null) {
    parts.push(`第1天看课≥${c.day1WatchMin}min`)
  }
  if (c.fundAmountOp && c.fundAmountLevel) {
    const op = { gte: '≥', lte: '≤', eq: '=' }[c.fundAmountOp]
    parts.push(`资金量${op}${c.fundAmountLevel}`)
  }
  if (c.aiCaptureActions?.length) {
    parts.push(`AI行为=${c.aiCaptureActions.filter(Boolean).join(',')}`)
  }
  if (c.preClassBooking) parts.push('课前约课=是')
  if (c.bookingDays?.length) {
    parts.push(`约课状态=${c.bookingDays.map((d) => `第${d}天`).join(',')}`)
  }
  if (c.expressRecognition) parts.push('表达认可')
  if (c.highPrecisionRecognition) parts.push('高精尖理念认可')
  if (c.quantRecognition) parts.push('量化理念认可')
  return parts.join('；') || '未配置条件'
}

const METRIC_SUMMARY_LABEL: Record<string, string> = {
  openedAccount: '开户',
  platformDays: '平台使用天数',
  fundAmount: '资金量',
  dailyBubble: '每日冒泡',
  bubbleCount: '累计冒泡',
  continuousBubbleDays: '连续冒泡天数',
  preClassBooking: '课前约课',
  bookingDays: '约课天数',
  bookingStatus: '约课状态',
  volcanoSurvey: '火山问卷',
  aiCapture: 'AI行为',
  aiCaptureCount: 'AI捕捉次数',
  watchedPreview: '看先导',
  installedBlueDisk: '安装软件',
  claimedIndicator: '领指标',
  day1WatchMin: '看课',
  watchDurationMin: '看课时长',
  watchPercent: '看课百分比',
  homeworkStatus: '作业情况',
  classHomeworkStatus: '班服作业',
  classWatchStatus: '班服看课',
  avgWatch: '平均观看时长',
  strategyCollect: '策略收藏',
  strategyExec: '策略执行',
  continuousListen: '持续听课',
  winStatus: '中奖情况',
  leadClaimCount: '线索领取次数',
  overallListenRate: '整体听课率',
  quoteStatus: '报价情况',
  payStatus: '支付情况',
  mgmtConceptStatus: '管理概念',
  unpaidCategory: '未支付类别',
  productRecognition: '认可产品',
  ordered: '下单',
  callDuration: '累计通话时长',
  expressRecognition: '表达认可',
  highPrecisionRecognition: '高精尖理念认可',
  quantRecognition: '量化理念认可'
}

function formatRuleSummary(rule: IntentRuleRow): string {
  const label = METRIC_SUMMARY_LABEL[rule.metricKey] || rule.metricKey
  const opMap: Record<string, string> = { gte: '≥', lte: '≤', eq: '=', in: '包含' }
  const op = opMap[rule.operator] || rule.operator
  const stagePrefix = rule.stageLessonRef
    ? `[${stageLessonRefLabel(rule.stageLessonRef)}] `
    : ''
  if (rule.metricKey === 'volcanoSurvey') {
    const opt = rule.volcanoOptionId
      ? resolveVolcanoOptionLabel(
          rule.volcanoQuestionnaireId,
          rule.volcanoQuestionId,
          rule.volcanoOptionId
        )
      : ''
    return `${label}${opt ? `=${opt}` : ''}`
  }
  if (rule.metricKey === 'bookingDays' && Array.isArray(rule.value)) {
    return `${stagePrefix}${label}${op}${rule.value.map((d) => `第${d}天`).join(',')}`
  }
  if (Array.isArray(rule.value)) {
    return `${stagePrefix}${label}${op}${rule.value.filter(Boolean).join(',')}`
  }
  if (rule.value === 'yes' || rule.value === true) return `${stagePrefix}${label}=是`
  if (rule.value === 'no' || rule.value === false) return `${stagePrefix}${label}=否`
  if (rule.metricKey === 'day1WatchMin' || rule.metricKey === 'watchDurationMin') {
    return `${stagePrefix}${label}${op}${rule.value}min`
  }
  if (rule.metricKey === 'watchPercent' || rule.metricKey === 'overallListenRate') {
    return `${stagePrefix}${label}${op}${rule.value}%`
  }
  return `${stagePrefix}${label}${op}${rule.value}`
}

/** 按条件组生成摘要：组内「或」、组间「且」 */
export function summarizeConditionGroups(groups?: IntentConditionGroup[]): string {
  if (!groups?.length) return ''
  const groupTexts = groups
    .map((g) => g.rules.map(formatRuleSummary).filter(Boolean))
    .filter((parts) => parts.length)
    .map((parts) => (parts.length === 1 ? parts[0] : `(${parts.join(' 或 ')})`))
  if (!groupTexts.length) return ''
  return groupTexts.join(' 且 ')
}

export const NEW_PURCHASE_ANCHORS = [
  '进线开始时间',
  '直播第1天',
  '直播第2天',
  '直播第3天',
  '直播第4天',
  '直播第5天',
  '直播第6天',
  '直播第7天'
]

export const UPGRADE_ANCHORS = ['售卖起始时间（实际）', '理念期第1节课', '售卖期第1节课', '售卖期最后1节课']

export const INTENT_TAG_OPTIONS = [
  '超S+',
  'A1',
  'A',
  'C',
  'SSS+',
  '意向强烈',
  '有意向',
  '观望',
  '低意向',
  '无意向'
]

export function emptyIntentCondition(): IntentCondition {
  return {
    openedAccount: '',
    bubbleCountOp: '',
    bubbleCount: undefined,
    continuousBubbleDays: undefined,
    watchedPreview: '',
    installedBlueDisk: '',
    claimedIndicator: '',
    ordered: '',
    day1WatchMin: undefined,
    fundAmountOp: '',
    fundAmountLevel: undefined,
    aiCaptureActions: [],
    preClassBooking: false,
    bookingDays: [],
    expressRecognition: false,
    highPrecisionRecognition: false,
    quantRecognition: false
  }
}

/** 复制分层条件（深拷贝数组字段，兼容旧数据缺省） */
export function cloneIntentCondition(source?: IntentCondition | null): IntentCondition {
  const base = emptyIntentCondition()
  if (!source) return base
  return {
    ...base,
    ...source,
    aiCaptureActions: [...(source.aiCaptureActions || [])],
    bookingDays: [...(source.bookingDays || [])]
  }
}
