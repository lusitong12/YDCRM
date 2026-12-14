/**
 * 销售 SOP · 行为库 Mock
 */

import type { SopBehaviorItem, SopEnableStatus } from '@/types/sop-behavior'
import { formatBehaviorDefinition } from '@/types/sop-behavior'
import { rebuildSopRefFlags } from '@/mock/sop-flow/rebuild-refs'
import { sopBehaviorDb } from './store'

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

export function getSopBehaviorListMock(params: {
  page?: number
  pageSize?: number
  name?: string
  behaviorType?: string
  status?: string
}) {
  let list = [...sopBehaviorDb.list].sort((a, b) => a.sort - b.sort)
  if (params.name?.trim()) {
    const q = params.name.trim()
    list = list.filter((i) => i.name.includes(q))
  }
  if (params.behaviorType) {
    list = list.filter((i) => i.behaviorType === params.behaviorType)
  }
  if (params.status) {
    list = list.filter((i) => i.status === params.status)
  }
  return paginate(list, params.page, params.pageSize)
}

export function getSopBehaviorDetailMock(id: number) {
  const item = sopBehaviorDb.list.find((i) => i.id === id)
  if (!item) throw new Error('行为不存在')
  return { ...item, conditionRule: item.conditionRule ? { ...item.conditionRule } : undefined }
}

export function saveSopBehaviorMock(
  payload: Partial<SopBehaviorItem> & {
    name: string
    handlerRole: SopBehaviorItem['handlerRole']
    behaviorType: SopBehaviorItem['behaviorType']
    summary: string
    metricType: SopBehaviorItem['metricType']
    status: SopEnableStatus
  }
) {
  const name = payload.name?.trim()
  if (!name) throw new Error('请填写行为名称')
  if (name.length > 50) throw new Error('行为名称最多50字')
  if (!payload.handlerRole) throw new Error('请选择处理类型')
  if (!payload.behaviorType) throw new Error('请选择行为类型')
  if (!payload.summary?.trim()) throw new Error('请填写行为概述')
  if (payload.summary.trim().length > 500) throw new Error('行为概述最多500字')
  if (!payload.metricType) throw new Error('请选择指标类型')

  if (payload.handlerRole === 'manual') {
    if (payload.behaviorType !== 'outbound_call') {
      throw new Error('人工处理仅支持外呼任务')
    }
    if (payload.metricType !== 'call_duration') {
      throw new Error('外呼任务指标须为通话时长')
    }
  }
  if (payload.handlerRole === 'system') {
    if (payload.behaviorType === 'outbound_call') {
      throw new Error('系统处理不支持外呼任务')
    }
    if (payload.behaviorType === 'overdue_tag' && payload.metricType !== 'tag_overdue') {
      throw new Error('逾期打标指标须为原任务打逾期标签')
    }
    if (payload.behaviorType === 'cancel_task' && payload.metricType !== 'auto_cancel') {
      throw new Error('取消任务指标须为原任务自动取消')
    }
  }

  if (payload.metricType === 'call_duration') {
    const rule = payload.conditionRule
    if (!rule?.operator || rule.offset == null || !rule.unit) {
      throw new Error('请填写条件规则')
    }
    if (!Number.isInteger(rule.offset) || rule.offset < 0 || rule.offset > 9999) {
      throw new Error('偏移量须为4位以内自然数')
    }
  }

  const dup = sopBehaviorDb.list.find(
    (i) => i.name === name && (!payload.id || i.id !== payload.id)
  )
  if (dup) throw new Error('该行为已存在')

  if (payload.id) {
    const item = sopBehaviorDb.list.find((i) => i.id === payload.id)
    if (!item) throw new Error('行为不存在')
    if (item.status === 'enabled') throw new Error('已启用的行为不可编辑，请先禁用')
    Object.assign(item, {
      name,
      handlerRole: payload.handlerRole,
      behaviorType: payload.behaviorType,
      summary: payload.summary.trim(),
      status: payload.status,
      metricType: payload.metricType,
      conditionRule:
        payload.metricType === 'call_duration' && payload.conditionRule
          ? { ...payload.conditionRule }
          : undefined,
      updateBy: '当前用户',
      updateTime: nowText()
    })
    return item
  }

  const maxSort = sopBehaviorDb.list.reduce((m, i) => Math.max(m, i.sort), 0)
  const item: SopBehaviorItem = {
    id: Date.now(),
    sort: maxSort + 1,
    name,
    handlerRole: payload.handlerRole,
    behaviorType: payload.behaviorType,
    summary: payload.summary.trim(),
    status: payload.status || 'enabled',
    metricType: payload.metricType,
    conditionRule:
      payload.metricType === 'call_duration' && payload.conditionRule
        ? { ...payload.conditionRule }
        : undefined,
    referencedBySop: false,
    referencedByEnabledSop: false,
    updateBy: '当前用户',
    updateTime: nowText(),
    createTime: nowText()
  }
  sopBehaviorDb.list.push(item)
  return item
}

export function batchEnableSopBehaviorMock(ids: number[]) {
  if (!ids.length) throw new Error('请选择要启用的行为')
  const items = sopBehaviorDb.list.filter((i) => ids.includes(i.id))
  if (items.some((i) => i.status === 'enabled')) {
    throw new Error('已启用的行为不可操作启用')
  }
  const time = nowText()
  items.forEach((i) => {
    i.status = 'enabled'
    i.updateBy = '当前用户'
    i.updateTime = time
  })
  return true
}

export function batchDisableSopBehaviorMock(ids: number[]) {
  if (!ids.length) throw new Error('请选择要禁用的行为')
  const items = sopBehaviorDb.list.filter((i) => ids.includes(i.id))
  if (items.some((i) => i.status === 'disabled')) {
    throw new Error('已禁用的行为不可操作禁用')
  }
  const time = nowText()
  items.forEach((i) => {
    i.status = 'disabled'
    i.updateBy = '当前用户'
    i.updateTime = time
  })
  return {
    hasEnabledSopRef: items.some((i) => i.referencedByEnabledSop)
  }
}

export function batchDeleteSopBehaviorMock(ids: number[]) {
  if (!ids.length) throw new Error('请选择要删除的行为')
  const items = sopBehaviorDb.list.filter((i) => ids.includes(i.id))
  if (items.some((i) => i.status === 'enabled')) {
    throw new Error('启用状态的行为不可删除')
  }
  if (items.some((i) => i.referencedBySop)) {
    throw new Error('已被SOP引用不可删除')
  }
  sopBehaviorDb.list = sopBehaviorDb.list.filter((i) => !ids.includes(i.id))
  return true
}

export function reorderSopBehaviorMock(orderedIds: number[]) {
  orderedIds.forEach((id, index) => {
    const item = sopBehaviorDb.list.find((i) => i.id === id)
    if (item) item.sort = index + 1
  })
  return true
}

export function previewBehaviorDefMock(item: SopBehaviorItem) {
  return formatBehaviorDefinition(item)
}

/** 行为库入口加载时按流程图回写引用标记 */
rebuildSopRefFlags()
