/**
 * 行为自动标签 Mock：字典 + 客户标签（含 6 个月消失）
 */

import {
  BEHAVIOR_TAG_DICT,
  type BehaviorTagDictItem,
  type CustomerBehaviorTagItem
} from '@/types/behavior-tags'

/** 客户标签种子（enterClassTime 用于消失规则） */
const customerTagSeed: Array<{
  customerId: number
  tagName: string
  className?: string
  enterClassTime?: string
}> = [
  {
    customerId: 1,
    tagName: '今日冒泡',
    className: '量化三星2班（升级）',
    enterClassTime: '2026-07-01 10:00:00'
  },
  {
    customerId: 1,
    tagName: '约第一节',
    className: '量化三星2班（升级）',
    enterClassTime: '2026-07-01 10:00:00'
  },
  {
    customerId: 1,
    tagName: '直第一节50分钟以上',
    className: '量化三星2班（升级）',
    enterClassTime: '2026-07-01 10:00:00'
  },
  {
    customerId: 1,
    tagName: '已入群',
    enterClassTime: '2026-06-15 09:00:00'
  },
  {
    customerId: 1,
    tagName: '约第二节',
    className: '六星服务A班（升级）',
    enterClassTime: '2026-07-20 11:00:00'
  },
  {
    customerId: 2,
    tagName: '今日持续冒泡',
    className: '六星服务A班（升级）',
    enterClassTime: '2026-07-10 14:00:00'
  },
  {
    customerId: 2,
    tagName: '约第一节',
    className: '六星服务A班（升级）',
    enterClassTime: '2026-07-10 14:00:00'
  },
  {
    customerId: 2,
    tagName: '未入群',
    enterClassTime: '2026-07-10 14:00:00'
  },
  {
    customerId: 3,
    tagName: '今日未冒泡',
    className: '新购体验5班',
    enterClassTime: '2026-08-01 09:00:00'
  },
  {
    customerId: 4,
    tagName: '3日内持续冒泡',
    className: '六星服务A班（升级）',
    enterClassTime: '2026-07-05 08:00:00'
  },
  {
    customerId: 4,
    tagName: '约第一节',
    className: '六星服务A班（升级）',
    enterClassTime: '2026-07-05 08:00:00'
  },
  {
    customerId: 4,
    tagName: '录第一节30-50分钟',
    className: '六星服务A班（升级）',
    enterClassTime: '2026-07-05 08:00:00'
  },
  {
    customerId: 4,
    tagName: '直第一节30分钟以下',
    className: '量化三星2班（升级）',
    enterClassTime: '2025-12-01 10:00:00'
  }
]

const MONTH_MS = 30 * 24 * 60 * 60 * 1000
/** 相对「今天」超过 6 个月则消失（固定参照 2026-08-12） */
const REF_NOW = new Date('2026-08-12T12:00:00').getTime()

function isExpired(enterClassTime?: string) {
  if (!enterClassTime) return false
  const t = new Date(enterClassTime.replace(/-/g, '/')).getTime()
  if (Number.isNaN(t)) return false
  return REF_NOW - t > 6 * MONTH_MS
}

function toItem(row: (typeof customerTagSeed)[number]): CustomerBehaviorTagItem | null {
  if (isExpired(row.enterClassTime)) return null
  const dict = BEHAVIOR_TAG_DICT.find((d) => d.name === row.tagName)
  return {
    tagName: row.tagName,
    category: dict?.category || 'bubble',
    className: row.className,
    enterClassTime: row.enterClassTime
  }
}

/** 行为标签字典 */
export function getBehaviorTagDictMock(): BehaviorTagDictItem[] {
  return BEHAVIOR_TAG_DICT.map((i) => ({ ...i }))
}

/**
 * 客户行为标签
 * - 有 className：仅返回该班关联标签（无 className 的全局标签也返回）
 * - 无 className：返回该客户全部未过期标签
 */
export function getCustomerBehaviorTagsMock(
  customerId: number,
  className?: string
): CustomerBehaviorTagItem[] {
  const rows = customerTagSeed
    .filter((i) => i.customerId === Number(customerId))
    .map(toItem)
    .filter((i): i is CustomerBehaviorTagItem => !!i)

  if (!className) return rows

  // 期次关联标签 + 无期次的全局标签（如入群）
  return rows.filter((i) => !i.className || i.className === className)
}

/** 客户池列表用：按筛选期次返回标签名数组 */
export function getCustomerBehaviorTagNamesMock(
  customerId: number,
  className?: string
): string[] {
  return getCustomerBehaviorTagsMock(customerId, className).map((i) => i.tagName)
}
