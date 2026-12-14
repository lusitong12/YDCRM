/**
 * 客户详情扩展：行为日志 / 约课日志 Mock
 */

import type {
  CustomerBehaviorLogItem,
  CustomerBookingLogItem,
  PageResult
} from '@/types/customer-detail-extra'

const behaviorLogs: CustomerBehaviorLogItem[] = [
  {
    id: 1,
    customerId: 1,
    action: '表达认可',
    captureContent: '老师讲得太好了，我完全认同这个思路。后面我会按这个方法练习，有问题再找您。',
    captureTime: '2026-08-11 09:15:22',
    fromAi: true
  },
  {
    id: 2,
    customerId: 1,
    action: '约课意向',
    captureContent: '我想约课，这周末有空，帮我看看哪节合适。',
    captureTime: '2026-08-10 16:02:11',
    fromAi: true
  },
  {
    id: 3,
    customerId: 1,
    action: '直播互动',
    captureContent: '老师，量化理念这块能再展开讲讲吗？我对高精尖部分特别感兴趣。',
    captureTime: '2026-08-09 11:20:00',
    fromAi: true
  },
  {
    id: 4,
    customerId: 2,
    action: '表达认可',
    captureContent: '听完今晚的分享，我确实更认可你们的方法了。明天继续跟进学习。',
    captureTime: '2026-08-10 20:08:09',
    fromAi: true
  }
]

const bookingLogs: CustomerBookingLogItem[] = [
  {
    id: 1,
    customerId: 1,
    courseType: '升级训练营',
    className: '量化三星2班（升级）',
    lessonNo: '第1天',
    bookingType: '手动约课',
    bookingTime: '2026-08-08 10:00:00',
    status: 'success',
    isManual: true
  },
  {
    id: 2,
    customerId: 1,
    courseType: '升级训练营',
    className: '量化三星2班（升级）',
    lessonNo: '第2天',
    bookingType: 'AI行为捕捉:约课意向',
    bookingTime: '2026-08-10 16:05:00',
    status: 'success',
    captureContent: '我想约课，这周末有空，帮我看看哪节合适。',
    isManual: false
  },
  {
    id: 3,
    customerId: 1,
    courseType: '升级训练营',
    className: '量化三星2班（升级）',
    lessonNo: '第3天',
    bookingType: '手动约课',
    bookingTime: '2026-08-11 09:30:00',
    status: 'pending',
    isManual: true
  },
  {
    id: 4,
    customerId: 2,
    courseType: '新购体验',
    className: '新购体验5班',
    lessonNo: '第1天',
    bookingType: 'AI行为捕捉:约课意向',
    bookingTime: '2026-08-09 14:20:00',
    status: 'fail',
    captureContent: '我想上课，也想报名体验课，麻烦发一下链接。',
    isManual: false
  },
  {
    id: 5,
    customerId: 1,
    courseType: '升级训练营',
    className: '量化三星2班（升级）',
    lessonNo: '第1天',
    bookingType: '企微约课AI识别',
    bookingTime: '2026-08-09 18:20:00',
    status: 'success',
    captureContent: '好的老师，我已经预约了，晚上见。',
    isManual: false
  },
  {
    id: 6,
    customerId: 1,
    courseType: '升级训练营',
    className: '量化三星2班（升级）',
    lessonNo: '第4天',
    bookingType: '企微约课AI识别',
    bookingTime: '2026-08-10 20:10:00',
    status: 'fail',
    captureContent: '明天再说吧，这周太忙了。',
    isManual: false
  },
  {
    id: 7,
    customerId: 1,
    courseType: '升级训练营',
    className: '量化三星2班（升级）',
    lessonNo: '第2天',
    bookingType: '链接约课',
    bookingTime: '2026-08-11 08:45:00',
    status: 'success',
    remark: '点击链接',
    captureContent: '点击链接',
    isManual: false
  },
  {
    id: 8,
    customerId: 4,
    courseType: '实战掘金',
    className: '六星服务A班（升级）',
    lessonNo: '第1天',
    bookingType: '链接约课',
    bookingTime: '2026-08-07 12:00:00',
    status: 'success',
    remark: '点击链接',
    captureContent: '点击链接',
    isManual: false
  }
]

function paginate<T>(rows: T[], page = 1, pageSize = 20): PageResult<T> {
  const p = Number(page) || 1
  const size = Number(pageSize) || 20
  const start = (p - 1) * size
  return { list: rows.slice(start, start + size), total: rows.length }
}

/** 客户行为日志 */
export function getCustomerBehaviorLogsMock(params: {
  customerId: number
  page?: number
  pageSize?: number
  action?: string
}) {
  let rows = behaviorLogs
    .filter((i) => i.customerId === Number(params.customerId))
    .sort((a, b) => (a.captureTime < b.captureTime ? 1 : -1))
  if (params.action) rows = rows.filter((i) => i.action === params.action)
  return paginate(rows, params.page, params.pageSize)
}

/** 客户约课日志 */
export function getCustomerBookingLogsMock(params: {
  customerId: number
  page?: number
  pageSize?: number
  manualOnly?: boolean
  bookingType?: string
}) {
  let rows = bookingLogs
    .filter((i) => i.customerId === Number(params.customerId))
    .sort((a, b) => (a.bookingTime < b.bookingTime ? 1 : -1))
  if (params.manualOnly) rows = rows.filter((i) => i.isManual)
  if (params.bookingType) rows = rows.filter((i) => i.bookingType === params.bookingType)
  return paginate(rows, params.page, params.pageSize)
}
