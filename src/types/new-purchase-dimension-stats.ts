/** 新购销售看板 · 维度统计（业务评审 V1.5 口径） */

export type SalesDimension = 'center' | 'dept' | 'group' | 'team' | 'staff'

/** 查询统计维度：按月份统计 / 按期次统计 */
export type StatQueryScope = 'by_term' | 'by_date_range'

/** 期次课程状态（筛选，同建班排课） */
export type TermCourseStatus = 'not_started' | 'in_class' | 'completed'

/** @deprecated 改用 TermCourseStatus / courseStatus */
export type TermInboundStatus = TermCourseStatus

/** 业绩口径：当期（完班）/ 上期库存 / 综合 */
export type StatCaliber = 'term_complete' | 'current_month' | 'overall'

export interface DimensionDictItem {
  id: string
  name: string
}

/** 期次选项（含状态、所属月份，供按期次统计筛选） */
export interface DimensionTermItem extends DimensionDictItem {
  /** 课程状态：尚未开课 / 正在上课 / 已经完班 */
  courseStatus: TermCourseStatus
  /** 期次所属月份 YYYY-MM */
  anchorMonth: string
}

export interface DimensionCenterItem extends DimensionDictItem {}

export interface DimensionDeptItem extends DimensionDictItem {
  centerId: string
}

export interface DimensionGroupItem extends DimensionDictItem {
  centerId: string
  deptId: string
}

export interface DimensionTeamItem extends DimensionDictItem {
  centerId: string
  deptId: string
  groupId: string
}

export interface DimensionStaffItem extends DimensionDictItem {
  centerId: string
  deptId: string
  groupId: string
  teamId: string
}

/** 页面顶部筛选 */
export interface PageStatFilter {
  /** 按期次统计 / 按时间周期 */
  queryScope: StatQueryScope
  centerId: string | null
  deptId: string | null
  groupId: string | null
  teamId: string | null
  staffId: string | null
  termId: string | null
  /** 选择月份 YYYY-MM，与 startDate/endDate 同步为自然月 */
  statMonth: string | null
  startDate: string | null
  endDate: string | null
  statCaliber: StatCaliber
  /** 区分渠道（列表展示渠道列，总监及以上） */
  showChannelDimension: boolean
  /** @deprecated 由 queryScope === 'by_term' 推导，列表是否展示期次名称列 */
  distinguishTerm: boolean
  /** 按期次统计 · 课程状态筛选，空为全部 */
  termStatus: TermCourseStatus | null
}

/** 单资源类型下的业绩指标 + 进线量 */
/** 新资源 / 重复进线：完班（受期次影响）+ 周期（受统计月份/周期影响） */
export interface ResourceMetricDualBundle {
  termComplete: ResourceMetricSlice
  period: ResourceMetricSlice
}

export interface ResourceMetricSlice {
  /** 加好友数 / 进线量（R 值分母） */
  inbound: number
  /** 开发单量（成交/开发人数） */
  developCount: number
  /** 业绩金额（谁开发算谁） */
  revenue: number
  developRate: number
  avgOrder: number
  rValue: number
  /** ROI 投资回报率（%），无投放成本数据时为 null */
  roi: number | null
  /** 删除资源数（新资源列） */
  deleteResource: number | null
  /** 删除率（新资源 / 库存资源列，口径见指标说明） */
  deleteRate: number | null
  /** 退款单数（综合列，Wiki/财务口径 Mock） */
  refundCount: number | null
  /** 退款金额 */
  refundAmount: number | null
  /** 退款率 = 退款金额 ÷ 业绩总和 */
  refundRate: number | null
  /** 目标 R（52659487 渠道加权目标） */
  targetRValue: number | null
  /** 周期综合 R（班次业绩 ÷ 进线，可与 R值 并列） */
  cycleRValue: number | null
}

/** 跟踪指标 · 单资源类型 */
export interface TrackingProcessSlice {
  inbound: number
  bubbleCount: number
  bubbleRate: number
  deleteCount: number
  deleteRate: number
}

export interface TrackingMetricBundle {
  total: TrackingProcessSlice
  fresh: TrackingProcessSlice
  stock: TrackingProcessSlice
  repeat: TrackingProcessSlice
}

/** 业绩主表右侧「过程摘要」（Wiki：拨打 / 冒泡·删微 / 关键节次到课） */
export interface ProcessSummarySlice {
  dialCount: number
  dialPerCap: number
  bubbleRate: number
  deleteRate: number
  keyAttendRate: number
}

export type StatSortOrder = 'asc' | 'desc'

export interface DimensionStatQuery extends PageStatFilter {
  dimension: SalesDimension
  page: number
  pageSize: number
  sortProp?: string | null
  sortOrder?: StatSortOrder | null
}

export interface DimensionStatRow {
  id: string
  name: string
  /** 完班（批次内）统计维度下展示 */
  termName?: string
  /** 勾选按渠道维度展示时展示 */
  channelName?: string
  centerName?: string
  deptName: string
  groupName: string
  teamName: string
  total: ResourceMetricSlice
  fresh: ResourceMetricDualBundle
  stock: ResourceMetricSlice
  repeat: ResourceMetricDualBundle
  tracking: TrackingMetricBundle
  processSummary: ProcessSummarySlice
}

export interface DimensionStatResult {
  list: DimensionStatRow[]
  total: number
  scopeText: string
}

export interface DimensionStatOptions {
  terms: DimensionTermItem[]
  channels: DimensionDictItem[]
  centers: DimensionCenterItem[]
  depts: DimensionDeptItem[]
  groups: DimensionGroupItem[]
  teams: DimensionTeamItem[]
  staffs: DimensionStaffItem[]
}

/** @deprecated 会议后改为四列并列展示，保留类型供兼容 */
export type ResourceType = 'all' | 'new' | 'repeat'

/** @deprecated 使用 ResourceMetricSlice */
export interface MetricBundle {
  developRate: number
  avgOrder: number
  rValue: number
  roi: number
}
