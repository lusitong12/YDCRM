/** 推企微码策略 / 推码统计 / 一键加微 */

export type StrategyStatus = 'enabled' | 'disabled'
export type RuleType =
  | 'repurchase_preassign'
  | 'upgrade_sales'
  | 'auto_cs'
  | 'manual_sales'

export type TriggerMode = 'preassign_upload' | 'on_assign'
export type PlanTimeType = 'after_trigger' | 'fixed_time'
export type QrTemplateType = 'default' | 'custom'
export type SendStatus = 'pending' | 'success' | 'failed'
export type FailReason =
  | 'not_friend'
  | 'not_login'
  | 'receiver_id_error'
  | 'other'
  | ''

export interface PushPlanRow {
  id: string
  timeType: PlanTimeType
  /** 触发后分钟（after_trigger） */
  afterMinutes?: number
  /** 第 N 天（fixed_time） */
  dayN?: number
  /** HH:mm */
  clock?: string
  content: string
}

export interface QrTemplateConfig {
  type: QrTemplateType
  showAvatar: boolean
  showName: boolean
  showCompany: boolean
  showTitle: boolean
  showWecomBadge: boolean
  showGuide: boolean
  guideText: string
  bgUrl?: string
}

export interface WecomPushStrategy {
  id: number
  name: string
  status: StrategyStatus
  ruleType: RuleType
  triggerMode: TriggerMode
  plans: PushPlanRow[]
  qrTemplate: QrTemplateConfig
  remark: string
  referenced: boolean
  createTime: string
  updateBy: string
  updateTime: string
}

export interface IntervalConfig {
  minSeconds: number
  maxSeconds: number
}

export interface PushBatchStat {
  id: number
  triggerTime: string
  ruleType: RuleType
  strategyName: string
  assignRuleName: string
  pushTotal: number
  taskTotal: number
  sentTotal: number
  successCount: number
  failCount: number
  notFriendCount: number
  notLoginCount: number
  receiverErrorCount: number
  otherFailCount: number
}

export interface PushTaskDetail {
  id: number
  batchId: number
  taskNo: number
  triggerTime: string
  customerNo: string
  receiverCrmId: string
  senderCorpName: string
  senderCorpId: string
  senderWecomId: string
  receiverCorpName: string
  receiverCorpId: string
  receiverWecomId: string
  sendStatus: SendStatus
  failReason: FailReason
  createTime: string
  sendTime: string
}

export interface UpgradeReassignRule {
  id: number
  name: string
  productName: string
  status: StrategyStatus
  pushStrategyId?: number
  pushStrategyName?: string
  updateBy: string
  updateTime: string
}

export interface CsPollingPlan {
  id: number
  name: string
  status: StrategyStatus
  pushStrategyId?: number
  pushStrategyName?: string
  updateBy: string
  updateTime: string
}

export interface CustomerBrief {
  id: number
  name: string
  customerNo: string
  phones: string[]
  wecomNickname: string
  salesId: string
  salesName: string
  deptName: string
  isFriend: boolean
  addSource: string
  addTime: string
}

export interface OneClickAddRecord {
  id: number
  customerId: number
  deptName: string
  employeeName: string
  corpName: string
  wecomAccount: string
  customerAccount: string
  wecomNickname: string
  verifyMsg: string
  channel: string
  sendTime: string
}

export interface SalesWecomAccount {
  id: string
  salesId: string
  label: string
  todayCount: number
  loggedIn: boolean
}

export const RULE_TYPE_LABEL: Record<RuleType, string> = {
  repurchase_preassign: '新购再转预分配',
  upgrade_sales: '升级再分配销售',
  auto_cs: '自动分配客服',
  manual_sales: '手动分配销售'
}

export const STATUS_LABEL: Record<StrategyStatus, string> = {
  enabled: '启用',
  disabled: '禁用'
}

export const SEND_STATUS_LABEL: Record<SendStatus, string> = {
  pending: '未发送',
  success: '发送成功',
  failed: '发送失败'
}

export const FAIL_REASON_LABEL: Record<Exclude<FailReason, ''>, string> = {
  not_friend: '原员工与客户非好友关系',
  not_login: '原员工企微账号Id未登录句子',
  receiver_id_error: '接收人企微账号Id错误',
  other: '联系技术进行分析'
}

export const COPY_VARS = [
  { key: '客户企微昵称', hideOnPreassign: false },
  { key: '客户姓名', hideOnPreassign: false },
  { key: '推送对象姓名', hideOnPreassign: false },
  { key: '产品名称', hideOnPreassign: true },
  { key: '版本名称', hideOnPreassign: true }
]

export function emptyPlan(): PushPlanRow {
  return {
    id: `p_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timeType: 'after_trigger',
    afterMinutes: 0,
    content: ''
  }
}

export function defaultQrTemplate(): QrTemplateConfig {
  return {
    type: 'default',
    showAvatar: true,
    showName: true,
    showCompany: true,
    showTitle: true,
    showWecomBadge: true,
    showGuide: true,
    guideText: '长按识别二维码添加专属顾问'
  }
}
