/**
 * 电销资源管理 Mock（模块级持久化）
 */

import type {
  CsPollingPayload,
  CsPollingQuery,
  TeleOption,
  UpgradeReassignPayload,
  UpgradeReassignQuery,
  UpgradeReassignRule
} from '@/types/tele-resource'
import {
  coordinatorOptions,
  deptTree,
  pollingTableOptions,
  preferStrategyOptions,
  productLineOptions,
  productOptions,
  servicePeriodOptions,
  versionOptions,
  wecomCsStrategies,
  wecomUpgradeStrategies
} from './meta'
import * as store from './store'

function nowText() {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

function findOptionLabel(list: TeleOption[], value?: string | number) {
  if (value === undefined || value === null || value === '') return ''
  return list.find((i) => i.value === value)?.label || String(value)
}

function formatSalePriceText(prices: string[]) {
  return prices
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => (p.endsWith('元') ? p : `${p}元`))
    .join('、')
}

/** 升级再分配规则列表 */
export function getUpgradeRulesMock(params: UpgradeReassignQuery = {}) {
  const page = Number(params.page) || 1
  const pageSize = Number(params.pageSize) || 20
  let list = [...store.upgradeRules]
  if (params.productName) {
    list = list.filter((i) => i.productName.includes(String(params.productName)))
  }
  if (params.beforeDeptName) {
    list = list.filter((i) => i.beforeDeptName.includes(String(params.beforeDeptName)))
  }
  if (params.afterDeptName) {
    list = list.filter((i) => i.afterDeptOrStaff.includes(String(params.afterDeptName)))
  }
  if (params.versionName) {
    list = list.filter((i) => i.versionName.includes(String(params.versionName)))
  }
  if (params.pendingAssign !== undefined && params.pendingAssign !== null && params.pendingAssign !== '') {
    const flag = Number(params.pendingAssign) === 1
    list = list.filter((i) => i.pendingAssign === flag)
  }
  const total = list.length
  const start = (page - 1) * pageSize
  return { list: list.slice(start, start + pageSize), total }
}

/** 保存升级再分配规则 */
export function saveUpgradeRuleMock(payload: UpgradeReassignPayload) {
  const salePrices = (payload.salePrices || []).map((p) => String(p).trim()).filter(Boolean)
  const salePriceText = formatSalePriceText(salePrices.length ? salePrices : ['0'])
  const wecomStrategyName =
    payload.wecomStrategyName ||
    findOptionLabel(wecomUpgradeStrategies, payload.wecomStrategyId)
  const assignMode = payload.assignMode || 'manual'
  const pollingRule = assignMode === 'auto_staff' ? payload.pollingRule || '自动轮询' : '-'
  const afterDeptOrStaff =
    payload.afterDeptOrStaff ||
    (payload.receiveTarget === 'staff'
      ? `${payload.receiveDeptName}/${payload.staffScope || '指定员工'}`
      : payload.receiveDeptName)

  if (payload.id) {
    const idx = store.upgradeRules.findIndex((i) => i.id === payload.id)
    if (idx < 0) throw new Error('规则不存在')
    store.upgradeRules[idx] = {
      ...store.upgradeRules[idx],
      ...payload,
      salePrices,
      salePriceText,
      wecomStrategyName,
      assignMode,
      pollingRule,
      afterDeptOrStaff,
      updateBy: '当前用户',
      updateTime: nowText()
    }
    return store.upgradeRules[idx]
  }

  const row: UpgradeReassignRule = {
    id: store.allocUpgradeId(),
    productName: payload.productName,
    versionName: payload.versionName || '',
    servicePeriod: payload.servicePeriod || '',
    salePrices,
    salePriceText,
    beforeDeptName: payload.beforeDeptName || '未命名部门',
    afterDeptOrStaff,
    assignMode,
    pollingRule,
    wecomStrategyName,
    wecomStrategyId: payload.wecomStrategyId,
    pendingAssign: Boolean(payload.pendingAssign),
    beforeDeptIds: payload.beforeDeptIds || [],
    receiveProductLine: payload.receiveProductLine,
    receiveTarget: payload.receiveTarget || 'department',
    receiveDeptName: payload.receiveDeptName,
    assignTiming: payload.assignTiming || 'on_open',
    staffScope: payload.staffScope || '',
    updateBy: '当前用户',
    updateTime: nowText()
  }
  store.upgradeRules.unshift(row)
  return row
}

/** 删除升级再分配规则 */
export function deleteUpgradeRuleMock(id: number) {
  const idx = store.upgradeRules.findIndex((i) => i.id === id)
  if (idx < 0) throw new Error('规则不存在')
  store.upgradeRules.splice(idx, 1)
  return true
}

/** 客服轮询方案列表 */
export function getCsPlansMock(params: CsPollingQuery = {}) {
  const page = Number(params.page) || 1
  const pageSize = Number(params.pageSize) || 20
  let list = [...store.csPlans]
  if (params.productName) {
    list = list.filter((i) => i.productName.includes(String(params.productName)))
  }
  if (params.pollingTableName) {
    list = list.filter((i) => i.pollingTableName.includes(String(params.pollingTableName)))
  }
  if (params.preferStrategyName) {
    list = list.filter((i) => i.preferStrategyName.includes(String(params.preferStrategyName)))
  }
  if (params.versionName) {
    list = list.filter((i) => i.versionName.includes(String(params.versionName)))
  }
  if (params.servicePeriod) {
    list = list.filter((i) => i.servicePeriod.includes(String(params.servicePeriod)))
  }
  const total = list.length
  const start = (page - 1) * pageSize
  return { list: list.slice(start, start + pageSize), total }
}

/** 保存客服轮询方案 */
export function saveCsPlanMock(payload: CsPollingPayload) {
  const wecomStrategyName =
    payload.wecomStrategyName || findOptionLabel(wecomCsStrategies, payload.wecomStrategyId)
  if (payload.id) {
    const idx = store.csPlans.findIndex((i) => i.id === payload.id)
    if (idx < 0) throw new Error('方案不存在')
    store.csPlans[idx] = {
      ...store.csPlans[idx],
      ...payload,
      wecomStrategyName,
      updateBy: '当前用户',
      updateTime: nowText()
    }
    return store.csPlans[idx]
  }
  const row = {
    id: store.allocCsId(),
    productName: payload.productName,
    versionName: payload.versionName || '',
    servicePeriod: payload.servicePeriod || '',
    pollingTableName: payload.pollingTableName,
    pollingTableId: payload.pollingTableId,
    preferStrategyName: payload.preferStrategyName || '',
    coordinatorCs: payload.coordinatorCs || '',
    wecomStrategyName,
    wecomStrategyId: payload.wecomStrategyId,
    updateBy: '当前用户',
    updateTime: nowText(),
    createBy: '当前用户',
    createTime: nowText()
  }
  store.csPlans.unshift(row)
  return row
}

/** 元数据：部门树与选项 */
export function getTeleMetaMock() {
  return {
    deptTree,
    productOptions,
    versionOptions,
    servicePeriodOptions,
    wecomUpgradeStrategies,
    wecomCsStrategies,
    productLineOptions,
    pollingTableOptions,
    preferStrategyOptions,
    coordinatorOptions
  }
}
