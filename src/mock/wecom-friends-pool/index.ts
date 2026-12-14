/**
 * 我的企微好友 · Mock（与归属无关，按有效企微好友关系）
 */

import { getCustomerBehaviorTagNamesMock } from '@/mock/behavior-tags/store'
import { db } from '@/mock/sales-intent/store'
import type {
  WecomFriendStaff,
  WecomFriendsPoolItem,
  WecomFriendsPoolQuery
} from '@/types/wecom-friends-pool'
import type { CustomerPoolItem } from '@/types/sales-intent'

/** 原型当前登录销售（与 term-stats Mock 一致） */
export const MOCK_CURRENT_SALES_NAME = '王丽丽'

const DEPT_WANG = '销售二部—一组—一小组'
const DEPT_ZHANG = '营销服务中心-销售服务部-销售一部'
const DEPT_LI = '营销服务中心-销售服务部'

/** customerId → 有效企微好友列表 */
const WECOM_RELATIONS: Record<number, WecomFriendStaff[]> = {
  1: [
    {
      staffId: 's-wll',
      staffName: '王丽丽',
      deptPath: DEPT_WANG,
      addTime: '2026-08-05 09:12',
      isSelf: true
    },
    {
      staffId: 'e1',
      staffName: '张销售',
      deptPath: DEPT_ZHANG,
      addTime: '2026-07-20 14:00'
    }
  ],
  3: [
    {
      staffId: 's-wll',
      staffName: '王丽丽',
      deptPath: DEPT_WANG,
      addTime: '2026-08-10 11:30',
      isSelf: true
    }
  ],
  5: [
    {
      staffId: 's-wll',
      staffName: '王丽丽',
      deptPath: DEPT_WANG,
      addTime: '2026-08-12 16:20',
      isSelf: true
    },
    {
      staffId: 'e2',
      staffName: '李销售',
      deptPath: DEPT_LI,
      addTime: '2026-08-01 10:00'
    }
  ],
  6: [
    {
      staffId: 's-wll',
      staffName: '王丽丽',
      deptPath: DEPT_WANG,
      addTime: '2026-08-14 08:45',
      isSelf: true
    }
  ]
}

const EXTRA_POOL_ROWS: CustomerPoolItem[] = [
  {
    id: 5,
    customerId: 5,
    customerNickname: '量化小白',
    wecomNickname: '小白',
    customerName: '刘洋',
    mobile: '13800005555',
    className: '量化31期',
    courseType: '训练营（新购）',
    customerGrade: 'B',
    intentTag: '有意向',
    clueTags: '今日冒泡,约第一节',
    behaviorTags: ['今日冒泡', '约第一节'],
    bubbleCount: 5,
    continuousBubble: 2,
    watchedPreview: true,
    installedBlueDisk: false,
    claimedIndicator: true,
    ordered: false,
    openedAccount: false,
    fundAmount: '10-50万',
    serviceSales: '李销售',
    friendStatus: 'added',
    newPurchaseLevel: '新购B',
    sopName: '新购训练营SOP',
    deptName: DEPT_LI,
    tab: 'month',
    endDate: '2026-09-01'
  },
  {
    id: 6,
    customerId: 6,
    customerNickname: '陈姐理财',
    wecomNickname: '陈姐',
    customerName: '陈静',
    mobile: '13800006666',
    className: '六星服务A班（升级）',
    courseType: '实战掘金（升级）',
    customerGrade: 'A',
    intentTag: '意向强烈',
    clueTags: '3日内持续冒泡,已入群',
    behaviorTags: ['3日内持续冒泡', '已入群'],
    bubbleCount: 12,
    continuousBubble: 4,
    watchedPreview: true,
    installedBlueDisk: true,
    claimedIndicator: true,
    ordered: false,
    openedAccount: true,
    fundAmount: '50万+',
    serviceSales: '王丽丽',
    friendStatus: 'added',
    newPurchaseLevel: '新购C',
    sopName: '升级营销SOP',
    deptName: DEPT_WANG,
    tab: 'stock',
    endDate: '2026-08-28'
  }
]

function matchContains(value: string, q: string) {
  return value.includes(q.trim())
}

const LAST_INTERACT: Record<number, string> = {
  1: '2026-08-14 18:20:00',
  3: '2026-08-08 09:00:00',
  5: '2026-08-13 15:40:00',
  6: '2026-08-15 10:05:00'
}

function poolSource(): CustomerPoolItem[] {
  return [...db.customerPoolList, ...EXTRA_POOL_ROWS]
}

function hasSelfFriend(customerId: number): boolean {
  return WECOM_RELATIONS[customerId]?.some((f) => f.isSelf && f.staffName === MOCK_CURRENT_SALES_NAME) ?? false
}

function toRow(item: CustomerPoolItem): WecomFriendsPoolItem {
  const behaviorTags = getCustomerBehaviorTagNamesMock(item.customerId, item.className)
  return {
    ...item,
    friendStatus: 'added',
    behaviorTags,
    clueTags: behaviorTags.join(','),
    wecomFriends: WECOM_RELATIONS[item.customerId] ?? [],
    nonOwned: item.serviceSales !== MOCK_CURRENT_SALES_NAME,
    lastWecomInteractAt: LAST_INTERACT[item.customerId] ?? '2026-08-01 12:00:00'
  }
}

function paginate<T>(list: T[], page = 1, pageSize = 20) {
  const p = Number(page) || 1
  const size = Number(pageSize) || 20
  const start = (p - 1) * size
  return { list: list.slice(start, start + size), total: list.length }
}

export function getWecomFriendsPoolListMock(params: WecomFriendsPoolQuery = {}) {
  let rows = poolSource()
    .filter((i) => hasSelfFriend(i.customerId))
    .map(toRow)

  const tab = params.tab || 'all'
  if (tab && tab !== 'all') {
    rows = rows.filter((r) => r.tab === tab)
  }

  if (params.className) rows = rows.filter((r) => r.className === params.className)
  if (params.sopName) rows = rows.filter((r) => r.sopName === params.sopName)
  if (params.deptName) {
    const depts = params.deptName.split(',').filter(Boolean)
    rows = rows.filter((r) => depts.some((d) => r.deptName.includes(d)))
  }
  if (params.employeeName) {
    rows = rows.filter((r) => params.employeeName!.split(',').includes(r.serviceSales))
  }
  if (params.intentTag) rows = rows.filter((r) => r.intentTag === params.intentTag)
  if (params.friendStatus) rows = rows.filter((r) => r.friendStatus === params.friendStatus)
  if (params.newPurchaseLevel) {
    rows = rows.filter((r) => r.newPurchaseLevel === params.newPurchaseLevel)
  }
  if (params.bubbleCountMin !== undefined && params.bubbleCountMin !== null) {
    rows = rows.filter((r) => r.bubbleCount >= Number(params.bubbleCountMin))
  }
  if (params.ordered === 'true' || params.ordered === 'false') {
    rows = rows.filter((r) => r.ordered === (params.ordered === 'true'))
  }
  if (params.openedAccount === 'true' || params.openedAccount === 'false') {
    rows = rows.filter((r) => r.openedAccount === (params.openedAccount === 'true'))
  }
  if (params.keyword) {
    const k = params.keyword.trim()
    const id = Number(k)
    rows = rows.filter(
      (r) =>
        matchContains(r.customerName, k) ||
        matchContains(r.customerNickname, k) ||
        matchContains(r.wecomNickname || '', k) ||
        matchContains(r.mobile, k) ||
        (!Number.isNaN(id) && r.customerId === id)
    )
  }

  rows.sort(
    (a, b) =>
      new Date(b.lastWecomInteractAt.replace(/-/g, '/')).getTime() -
      new Date(a.lastWecomInteractAt.replace(/-/g, '/')).getTime()
  )

  return paginate(rows, params.page, params.pageSize)
}

export function getWecomFriendsCurrentSalesMock() {
  return MOCK_CURRENT_SALES_NAME
}
