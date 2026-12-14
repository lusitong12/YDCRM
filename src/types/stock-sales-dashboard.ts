/** 新购库存销售看板（对齐 Wiki 62819681） */

export type StockOrgDimension = 'dept' | 'group' | 'team' | 'staff'

/** 课程维度行（库存过程数据统计） */
export interface StockCourseRow {
  id: string
  courseStart: string
  roomId: string
  courseTime: string
  totalResource: number
  selectedResource: number
  dept: string
  group: string
  team: string
  staff: string
  type1Count: number
  type1Share: number
  type2Count: number
  type2Share: number
  dialUsers: number
  dialUserRate: number
  connectUsers: number
  connectUserRate: number
  bubbleToday: number
  bubbleTodayRate: number
  bubbleCumulative: number
  bubbleCumulativeRate: number
  deleteToday: number
  deleteTodayRate: number
  deleteCumulative: number
  deleteCumulativeRate: number
  wecomReplyToday: number
  wecomReplyUsersToday: number
  wecomReplyUserRateToday: number
  wecomReplyCumulative: number
  wecomReplyUsersCumulative: number
  wecomReplyUserRateCumulative: number
  attendCount: number
  attendRate: number
  finish80Rate: number
  avgListenMin: number
  lessonOrder: number
  lessonOrderRate: number
  lessonPay: number
  lessonPayRate: number
  openToday: number
  convertTodayRate: number
}

export interface StockBoardData {
  updateTime: string
  type1Share: number
  type2Share: number
  developRate: number
  rValue: string
  weakHint: string
  stockTagOptions: string[]
  courseDateOptions: string[]
  courseRows: StockCourseRow[]
}