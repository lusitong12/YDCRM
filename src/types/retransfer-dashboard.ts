/** 新购再转销售看板 */

export type ResourceKind = 'wechat' | 'phone' | 'recall'

export type OrgDimension = 'dept' | 'group' | 'team' | 'staff'

export type BoardStage = 'inherit' | 'follow' | 'attend' | 'convert' | 'customer'

export interface LessonCounts {
  attend: number
  attendDone: number
  liveAttend: number
  liveDone: number
  order: number
  pay: number
  open: number
  lessonPay: number
  lessonOpen: number
}

/** 员工 × 资源类型的固定粒度，页面按维度汇总 */
export interface RetransferGrain {
  className: string
  classNo: number
  inheritEnd: string
  resource: ResourceKind
  dept: string
  group: string
  team: string
  staff: string
  allocated: number
  inherited: number
  wecom7: number
  wecom: number
  deleted: number
  deleted1h: number
  deleted24h: number
  opened: number
  openedPlus2: number
  finishOrder: number
  finishPay: number
  finishOpen: number
  bubble: number
  bubble1h: number
  bubble24h: number
  software: number
  software1d: number
  softwareAfter1: number
  softwareAfter2: number
  lessons: LessonCounts[]
}

export interface RetransferOrgRow extends RetransferGrain {
  id: string
}

export interface RetransferCustomer {
  id: string
  className: string
  classId: string
  customerId: string
  nickname: string
  inheritDept: string
  inheritStaff: string
  inheritStaffId: string
  currentDept: string
  currentStaff: string
  currentStaffId: string
  orderNo: string
  payTime: string
  openTime: string
  orderStaff: string
  addedWecom: string
  wecomStatus: string
  wecomIn7Days: string
  bubbled: string
  installed: string
  inGroup: string
  groupStatus: string
  groupBubble: string
  liveCount: number
  liveDetail: string
  replayCount: number
  replayDetail: string
}

export interface RetransferQuery {
  classNames: string[]
  resource: ResourceKind | ''
  dimension: OrgDimension
  dept: string
}
