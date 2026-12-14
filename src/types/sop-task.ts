/** SOP 待办任务 / 任务监管 / 开户池 共用类型 */

export type PoolTab = 'all' | 'current' | 'month' | 'stock'

export type SopTaskStatus = 'pending' | 'completed' | 'cancelled'

export type SopTaskEndMode = 'manual' | 'system'

export interface SopTaskItem {
  id: number
  customerId: number
  customerNickname: string
  customerName: string
  wechatNickname: string
  mobile: string
  customerLevel: string
  className: string
  classCreatedAt: string
  courseType: string
  tab: Exclude<PoolTab, 'all'>
  taskName: string
  status: SopTaskStatus
  overdue: boolean
  overdueTime: string
  startTime: string
  endTime: string
  waitMinutes: number | null
  triggerConditions: string
  endMode: SopTaskEndMode | ''
  endReason: string
  serviceDept: string
  serviceSales: string
  serviceSalesId: number
  sopName: string
  stageName: string
  nodeName: string
  nodeOrder: number
  nodeStarted: boolean
  sopStartTime: string
  sopEndTime: string
  isManual: boolean
  hasAlert: boolean
}

export interface TodoCustomerRow {
  customerId: number
  customerNickname: string
  customerName: string
  wechatNickname: string
  mobile: string
  customerLevel: string
  className: string
  serviceDept: string
  serviceSales: string
  tab: Exclude<PoolTab, 'all'>
  pendingCount: number
  overdueCount: number
  hasPending: boolean
  hasOverdue: boolean
  allCompleted: boolean
  taskNames: string[]
  taskStartTimes: string[]
  hasAlert: boolean
  sopName: string
  nodeName: string
}

export interface TodoNodeStat {
  nodeName: string
  nodeOrder: number
  nodeStarted: boolean
  pendingCustomerCount: number
  alertCustomerCount: number
  completedCustomerCount: number
  totalCustomerCount: number
}

export interface OrgTreeNode {
  id: string
  name: string
  level: 'dept' | 'big_group' | 'group' | 'employee'
  salesId?: number
  children?: OrgTreeNode[]
}

export interface SuperviseMetricBlock {
  taskCount: number
  unfinishedCount: number
  unfinishedRate: number
  overdueTaskCount: number
  customerCount: number
  unfinishedCustomerCount: number
  unfinishedCustomerRate: number
  overdueCustomerCount: number
}

export interface SuperviseTaskTypeStat extends SuperviseMetricBlock {
  taskName: string
}

export interface SuperviseTeamRow {
  id: string
  level: OrgTreeNode['level']
  name: string
  salesId?: number
  classNames: string[]
  total: SuperviseMetricBlock
  byTask: SuperviseTaskTypeStat[]
}

export interface SuperviseStaffRow {
  id: string
  className: string
  classCreatedAt: string
  salesName: string
  salesId: number
  deptName: string
  total: SuperviseMetricBlock
  byTask: SuperviseTaskTypeStat[]
}

export type AccountOpenStage =
  | 'not_opened'
  | 'opening'
  | 'opened'
  | 'deposit'
  | 'ptrade'
  | 'closing'
  | 'closed'

export type AccountUserType = 'auto' | 'intent_auto' | 'non_auto' | 'normal'

export interface AccountOpenCustomer {
  id: number
  customerId: number
  customerNickname: string
  customerName: string
  wechatNickname: string
  mobile: string
  tab: Exclude<PoolTab, 'all'>
  className: string
  stage: AccountOpenStage
  stageReason: string
  userType: AccountUserType
  ptradeTime: string
  fundAmount: string
  education: string
  age: number
  orderSales: string
  orderDept: string
  orderTime: string
  openNotifyOn: boolean
  strategyClickTime: string
  notifyOpenTime: string
}

export interface AccountOpenRecord {
  id: number
  customerId: number
  followTime: string
  stage: AccountOpenStage
  ptradeTime: string
  stageReason: string
  remark: string
  follower: string
  followDept: string
}

export interface WecomSyncLog {
  id: number
  customerId: number
  action: string
  /** 企微路径 */
  wecomPath: string
  /** 原企微标识 */
  beforeValue: string
  /** 同步后企微标识 */
  afterValue: string
  /** 应同步企微标识 */
  expectedValue?: string
  /** 是否截取 */
  truncated?: boolean
  serviceDept: string
  serviceSales: string
  /** 标签更新时间 */
  updateTime: string
}

export interface FavoriteStrategy {
  id: number
  customerId: number
  strategyName: string
  favoriteTime: string
  return30d: number
  return60d: number
}

export const TASK_STATUS_LABEL: Record<SopTaskStatus, string> = {
  pending: '待办中',
  completed: '已完成',
  cancelled: '已取消'
}

export const ACCOUNT_STAGE_LABEL: Record<AccountOpenStage, string> = {
  not_opened: '未开户',
  opening: '开户中',
  opened: '已开户',
  deposit: '入金',
  ptrade: '已开通PTrade',
  closing: '销户中',
  closed: '已销户'
}

export const ACCOUNT_USER_TYPE_LABEL: Record<AccountUserType, string> = {
  auto: '“自动化”用户',
  intent_auto: '意向“自动化”用户',
  non_auto: '“非自动化”用户',
  normal: '“普通”用户'
}

export const NOT_OPENED_REASONS = [
  '满三户需销户',
  '满三户销户中',
  '风测未通过',
  '超 70 岁',
  '客户主观不愿意开户',
  '其他'
]

export const DEPOSIT_REASONS = ['银行卡未激活', '银行卡限额', '其他']
