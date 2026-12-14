/** 客响报表统计类型定义 */

/** 筛选公共参数 */
export interface KexiangFilterQuery {
  deptId?: string | number | null
  employeeName?: string
  periodName?: string
  dateStart?: string
  dateEnd?: string
  timeType?: 'today' | 'week' | 'month' | '7d' | '30d' | 'custom'
}

/** 字典项 */
export interface KexiangDictItem {
  id: string
  name: string
}

/** 客户回复明细 - 核心指标 */
export interface CustomerReplyMetrics {
  totalResourceCount: number
  /** 咨询客户数：筛选条件下发起过咨询的去重客户，作比率分母 */
  consultCustomerCount: number
  pendingCustomerCount: number
  timeoutCustomerCount: number
  timeoutRate: string
  repliedCustomerCount: number
  replyRate: string
  avgResponseDuration: string
  noNeedReplyCount: number
  lastUpdateTime: string
}

/** 待处理（客户维度） */
export interface PendingCustomerItem {
  id: number
  customerId: string
  customerName: string
  customerNickname: string
  customerGrade: string
  messagePreview: string
  waitMinutes: number
  sendTime: string
  timeoutStatus: 'timedOut' | 'normal'
  serviceDept: string
  serviceDeptId: string
  serviceEmployee: string
  serviceEmployeeId: string
  periodName: string
}

/** 待回复消息 */
export interface PendingMessageItem {
  id: number
  content: string
  sendTime: string
}

/** 超时已处理（消息维度） */
export interface HandledMessageItem {
  id: number
  customerId: string
  customerName: string
  customerNickname: string
  messageContent: string
  waitMinutes: number
  sendTime: string
  replyStatus: 'wecom' | 'outbound' | 'noNeed'
  handleRemark: string
  serviceEmployee: string
  serviceDept: string
  periodName: string
}

/** 处理请求 */
export interface HandlePendingPayload {
  ids: number[]
  handleStatus: 'noNeed'
  handleTime: string
  handleRemark: string
}

/** 分页结果 */
export interface KexiangPageResult<T> {
  list: T[]
  total: number
  lastUpdateTime: string
}

/** 员工回复统计维度 */
export type EmployeeStatDimension = 'dept' | 'group' | 'team' | 'employee'

/** 员工回复统计 - 指标 */
export interface EmployeeReplyMetrics extends CustomerReplyMetrics {
  timeoutEmployeeCount: number
  timeoutEmployeeRate: string
  urgeRate: string
}

/** 员工回复统计 - 列表行 */
export interface EmployeeStatRow {
  id: string
  name: string
  deptPath: string
  employeeId?: string
  deptId?: string
  totalResourceCount: number
  consultCustomerCount: number
  pendingCustomerCount: number
  timeoutCustomerCount: number
  repliedCustomerCount: number
  avgResponseDuration: string
  avgResponseMinutes: number
  noNeedReplyCount: number
  timeoutRate: string
  replyRate: string
  urgeRate: string
  canUrge: boolean
}

/** 趋势分析图表点 */
export interface TrendPoint {
  date: string
  replyRate: number
  timeoutRate: number
  shouldReplyCount: number
  repliedCount: number
}

/** 超时分布项 */
export interface TimeoutDistItem {
  name: string
  value: number
  ratio: number
}

/** 催办效果 */
export interface UrgeEffectItem {
  name: string
  beforeRate: number
  afterRate: number
}

/** 排行榜项 */
export interface RankItem {
  rank: number
  name: string
  value: number
  avg: number
  diff: number
  isCurrent: boolean
}
