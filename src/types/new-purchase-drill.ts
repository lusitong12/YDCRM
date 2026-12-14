/** 新购看板 · 二期下钻/副页 Mock 类型 */

export interface NpPeakMinutePoint {
  minute: number
  online: number
  enter: number
  exit: number
  cartClick: number
}

export interface NpPeakMinutePayload {
  term: string
  lesson: string
  courseLabel: string
  peakMinute: number
  peakCount: number
  series: NpPeakMinutePoint[]
}

export interface NpLiveCommentRow {
  term: string
  courseDate: string
  liveTime: string
  lesson: string
  lecturer: string
  staff: string
  nickname: string
  content: string
}

export interface NpConvertCustomerRow {
  customerId: string
  nickname: string
  dept: string
  staff: string
  step: string
  channel: string
  orderNo: string
  amount: number
  payTime: string
}

export interface NpRankDailyRow {
  date: string
  staff: string
  orderCount: number
  revenue: number
  refundAmount: number
  netRevenue: number
  rValue: number
}

export interface NpCoreLockDetailRow {
  crmId: string
  nickname: string
  statDate: string
  firstAddWecom: string
  addTime: string
  qrcodeView: boolean
  codeSave: boolean
  miniapp: boolean
}