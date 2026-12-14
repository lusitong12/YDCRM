/** 销售侧期次统计（与建班排课解耦） */

export type TermRunStatus = 'running' | 'pending' | 'ended' | 'all'
export type OrgDimension = 'dept' | 'group' | 'team' | 'staff'

export interface TermStatsQuery {
  page?: number
  pageSize?: number
  name?: string
  openDateRange?: [string, string] | null
  classDateRange?: [string, string] | null
  deptId?: number | ''
  staffId?: number | ''
  status?: TermRunStatus
  dimension?: OrgDimension
  /** mine = 我的期次 */
  scope?: 'mine' | 'org'
}

export interface TermStatsRow {
  id: number
  code: string
  courseType: string
  name: string
  headcount: number
  levelSp: number
  levelS: number
  levelA: number
  levelB: number
  levelC: number
  levelD: number
  levelF: number
  dealCount: number
  developRate: number
  classDayText: string
  salesStage: string
  openCloseDate: string
  todayClassTime: string
  salesName: string
  deptPath: string
  status: Exclude<TermRunStatus, 'all'>
}

export interface TermStatsPage {
  list: TermStatsRow[]
  total: number
}

export interface MonitorLesson {
  id: number
  label: string
}

/**
 * 课次详情-单节课客户明细（对齐课程详情字段序号 1～46 + 是否本班次）
 * lessonId 仅用于侧栏课次切换，不落表展示
 */
export interface MonitorStudentRow {
  id: number
  lessonId: number
  /** 1 用户昵称 */
  nickName: string
  /** 2 用户ID */
  userId: string
  /** 3 手机号 */
  phone: string
  /** 4 客户分级 */
  customerGrade: string
  /** 5 所属业务员 */
  salesName: string
  /** 6 业务员所属部门 */
  salesDept: string
  /** 7 约课状态 */
  bookStatus: string
  /** 8 约课时间 */
  bookTime: string
  /** 9 约课类型 */
  bookType: string
  /** 10 到课情况：未开始 / 未到课 / 已到课 */
  attendStatus: string
  /** 11～13 小黄车商品1 */
  productName1: string
  productClick1: number
  productLastClick1: string
  /** 14～16 小黄车商品2 */
  productName2: string
  productClick2: number
  productLastClick2: string
  /** 17～19 小黄车商品3 */
  productName3: string
  productClick3: number
  productLastClick3: string
  /** 20 下单次数 */
  orderClickCount: number
  /** 21 未支付订单数 */
  unpaidOrderCount: number
  /** 22 直播间支付成功订单数 */
  livePaidOrderCount: number
  /** 23 直播间成交金额 */
  liveDealAmount: string
  /** 24 总支付订单 */
  totalPaidOrderCount: number
  /** 25 总成交金额 */
  totalDealAmount: string
  /** 26 是否中奖 */
  lotteryWon: string
  /** 27 奖品信息 */
  lotteryPrize: string
  /** 28 抽奖时间 */
  lotteryTime: string
  /** 29 使用券的时间 */
  couponUseTime: string
  /** 30 是否触达暗号 */
  signalReached: string
  /** 31 评论条数 */
  commentCount: number
  /** 32 评论日志（多行） */
  commentLog: string
  /** 33 直播间状态 */
  liveRoomStatus: string
  /** 34 累计观看时长 */
  totalWatchDuration: string
  /** 35 直播观看时长 */
  liveWatchDuration: string
  /** 36 回放观看时长(秒) */
  replayWatchSeconds: number
  /** 37 回放观看时长 */
  replayWatchDuration: string
  /** 38 直播进入日志（多行） */
  liveEnterLog: string
  /** 39 录播进入日志（多行） */
  replayEnterLog: string
  /** 40 领取指标（多行） */
  indicatorLog: string
  /** 41 作业提交 */
  homeworkStatus: string
  /** 42 认可量化 */
  approveQuant: string
  /** 43 当天外呼次数（含日志） */
  dayCallCount: string
  /** 44 当天接通次数（含日志） */
  dayConnectCount: string
  /** 45 当天通话时长 */
  dayTalkDuration: string
  /** 是否本班次：是 / 否（下载展示） */
  isCurrentClass: string
  /** 46 班级名称 */
  className: string
}

export interface MonitorLearnRow {
  id: number
  termName: string
  termNo: string
  subject: string
  progress: string
  completeRate: string
  learnDays: string
  finishedLessons: string
  completion: string
  overdueText: string
  overdueCount: number
  overdueStudents: string
  overdueRate: string
  rejectTimes: number
  rejectPeople: number
  taskSubmitRate: string
  pendingReview: number
  reviewed: number
  reviewRate: string
  liveRate: string
  recordRate: string
  checkinRate: string
}

export interface MonitorDetail {
  termId: number
  termName: string
  updateTime: string
  lessons: MonitorLesson[]
  gradeTabs: Array<{ key: string; label: string; count: number }>
  summaryText: string
  students: MonitorStudentRow[]
  learnRows: MonitorLearnRow[]
}

export const TERM_RUN_STATUS_LABEL: Record<Exclude<TermRunStatus, 'all'>, string> = {
  running: '进行中',
  pending: '待开始',
  ended: '已结束'
}

export const ORG_DIMENSION_LABEL: Record<OrgDimension, string> = {
  dept: '部门',
  group: '组',
  team: '小组',
  staff: '员工'
}
