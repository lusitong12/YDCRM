/**
 * 业务统计 Mock 数据（CRM 销售报表 V1.2.1 正式发布合并版）
 */

import type {
  PageResult,
  UrgeCustomerItem,
  UrgeCustomerQuery,
  UrgeSessionItem,
  UrgeSessionQuery
} from '@/types/business-stats'
import { queryAccountOpenFollowMock } from './account-open-follow'
import {
  CUSTOMER_FOLLOW_DEMO_DATE,
  fundAmountOptions,
  intentTagOptions,
  queryCustomerFollowMock,
  sopNameOptions
} from './customer-follow'
import {
  getConceptLessonCountMock,
  getWorkClassOptionsMock,
  getWorkDeptTreeMock,
  queryConceptWorkMock,
  querySalesWorkMock
} from './work-execution'

export {
  CUSTOMER_FOLLOW_DEMO_DATE,
  fundAmountOptions,
  intentTagOptions,
  queryCustomerFollowMock,
  sopNameOptions,
  getConceptLessonCountMock,
  getWorkClassOptionsMock,
  getWorkDeptTreeMock,
  queryConceptWorkMock,
  querySalesWorkMock,
  queryAccountOpenFollowMock
}

const LAST_UPDATE = '2026-08-13 11:00:00'

export const periodNameOptions = [
  '量化三星2班（新购）',
  '六星服务A班（升级）',
  '八星实战追踪班（新购）'
]

export const courseNameMap: Record<string, string[]> = {
  '量化三星2班（新购）': ['理念课', '售卖课'],
  '六星服务A班（升级）': ['策略追踪', '实战掘金'],
  '八星实战追踪班（新购）': ['理念课', '量化进阶']
}

export const deptOptions = ['营销中心-销售一组-销售一组2小组', '营销中心-销售二组-销售二组1小组']

const urgeCustomerList: UrgeCustomerItem[] = [
  {
    id: 1,
    customerId: 'C10086001',
    customerName: '王明',
    customerNickname: '老王量化',
    periodName: '量化三星2班（新购）',
    classDate: '2026-07-20',
    lessonStartTime: '16:00',
    courseName: '理念课',
    resourceType: '当期资源',
    clicked: '是',
    reserved: '是',
    attended: '否',
    liveAttended: '否',
    replayAttended: '否',
    liveWatchMinutes: 0,
    replayWatchMinutes: 0,
    latestCallMinutes: 3.25,
    latestCallTime: '2026-07-20 14:12:08',
    mpClicked: '否',
    aiCalled: '是',
    aiAnswered: '是',
    aiReserved: '是',
    manualFollowed: '是',
    manualReserved: '是',
    appClicked: '是',
    pcClicked: '否',
    miniClicked: '否',
    serviceDept: '营销中心-销售一组-销售一组2小组',
    serviceSales: '张销售'
  },
  {
    id: 2,
    customerId: 'C10086002',
    customerName: '李芳',
    customerNickname: '芳芳',
    periodName: '量化三星2班（新购）',
    classDate: '2026-07-20',
    lessonStartTime: '16:00',
    courseName: '理念课',
    resourceType: '库存资源',
    clicked: '是',
    reserved: '否',
    attended: '否',
    liveAttended: '否',
    replayAttended: '否',
    liveWatchMinutes: 0,
    replayWatchMinutes: 0,
    latestCallMinutes: 0,
    latestCallTime: '-',
    mpClicked: '否',
    aiCalled: '是',
    aiAnswered: '否',
    aiReserved: '否',
    manualFollowed: '否',
    manualReserved: '否',
    appClicked: '是',
    pcClicked: '是',
    miniClicked: '否',
    serviceDept: '营销中心-销售一组-销售一组2小组',
    serviceSales: '张销售'
  },
  {
    id: 3,
    customerId: 'C10086003',
    customerName: '赵强',
    customerNickname: '强哥',
    periodName: '六星服务A班（升级）',
    classDate: '2026-07-20',
    lessonStartTime: '19:30',
    courseName: '策略追踪',
    resourceType: '当期资源',
    clicked: '是',
    reserved: '是',
    attended: '是',
    liveAttended: '是',
    replayAttended: '否',
    liveWatchMinutes: 42.5,
    replayWatchMinutes: 0,
    latestCallMinutes: 8.67,
    latestCallTime: '2026-07-20 18:05:33',
    mpClicked: '是',
    aiCalled: '是',
    aiAnswered: '是',
    aiReserved: '否',
    manualFollowed: '是',
    manualReserved: '是',
    appClicked: '是',
    pcClicked: '是',
    miniClicked: '是',
    serviceDept: '营销中心-销售二组-销售二组1小组',
    serviceSales: '刘销售'
  },
  {
    id: 4,
    customerId: 'C10086004',
    customerName: '陈静',
    customerNickname: '静静',
    periodName: '八星实战追踪班（新购）',
    classDate: '2026-07-20',
    lessonStartTime: '16:00',
    courseName: '理念课',
    resourceType: '当期资源',
    clicked: '否',
    reserved: '否',
    attended: '否',
    liveAttended: '否',
    replayAttended: '否',
    liveWatchMinutes: 0,
    replayWatchMinutes: 0,
    latestCallMinutes: 1.5,
    latestCallTime: '2026-07-20 15:40:00',
    mpClicked: '否',
    aiCalled: '否',
    aiAnswered: '否',
    aiReserved: '否',
    manualFollowed: '否',
    manualReserved: '否',
    appClicked: '否',
    pcClicked: '否',
    miniClicked: '否',
    serviceDept: '营销中心-销售一组-销售一组2小组',
    serviceSales: '王销售'
  },
  {
    id: 5,
    customerId: 'C10086005',
    customerName: '周磊',
    customerNickname: '磊子',
    periodName: '量化三星2班（新购）',
    classDate: '2026-07-20',
    lessonStartTime: '16:00',
    courseName: '理念课',
    resourceType: '当期资源',
    clicked: '是',
    reserved: '是',
    attended: '是',
    liveAttended: '否',
    replayAttended: '是',
    liveWatchMinutes: 5.0,
    replayWatchMinutes: 28.33,
    latestCallMinutes: 12.08,
    latestCallTime: '2026-07-20 13:20:15',
    mpClicked: '否',
    aiCalled: '是',
    aiAnswered: '是',
    aiReserved: '是',
    manualFollowed: '是',
    manualReserved: '否',
    appClicked: '是',
    pcClicked: '否',
    miniClicked: '是',
    serviceDept: '营销中心-销售一组-销售一组2小组',
    serviceSales: '张销售'
  }
]

const urgeSessionList: UrgeSessionItem[] = [
  {
    id: 1,
    periodName: '量化三星2班（新购）',
    classDate: '2026-07-20',
    lessonStartTime: '16:00',
    courseName: '理念课',
    serviceDept: '营销中心-销售一组-销售一组2小组',
    serviceSales: '张销售',
    totalResources: 48,
    totalClicked: 36,
    totalReserved: 28,
    notReserved: 20,
    totalAttended: 22,
    liveAttended: 18,
    replayAttended: 8,
    notAttended: 26,
    mpClickCount: 12,
    aiCallCount: 40,
    aiAnswerCount: 22,
    aiReserveCount: 15,
    manualFollowCount: 30,
    manualReserveCount: 18,
    appClickCount: 25,
    pcClickCount: 10,
    miniClickCount: 8
  },
  {
    id: 2,
    periodName: '六星服务A班（升级）',
    classDate: '2026-07-20',
    lessonStartTime: '19:30',
    courseName: '策略追踪',
    serviceDept: '营销中心-销售二组-销售二组1小组',
    serviceSales: '刘销售',
    totalResources: 35,
    totalClicked: 30,
    totalReserved: 25,
    notReserved: 10,
    totalAttended: 20,
    liveAttended: 16,
    replayAttended: 6,
    notAttended: 15,
    mpClickCount: 8,
    aiCallCount: 28,
    aiAnswerCount: 18,
    aiReserveCount: 12,
    manualFollowCount: 22,
    manualReserveCount: 14,
    appClickCount: 20,
    pcClickCount: 9,
    miniClickCount: 6
  }
]

const CHANNEL_SUM_KEYS: Array<keyof UrgeSessionItem> = [
  'totalResources',
  'totalClicked',
  'totalReserved',
  'notReserved',
  'totalAttended',
  'liveAttended',
  'replayAttended',
  'notAttended',
  'mpClickCount',
  'aiCallCount',
  'aiAnswerCount',
  'aiReserveCount',
  'manualFollowCount',
  'manualReserveCount',
  'appClickCount',
  'pcClickCount',
  'miniClickCount'
]

function paginate<T>(list: T[], page: number, pageSize: number): PageResult<T> {
  const start = (page - 1) * pageSize
  return {
    list: list.slice(start, start + pageSize),
    total: list.length,
    lastUpdateTime: LAST_UPDATE
  }
}

function matchKeyword(text: string, keyword?: string) {
  if (!keyword) return true
  return text.includes(keyword)
}

/** 查询催到课客户明细 */
export function queryUrgeCustomerMock(params: UrgeCustomerQuery): PageResult<UrgeCustomerItem> {
  if (!params.periodName) {
    return { list: [], total: 0, lastUpdateTime: LAST_UPDATE }
  }

  const list = urgeCustomerList.filter((item) => {
    if (params.periodName && item.periodName !== params.periodName) return false
    if (params.classDate && item.classDate !== params.classDate) return false
    if (params.courseName && item.courseName !== params.courseName) return false
    if (params.resourceType && item.resourceType !== params.resourceType) return false
    if (params.clicked && item.clicked !== params.clicked) return false
    if (params.reserved && item.reserved !== params.reserved) return false
    if (params.attended && item.attended !== params.attended) return false
    if (params.liveAttended && item.liveAttended !== params.liveAttended) return false
    if (params.replayAttended && item.replayAttended !== params.replayAttended) return false
    if (params.serviceDept && item.serviceDept !== params.serviceDept) return false
    if (params.salesName && !item.serviceSales.includes(params.salesName)) return false
    if (
      params.customerKeyword &&
      !matchKeyword(item.customerId, params.customerKeyword) &&
      !matchKeyword(item.customerName, params.customerKeyword) &&
      !matchKeyword(item.customerNickname, params.customerKeyword)
    ) {
      return false
    }
    if (params.liveWatchMin != null && item.liveWatchMinutes < params.liveWatchMin) return false
    if (params.liveWatchMax != null && item.liveWatchMinutes > params.liveWatchMax) return false
    if (params.replayWatchMin != null && item.replayWatchMinutes < params.replayWatchMin)
      return false
    if (params.replayWatchMax != null && item.replayWatchMinutes > params.replayWatchMax)
      return false
    if (params.callDurationMin != null && item.latestCallMinutes < params.callDurationMin)
      return false
    if (params.callDurationMax != null && item.latestCallMinutes > params.callDurationMax)
      return false
    if (params.callTimeStart || params.callTimeEnd) {
      if (item.latestCallTime === '-') return false
      if (params.callTimeStart && item.latestCallTime < params.callTimeStart) return false
      if (params.callTimeEnd && item.latestCallTime > params.callTimeEnd) return false
    }
    return true
  })

  return paginate(list, params.page, params.pageSize)
}

/** 查询催到课课次明细 */
export function queryUrgeSessionMock(params: UrgeSessionQuery): PageResult<UrgeSessionItem> {
  let list = [...urgeSessionList]
  if (params.periodName) list = list.filter((i) => i.periodName === params.periodName)
  if (params.classDate) list = list.filter((i) => i.classDate === params.classDate)
  if (params.courseName) list = list.filter((i) => i.courseName === params.courseName)
  if (params.serviceDept) list = list.filter((i) => i.serviceDept === params.serviceDept)
  if (params.salesName) list = list.filter((i) => i.serviceSales.includes(params.salesName!))

  if (params.dimension === 'lesson') {
    const lessonMap = new Map<string, UrgeSessionItem>()
    list.forEach((item) => {
      const key = `${item.periodName}_${item.classDate}_${item.lessonStartTime}_${item.courseName}`
      const existing = lessonMap.get(key)
      if (!existing) {
        lessonMap.set(key, {
          ...item,
          serviceDept: '-',
          serviceSales: '-'
        })
        return
      }
      CHANNEL_SUM_KEYS.forEach((k) => {
        ;(existing[k] as number) += item[k] as number
      })
    })
    list = Array.from(lessonMap.values())
  }

  return paginate(list, params.page, params.pageSize)
}
