/**
 * 推企微码 / 一键加微 Mock
 */

import type {
  CsPollingPlan,
  IntervalConfig,
  OneClickAddRecord,
  RuleType,
  UpgradeReassignRule,
  WecomPushStrategy
} from '@/types/wecom-push'
import { defaultQrTemplate, emptyPlan } from '@/types/wecom-push'
import * as store from './store'

export function getIntervalConfigMock() {
  return { ...store.intervalConfig }
}

export function saveIntervalConfigMock(payload: IntervalConfig) {
  if (
    payload.minSeconds == null ||
    payload.maxSeconds == null ||
    payload.minSeconds < 3 ||
    payload.maxSeconds > 60 ||
    payload.minSeconds >= payload.maxSeconds
  ) {
    throw new Error('请按规范填写间隔时长')
  }
  store.setIntervalConfig(payload)
  return store.intervalConfig
}

export function getStrategyListMock(params: {
  page?: number
  pageSize?: number
  name?: string
  status?: string
  ruleType?: string
}) {
  let list = [...store.strategies].sort((a, b) => (a.createTime < b.createTime ? 1 : -1))
  if (params.name) list = list.filter((i) => i.name.includes(params.name!.trim()))
  if (params.status) list = list.filter((i) => i.status === params.status)
  if (params.ruleType) list = list.filter((i) => i.ruleType === params.ruleType)
  return store.paginate(list, params.page, params.pageSize)
}

export function getEnabledStrategiesByTypeMock(ruleType: RuleType) {
  return store.strategies.filter((s) => s.status === 'enabled' && s.ruleType === ruleType)
}

function validateStrategy(payload: Partial<WecomPushStrategy> & { name: string }, excludeId = 0) {
  const name = payload.name?.trim()
  if (!name) throw new Error('请填写推企微码策略名称')
  if (name.length > 50) throw new Error('推企微码策略名称最多50字')
  if (store.strategies.some((s) => s.name === name && s.id !== excludeId)) {
    throw new Error('该推企微码策略已存在')
  }
  if (!payload.ruleType) throw new Error('请选择规则类型')
  if (!payload.triggerMode) throw new Error('请选择触发时间')
  if (!payload.plans?.length) throw new Error('请完善推送计划')
  for (const p of payload.plans) {
    if (!p.content?.trim()) throw new Error('请完善推送计划')
    if (p.timeType === 'after_trigger' && (p.afterMinutes == null || p.afterMinutes < 0)) {
      throw new Error('请完善推送计划')
    }
    if (p.timeType === 'fixed_time' && (!p.dayN || !p.clock)) {
      throw new Error('请完善推送计划')
    }
  }
  const keys = payload.plans.map((p) =>
    p.timeType === 'after_trigger' ? `a_${p.afterMinutes}` : `f_${p.dayN}_${p.clock}`
  )
  if (new Set(keys).size !== keys.length) throw new Error('推送计划时间点不可重复')
  if (payload.qrTemplate?.type === 'custom' && payload.qrTemplate.showGuide && !payload.qrTemplate.guideText?.trim()) {
    throw new Error('模板中引导语为空，请输入')
  }
  if (payload.remark && payload.remark.length > 500) throw new Error('备注最多500字')
}

export function saveStrategyMock(payload: Partial<WecomPushStrategy> & { name: string }) {
  validateStrategy(payload, payload.id || 0)
  const t = store.nowStr()
  if (payload.id) {
    const idx = store.strategies.findIndex((s) => s.id === payload.id)
    if (idx < 0) throw new Error('策略不存在')
    if (store.strategies[idx].status === 'enabled') throw new Error('启用状态的策略不可编辑')
    store.strategies[idx] = {
      ...store.strategies[idx],
      name: payload.name.trim(),
      ruleType: payload.ruleType!,
      triggerMode: payload.triggerMode!,
      plans: payload.plans!.map((p) => ({ ...p })),
      qrTemplate: { ...payload.qrTemplate! },
      remark: payload.remark || '',
      updateBy: '当前用户',
      updateTime: t
    }
    return store.strategies[idx]
  }
  if (payload.ruleType === 'manual_sales') {
    const exist = store.strategies.find((s) => s.ruleType === 'manual_sales' && s.status === 'enabled')
    if (exist) throw new Error('目前已存在启用的手动分配销售的策略')
  }
  const row: WecomPushStrategy = {
    id: store.allocStrategyId(),
    name: payload.name.trim(),
    status: 'enabled',
    ruleType: payload.ruleType!,
    triggerMode: payload.triggerMode!,
    plans: payload.plans!.map((p) => ({ ...p })),
    qrTemplate: { ...(payload.qrTemplate || defaultQrTemplate()) },
    remark: payload.remark || '',
    referenced: false,
    createTime: t,
    updateBy: '当前用户',
    updateTime: t
  }
  store.strategies.unshift(row)
  return row
}

export function batchEnableStrategyMock(ids: number[]) {
  if (!ids.length) throw new Error('请选择要启用的策略')
  const rows = store.strategies.filter((s) => ids.includes(s.id))
  if (rows.some((s) => s.status === 'enabled')) throw new Error('已启用的策略不可操作启用')
  const manuals = rows.filter((s) => s.ruleType === 'manual_sales')
  if (manuals.length > 1) throw new Error('手动分配销售类型的规则，只能启用一个')
  if (manuals.length === 1) {
    const exist = store.strategies.find((s) => s.ruleType === 'manual_sales' && s.status === 'enabled')
    if (exist) throw new Error('目前已存在启用的手动分配销售的策略')
  }
  const t = store.nowStr()
  rows.forEach((s) => {
    s.status = 'enabled'
    s.updateBy = '当前用户'
    s.updateTime = t
  })
  return { count: rows.length }
}

export function batchDisableStrategyMock(ids: number[]) {
  if (!ids.length) throw new Error('请选择要禁用的策略')
  const rows = store.strategies.filter((s) => ids.includes(s.id))
  if (rows.some((s) => s.status === 'disabled')) throw new Error('已禁用的策略不可操作禁用')
  const hasTask = rows.some((s) => s.referenced)
  const t = store.nowStr()
  rows.forEach((s) => {
    s.status = 'disabled'
    s.updateBy = '当前用户'
    s.updateTime = t
  })
  return { count: rows.length, stoppedTasks: hasTask }
}

export function batchDeleteStrategyMock(ids: number[]) {
  if (!ids.length) throw new Error('请选择要删除的策略')
  refreshReferenced()
  const rows = store.strategies.filter((s) => ids.includes(s.id))
  if (rows.some((s) => s.status === 'enabled')) throw new Error('启用状态的策略不可删除')
  if (rows.some((s) => s.referenced)) throw new Error('被引用的策略不可删除')
  store.replaceStrategies(store.strategies.filter((s) => !ids.includes(s.id)))
  return { count: ids.length }
}

function refreshReferenced() {
  const used = new Set<number>()
  store.upgradeRules.forEach((r) => {
    if (r.pushStrategyId) used.add(r.pushStrategyId)
  })
  store.csPlans.forEach((r) => {
    if (r.pushStrategyId) used.add(r.pushStrategyId)
  })
  store.strategies.forEach((s) => {
    s.referenced = used.has(s.id)
  })
}

export function getBatchListMock(params: {
  page?: number
  pageSize?: number
  ruleType?: string
  strategyName?: string
  assignRuleName?: string
  startTime?: string
  endTime?: string
}) {
  let list = [...store.batches].sort((a, b) => (a.triggerTime < b.triggerTime ? 1 : -1))
  if (params.ruleType) list = list.filter((i) => i.ruleType === params.ruleType)
  if (params.strategyName) list = list.filter((i) => i.strategyName.includes(params.strategyName!.trim()))
  if (params.assignRuleName) {
    list = list.filter((i) => i.assignRuleName.includes(params.assignRuleName!.trim()))
  }
  if (params.startTime) list = list.filter((i) => i.triggerTime >= params.startTime!)
  if (params.endTime) list = list.filter((i) => i.triggerTime <= `${params.endTime} 23:59:59`)
  return store.paginate(list, params.page, params.pageSize)
}

export function getBatchDetailMock(
  batchId: number,
  params: {
    page?: number
    pageSize?: number
    customerNo?: string
    receiverCrmId?: string
    receiverWecomId?: string
    senderWecomId?: string
    sendStatus?: string
  }
) {
  let list = store.details.filter((d) => d.batchId === batchId).sort((a, b) => b.taskNo - a.taskNo)
  if (params.customerNo) list = list.filter((i) => i.customerNo.includes(params.customerNo!.trim()))
  if (params.receiverCrmId) {
    list = list.filter((i) => i.receiverCrmId.includes(params.receiverCrmId!.trim()))
  }
  if (params.receiverWecomId) {
    list = list.filter((i) => i.receiverWecomId.includes(params.receiverWecomId!.trim()))
  }
  if (params.senderWecomId) {
    list = list.filter((i) => i.senderWecomId.includes(params.senderWecomId!.trim()))
  }
  if (params.sendStatus) list = list.filter((i) => i.sendStatus === params.sendStatus)
  return store.paginate(list, params.page, params.pageSize)
}

export function getFailDetailMock(
  batchId: number,
  reason: 'not_friend' | 'not_login' | 'receiver_id_error'
) {
  return store.details.filter((d) => d.batchId === batchId && d.failReason === reason)
}

export function getUpgradeRulesMock() {
  return [...store.upgradeRules]
}

export function saveUpgradeRuleMock(payload: Partial<UpgradeReassignRule> & { name: string }) {
  if (payload.pushStrategyId) {
    const s = store.strategies.find((i) => i.id === payload.pushStrategyId)
    if (!s || s.status !== 'enabled' || s.ruleType !== 'upgrade_sales') {
      throw new Error('所选推码策略已被禁用，请重新选择')
    }
    payload.pushStrategyName = s.name
  } else {
    payload.pushStrategyName = undefined
  }
  const t = store.nowStr()
  if (payload.id) {
    const idx = store.upgradeRules.findIndex((r) => r.id === payload.id)
    store.upgradeRules[idx] = {
      ...store.upgradeRules[idx],
      ...payload,
      updateBy: '当前用户',
      updateTime: t
    } as UpgradeReassignRule
    refreshReferenced()
    return store.upgradeRules[idx]
  }
  const row: UpgradeReassignRule = {
    id: store.allocRuleId(),
    name: payload.name,
    productName: payload.productName || '',
    status: 'enabled',
    pushStrategyId: payload.pushStrategyId,
    pushStrategyName: payload.pushStrategyName,
    updateBy: '当前用户',
    updateTime: t
  }
  store.upgradeRules.unshift(row)
  refreshReferenced()
  return row
}

export function getCsPlansMock() {
  return [...store.csPlans]
}

export function saveCsPlanMock(payload: Partial<CsPollingPlan> & { name: string }) {
  if (payload.pushStrategyId) {
    const s = store.strategies.find((i) => i.id === payload.pushStrategyId)
    if (!s || s.status !== 'enabled' || s.ruleType !== 'auto_cs') {
      throw new Error('所选推码策略已被禁用，请重新选择')
    }
    payload.pushStrategyName = s.name
  } else {
    payload.pushStrategyName = undefined
  }
  const t = store.nowStr()
  if (payload.id) {
    const idx = store.csPlans.findIndex((r) => r.id === payload.id)
    store.csPlans[idx] = {
      ...store.csPlans[idx],
      ...payload,
      updateBy: '当前用户',
      updateTime: t
    } as CsPollingPlan
    refreshReferenced()
    return store.csPlans[idx]
  }
  const row: CsPollingPlan = {
    id: store.allocCsId(),
    name: payload.name,
    status: 'enabled',
    pushStrategyId: payload.pushStrategyId,
    pushStrategyName: payload.pushStrategyName,
    updateBy: '当前用户',
    updateTime: t
  }
  store.csPlans.unshift(row)
  refreshReferenced()
  return row
}

export function getCustomersMock(params?: { name?: string }) {
  let list = [...store.customers]
  if (params?.name) list = list.filter((c) => c.name.includes(params.name!.trim()))
  return list
}

export function getCustomerMock(id: number) {
  const c = store.customers.find((i) => i.id === id)
  if (!c) throw new Error('客户不存在')
  return { ...c, phones: [...c.phones] }
}

export function getSalesAccountsMock(salesId: string) {
  return store.salesAccounts.filter((a) => a.salesId === salesId).map((a) => ({ ...a }))
}

export function getOneClickRecordsMock(customerId: number) {
  return store.oneClickRecords
    .filter((r) => r.customerId === customerId)
    .sort((a, b) => (a.sendTime < b.sendTime ? 1 : -1))
}

export function sendOneClickAddMock(payload: {
  customerId: number
  salesId: string
  salesName: string
  deptName: string
  accountId: string
  phone: string
  verifyMsg: string
}) {
  if (!payload.salesId) throw new Error('请选择销售')
  if (!payload.accountId) throw new Error('请选择销售企微账号')
  if (!payload.phone) throw new Error('请选择客户账号')
  if (!payload.verifyMsg?.trim()) throw new Error('请填写验证消息')
  if (payload.verifyMsg.length > 100) throw new Error('验证消息最多100字')
  const customer = store.customers.find((c) => c.id === payload.customerId)
  if (!customer) throw new Error('客户不存在')
  const account = store.salesAccounts.find((a) => a.id === payload.accountId)
  if (!account) throw new Error('请选择销售企微账号')
  if (!account.loggedIn) throw new Error('请使用所选企微账号登录句子平台后再操作')
  if (customer.isFriend && customer.salesId === payload.salesId) {
    throw new Error('已是好友关系，请勿重复添加')
  }
  if (account.todayCount >= 80) throw new Error('今日发送加微请求已达80次，明日再试')
  account.todayCount += 1
  const row: OneClickAddRecord = {
    id: store.allocRecordId(),
    customerId: payload.customerId,
    deptName: payload.deptName,
    employeeName: payload.salesName,
    corpName: account.label.split('-')[0],
    wecomAccount: account.label,
    customerAccount: payload.phone,
    wecomNickname: customer.wecomNickname,
    verifyMsg: payload.verifyMsg.trim(),
    channel: '一键加微',
    sendTime: store.nowStr()
  }
  store.oneClickRecords.unshift(row)
  return row
}

export function manualAssignMock(payload: {
  customerId: number
  receiverName: string
  syncFriend: boolean
  sendQr?: 'yes' | 'no'
}) {
  if (!payload.syncFriend) {
    if (!payload.sendQr) throw new Error('请选择是否给客户发送接收人企微二维码')
    if (payload.sendQr === 'yes') {
      const s = store.strategies.find((i) => i.ruleType === 'manual_sales' && i.status === 'enabled')
      if (!s) {
        throw new Error('推企微码策略暂无可用的推码策略，无法自动发送企微二维码')
      }
    }
  }
  return { ok: true }
}

export function createEmptyStrategyDraft(): Partial<WecomPushStrategy> {
  return {
    name: '',
    ruleType: 'repurchase_preassign',
    triggerMode: 'preassign_upload',
    plans: [emptyPlan()],
    qrTemplate: defaultQrTemplate(),
    remark: ''
  }
}
