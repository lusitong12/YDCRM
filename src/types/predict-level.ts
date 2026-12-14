/** 预测等级：白名单 / AB 监控 / 模型日志 */

export type IntakeStatus = 'not_started' | 'in_progress' | 'ended'
export type CourseStatus = 'not_started' | 'in_progress' | 'finished'
export type SalesGroupType = 'experiment' | 'control' | 'none'
export type PredictLevel = 'S' | 'A' | 'B' | 'C' | 'D'
export type BetterSide = 'experiment' | 'control' | 'same'

export interface PageResult<T> {
  list: T[]
  total: number
}

export interface PredictOption {
  id: number
  name: string
}

export interface PredictWhitelistStats {
  classCount: number
  salesCount: number
  customerCount: number
  todayTaggedCount: number
  globalPredictEnabled: boolean
}

export interface WhitelistSalesRow {
  salesId: number
  /** 工号，导入分组时作为匹配主键 */
  employeeNo: string
  salesName: string
  deptId: number
  deptName: string
  convertRate3m: number
  inClassCustomerCount: number
  lastGroup: SalesGroupType
  group: SalesGroupType
}

/** Excel 导入行（商分分组数据） */
export interface WhitelistImportRow {
  rowNo: number
  employeeNo: string
  salesName: string
  groupLabel: string
}

export interface WhitelistImportFailItem {
  rowNo: number
  employeeNo: string
  salesName: string
  reason: string
}

export interface WhitelistImportPreview {
  ok: boolean
  matchedCount: number
  /** 按工号写入的分组（不含「不参与」） */
  groupByEmployeeNo: Record<string, SalesGroupType>
  nameWarnings: WhitelistImportFailItem[]
  fails: WhitelistImportFailItem[]
}

export interface PredictWhitelistItem {
  id: number
  classId: number
  className: string
  intakeStatus: IntakeStatus
  courseStatus: CourseStatus
  experimentSalesCount: number
  experimentCustomerCount: number
  controlSalesCount: number
  controlCustomerCount: number
  updateTime: string
  remark: string
  autoAssignByLastGroup: boolean
  autoAssignBySystem: boolean
  salesList: WhitelistSalesRow[]
}

export interface PredictWhitelistQuery {
  page?: number
  pageSize?: number
  intakeStatus?: IntakeStatus | ''
  courseStatus?: CourseStatus | ''
  className?: string
}

export interface PredictWhitelistSavePayload {
  id?: number
  classId: number
  remark: string
  autoAssignByLastGroup: boolean
  autoAssignBySystem: boolean
  salesList: WhitelistSalesRow[]
}

export interface AbMonitorOverview {
  classId: number
  className: string
  experimentCustomerCount: number
  experimentSalesCount: number
  controlCustomerCount: number
  controlSalesCount: number
  experimentConvertRate: number
  controlConvertRate: number
  convertRateDiff: number
}

export interface AbLevelDistItem {
  level: PredictLevel
  experimentCount: number
  controlCount: number
}

export interface AbMetricRow {
  level: PredictLevel
  experimentConvertRate: number
  controlConvertRate: number
  experimentAvgOrderAmount: number
  controlAvgOrderAmount: number
  experimentAvgCycleDays: number
  controlAvgCycleDays: number
  betterSide: BetterSide
}

export interface AbMonitorDetail {
  overview: AbMonitorOverview
  levelDist: AbLevelDistItem[]
  metrics: AbMetricRow[]
}

export interface ModelLogItem {
  id: number
  customerName: string
  nickname: string
  classId: number
  className: string
  salesId: number
  salesName: string
  deptId: number
  deptName: string
  predictLevel: PredictLevel
  customerAnalysis: string
  updateTime: string
}

export interface ModelLogQuery {
  page?: number
  pageSize?: number
  customer?: string
  predictLevel?: PredictLevel | ''
  updateTimeStart?: string
  updateTimeEnd?: string
  classId?: number | string
  deptId?: number | string
  salesId?: number | string
}

export const INTAKE_STATUS_LABEL: Record<IntakeStatus, string> = {
  not_started: '尚未进线',
  in_progress: '正在进线',
  ended: '进线结束'
}

export const COURSE_STATUS_LABEL: Record<CourseStatus, string> = {
  not_started: '尚未开课',
  in_progress: '正在上课',
  finished: '已经完班'
}

export const SALES_GROUP_LABEL: Record<SalesGroupType, string> = {
  experiment: '实验组',
  control: '对照组',
  none: '不参与'
}

export const BETTER_SIDE_LABEL: Record<BetterSide, string> = {
  experiment: '实验组更优',
  control: '对照组更优',
  same: '一样'
}

export const PREDICT_LEVELS: PredictLevel[] = ['S', 'A', 'B', 'C', 'D']
