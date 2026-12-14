/** 销售数据中心 · 个人/领导仪表盘（业务地图） */

export type DashboardPeriod = 'today' | '7d' | '14d'

export type OrgDimension = 'dept' | 'group' | 'team' | 'staff'

export interface DashboardPeriodOption {
  id: string
  name: string
}

export interface DashboardKpiItem {
  key: string
  label: string
  value: string
  sub?: string
  tip?: string
  warn?: boolean
  /** 点击下钻路径，可带 query */
  link?: string
}

/** 开户统计专区（领导关注的周期指标） */
export interface AccountOpenDashboardBlock {
  reportLink: string
  periodLabel: string
  items: DashboardKpiItem[]
}

export interface TrendPoint {
  date: string
  follow: number
  bubble: number
  attend: number
  deal: number
}

export interface OrgCompareItem {
  key: string
  label: string
  selfValue: number
  teamAvg: number
  deptAvg: number
  shareInTeam: string
  belowAvg: boolean
}

export interface CourseSummaryRow {
  termId: number
  termName: string
  previewRate: string
  attendRate: string
  homeworkRate: string
  openAccountRate: string
  headcount: number
}

export type RiskReason =
  | '未到课高意向'
  | '待办未完成'
  | '客响超时'
  | '临近开户未入金'
  | '连续冒泡未跟进'

export interface RiskCustomerRow {
  customerId: string
  nickname: string
  ownerName: string
  layer: string
  reason: RiskReason
  lastAction: string
  lastActionTime: string
}

/** 待推进 / 重点商机明细（可下钻） */
export interface DetailCustomerRow {
  customerId: string
  nickname: string
  layer: string
  stage: string
  source: string
  ownerName: string
  nextFollowTime: string
  amount?: string
}

export type BehaviorEventType =
  | '加微'
  | '跟进'
  | '冒泡'
  | '约课'
  | '到课'
  | '报价'
  | '作业'
  | '开户'
  | '成交'
  | '客响超时'
  | '预习'
  | '回看'

/** 周期环比 / 团队对比用的转化指标点 */
export interface ConvertComparePoint {
  key: string
  label: string
  current: number
  previous: number
  selfValue: number
  teamAvg: number
}

export interface ConceptCourseCustomer {
  customerId: string
  nickname: string
  layer: string
  lessonCount: number
}

export interface ConceptCourseBlock {
  totalLessons: number
  avgPerCustomer: string
  thresholdN: number
  geNCount: number
  lowList: ConceptCourseCustomer[]
  tip?: string
}

export interface BehaviorStarEvent {
  id: string
  time: string
  type: BehaviorEventType
  title: string
  desc?: string
}

export interface BehaviorStarDetail {
  customerId: string
  nickname: string
  ownerName: string
  layer: string
  events: BehaviorStarEvent[]
}

export interface PipelineStage {
  key: string
  label: string
  amount: number
  count: number
  weightRate: string
}

export interface ForecastSummary {
  pipelineAmount: string
  weightedForecast: string
  accuracy: string
  tip?: string
}

export interface PersonalDashboardData {
  updateTime: string
  /** 今日转化快指标（固定今日，不随周期切换） */
  todayConvertKpis: DashboardKpiItem[]
  /** 看课→成交周期漏斗 */
  convertFunnel: FunnelStep[]
  /** 漏斗瓶颈行动提示 */
  convertGuidance: string
  /** 双对比：环比自己 + 我 vs 团队 */
  convertCompare: ConvertComparePoint[]
  /** 理念课进度 */
  conceptCourse: ConceptCourseBlock
  /** 首屏行动卡（≤6） */
  heroKpis: DashboardKpiItem[]
  /** 过程/质量扩展指标 */
  moreKpis: DashboardKpiItem[]
  trend: TrendPoint[]
  orgCompare: OrgCompareItem[]
  courses: CourseSummaryRow[]
  detailCustomers: DetailCustomerRow[]
  riskCustomers: RiskCustomerRow[]
}

export interface FunnelStep {
  key: string
  label: string
  value: number
  rate: string
  link?: string
}

export interface RankRow {
  id: string
  name: string
  orgPath: string
  attendRate: string
  bubbleRate: string
  timeoutRate: string
  dealCount: number
}

export interface CustomerStructureItem {
  key: string
  label: string
  value: number
  percent: string
}

export interface FocusCustomerRow extends RiskCustomerRow {
  trail: string[]
}

export interface LeaderDashboardData {
  updateTime: string
  hasSubordinates: boolean
  dimension: OrgDimension
  breadcrumb: Array<{ id: string; name: string; dimension: OrgDimension }>
  heroKpis: DashboardKpiItem[]
  moreKpis: DashboardKpiItem[]
  /** 组织工作指导（漏斗/促单/时效瓶颈） */
  orgGuidance: string
  forecast: ForecastSummary
  pipeline: PipelineStage[]
  funnel: FunnelStep[]
  rankTop: RankRow[]
  rankBottom: RankRow[]
  structure: CustomerStructureItem[]
  poolStructure: CustomerStructureItem[]
  detailCustomers: DetailCustomerRow[]
  focusCustomers: FocusCustomerRow[]
}

export interface PersonalDashboardQuery {
  period: DashboardPeriod
  termId?: string | null
  /** 部门，空=权限内全部 */
  deptId?: string | null
  /** 员工，空=权限内全部 */
  salesId?: string | null
}

export interface LeaderDashboardQuery {
  period: DashboardPeriod
  termId?: string | null
  deptId?: string | null
  salesId?: string | null
  dimension: OrgDimension
  orgId?: string | null
}
