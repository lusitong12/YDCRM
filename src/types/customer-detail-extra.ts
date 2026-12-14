/** 客户详情 - 行为日志 / 约课日志 */

export interface CustomerBehaviorLogItem {
  id: number
  customerId: number
  action: string
  captureContent: string
  captureTime: string
  /** 是否来自 AI 行为捕捉 */
  fromAi: boolean
}

/** 约课类型枚举展示值 */
export type BookingTypeLabel =
  | '手动约课'
  | 'AI行为捕捉:约课意向'
  | '企微约课AI识别'
  | '链接约课'

export const BOOKING_TYPE_OPTIONS: BookingTypeLabel[] = [
  '手动约课',
  'AI行为捕捉:约课意向',
  '企微约课AI识别',
  '链接约课'
]

export interface CustomerBookingLogItem {
  id: number
  customerId: number
  courseType: string
  /** 班次 */
  className: string
  /** 课次 */
  lessonNo: string
  /** 约课类型 */
  bookingType: BookingTypeLabel | string
  bookingTime: string
  status: 'success' | 'fail' | 'pending'
  /** 详情：捕捉内容（AI 约课有值） */
  captureContent?: string
  /** 备注（如链接约课「点击链接」） */
  remark?: string
  isManual: boolean
}

export interface PageResult<T> {
  list: T[]
  total: number
}

export const BOOKING_STATUS_LABEL: Record<CustomerBookingLogItem['status'], string> = {
  success: '成功',
  fail: '失败',
  pending: '待确认'
}
