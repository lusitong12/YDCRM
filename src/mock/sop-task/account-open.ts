/**
 * 开户池 / 企微异步 / 策略收益 Mock
 */

import type { AccountOpenStage, PoolTab } from '@/types/sop-task'
import { accountOpenDb, favoriteStrategyDb, wecomProfileDb, wecomSyncDb } from './store'

function nowText() {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

function paginate<T>(list: T[], page = 1, pageSize = 20) {
  const p = Number(page) || 1
  const size = Number(pageSize) || 20
  const start = (p - 1) * size
  return { list: list.slice(start, start + size), total: list.length }
}

export function getAccountOpenListMock(params: {
  page?: number
  pageSize?: number
  tab?: PoolTab
  classNames?: string[]
  keyword?: string
  stage?: AccountOpenStage | ''
  stageReason?: string
  userType?: string
  ptradeStart?: string
  ptradeEnd?: string
  orderDept?: string
  orderSales?: string
}) {
  let list = [...accountOpenDb.customers]
  if (params.tab && params.tab !== 'all') list = list.filter((i) => i.tab === params.tab)
  if (params.classNames?.length) {
    list = list.filter((i) => params.classNames!.includes(i.className))
  }
  if (params.keyword) {
    const k = params.keyword.trim()
    list = list.filter(
      (i) =>
        String(i.customerId) === k ||
        i.customerName.includes(k) ||
        i.customerNickname.includes(k) ||
        i.mobile.includes(k) ||
        i.wechatNickname.includes(k)
    )
  }
  if (params.stage) list = list.filter((i) => i.stage === params.stage)
  if (params.stageReason) list = list.filter((i) => i.stageReason === params.stageReason)
  if (params.userType) list = list.filter((i) => i.userType === params.userType)
  if (params.ptradeStart) {
    list = list.filter((i) => i.ptradeTime && i.ptradeTime >= params.ptradeStart!)
  }
  if (params.ptradeEnd) {
    list = list.filter((i) => i.ptradeTime && i.ptradeTime <= `${params.ptradeEnd} 23:59:59`)
  }
  if (params.orderDept) list = list.filter((i) => i.orderDept.includes(params.orderDept!))
  if (params.orderSales) list = list.filter((i) => i.orderSales === params.orderSales)
  list.sort((a, b) => b.customerId - a.customerId)
  return paginate(list, params.page, params.pageSize)
}

export function getAccountOpenDetailMock(customerId: number) {
  const customer = accountOpenDb.customers.find((c) => c.customerId === customerId)
  if (!customer) throw new Error('客户不存在')
  const records = accountOpenDb.records
    .filter((r) => r.customerId === customerId)
    .sort((a, b) => b.followTime.localeCompare(a.followTime))
  return { customer, records }
}

export function saveAccountOpenFollowMock(payload: {
  customerId: number
  stage: AccountOpenStage
  stageReason?: string
  remark: string
}) {
  if (!payload.remark?.trim()) throw new Error('请填写说明')
  if (payload.stage === 'not_opened' || payload.stage === 'deposit') {
    if (!payload.stageReason) throw new Error('请选择阶段原因')
  }
  const customer = accountOpenDb.customers.find((c) => c.customerId === payload.customerId)
  if (!customer) throw new Error('客户不存在')
  if (customer.stage === 'ptrade') throw new Error('已开通PTrade，不可跟进')
  customer.stage = payload.stage
  customer.stageReason = payload.stageReason || ''
  const id = Math.max(0, ...accountOpenDb.records.map((r) => r.id)) + 1
  accountOpenDb.records.push({
    id,
    customerId: payload.customerId,
    followTime: nowText(),
    stage: payload.stage,
    ptradeTime: customer.ptradeTime,
    stageReason: payload.stageReason || '',
    remark: payload.remark.trim(),
    follower: '张三',
    followDept: '营销中心-销售一部'
  })
  return true
}

export function getWecomProfileMock(customerId: number) {
  const profile = wecomProfileDb[customerId]
  if (!profile || !profile.isFriend) {
    throw new Error('当前客户不是您的好友')
  }
  return profile
}

export function getWecomSyncLogsMock(customerId: number) {
  return wecomSyncDb.logs
    .filter((l) => l.customerId === customerId)
    .sort((a, b) => b.updateTime.localeCompare(a.updateTime))
}

/** 企微描述变更日志（过滤描述路径） */
export function getWecomDescLogsMock(customerId: number) {
  return wecomSyncDb.logs
    .filter(
      (l) =>
        l.customerId === customerId && (l.wecomPath === '客户描述' || l.action.includes('描述'))
    )
    .sort((a, b) => b.updateTime.localeCompare(a.updateTime))
}

export function getFavoriteStrategiesMock(customerId: number) {
  return favoriteStrategyDb.list
    .filter((i) => i.customerId === customerId)
    .sort((a, b) => b.favoriteTime.localeCompare(a.favoriteTime))
}
