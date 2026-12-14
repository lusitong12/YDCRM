/** 新购销售看板（进线）类型定义 */

/** 接量状态 */
export type ReceiveStatus = 'receiving' | 'full' | 'paused' | 'not_started'

/** 期次进线状态：未开始 / 进行中 / 进线结束 */
export type InboundPeriodStatus = 'pending' | 'ing' | 'ended'

/** 加微状态（客户明细） */
export type WechatAddStatus = 'added' | 'not_added' | 'deleted'

/** 排行榜维度 */
export type RankDimension = 'employee' | 'team'

/** 客户明细 Tab */
export type CustomerTab = 'added' | 'not_added' | 'deleted' | 'all'

/** 字典项 */
export interface NpbDictItem {
  id: string
  name: string
}

/** 期次选项 */
export interface NpbPeriodOption {
  id: string
  name: string
  /** 进线状态：pending=未开始 ing=进行中 ended=进线结束 */
  inboundStatus: InboundPeriodStatus
  inboundStartTime: string
  inboundEndTime: string
}

/** 查询筛选 */
export interface NpbQuery {
  periodId: string
  deptId: string
  salesId: string
  receiveStatus: ReceiveStatus | ''
}

/** 进线概览 */
export interface NpbInboundOverview {
  receiveStatus: ReceiveStatus | ''
  showReceiveStatus: boolean
  /** @deprecated 保留兼容旧概览卡；优先用 inboundStatus + 起止时间 */
  inboundTimeRange: string
  /** 进线状态 */
  inboundStatus: InboundPeriodStatus | ''
  inboundStartTime: string
  inboundEndTime: string
  actualCount: number
  targetCount: number
  /** 进度百分比，1 位小数 */
  progressPercent: number
}

/** 企微进线明细行 */
export interface NpbWecomInboundRow {
  id: string
  periodId: string
  employeeId: string
  employeeName: string
  deptName: string
  wecomCorp: string
  wecomAccount: string
  receiveStatus: ReceiveStatus
  actualCount: number
  /** 进线占比文案，如 25.0% */
  ratioText: string
}

/** 核心指标 */
export interface NpbCoreMetrics {
  deleteCount: number
  deleteRate: number
  bubbleCount: number
  bubbleRate: number
  addCount: number
  addRate: number
  notAddCount: number
}

/** 排行榜单项 */
export interface NpbRankItem {
  rank: number
  id: string
  name: string
  value: number
  avg: number
  /** 均值 - 当前值 */
  diff: number
  highlighted: boolean
}

/** 排行榜面板数据 */
export interface NpbRankPanel {
  avg: number
  totalCount: number
  unitLabel: string
  currentName: string
  currentRank: number | null
  avgTip: string
  list: NpbRankItem[]
}

/** 排行榜整包 */
export interface NpbRankBoard {
  deleteRate: NpbRankPanel
  bubbleRate: NpbRankPanel
}

/** 客户明细行 */
export interface NpbCustomerRow {
  id: string
  periodId: string
  customerName: string
  customerNickname: string
  wechatAccount: string
  wechatStatus: WechatAddStatus
  bubbled: boolean
  inboundTime: string
  addTime: string
  deleteTime: string
  statusUpdateTime: string
  lastBubbleTime: string
  salesId: string
  salesName: string
  deptId: string
}

/** 看板整包响应 */
export interface NpbBoardData {
  overview: NpbInboundOverview
  wecomRows: NpbWecomInboundRow[]
  metrics: NpbCoreMetrics
  ranks: NpbRankBoard
  customers: NpbCustomerRow[]
}
