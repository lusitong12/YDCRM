/**
 * 销售 SOP · 事件配置 Mock
 */

import type { SopEnableStatus, SopEventItem, SopEventType } from '@/types/sop-event'
import { EVENT_TYPE_ORDER, summarizeEventTrigger } from '@/types/sop-event'
import { rebuildSopRefFlags } from '@/mock/sop-flow/rebuild-refs'
import { indicatorOptions, sopEventDb } from './store'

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

function validateTrigger(eventType: SopEventType, trigger: SopEventItem['trigger']) {
  if (eventType === 'task_status') {
    if (!trigger.taskStatus) throw new Error('请填写触发条件')
    if (
      trigger.taskStatus === 'incomplete' &&
      trigger.overdueEnabled &&
      (trigger.overdueOffset == null || !trigger.overdueUnit)
    ) {
      throw new Error('请填写触发条件')
    }
  }
  if (eventType === 'time') {
    if (!trigger.timeAnchor) throw new Error('请填写触发条件')
    if (trigger.timeAnchor === 'daily_fixed' && !trigger.dailyTime) {
      throw new Error('请填写触发条件')
    }
    if (trigger.timeAnchor !== 'daily_fixed') {
      if (!trigger.timeMode) throw new Error('请填写触发条件')
      // 「此刻」无需偏移量；before/after 必须填写
      if (trigger.timeMode !== 'now' && (trigger.timeOffset == null || !trigger.timeUnit)) {
        throw new Error('请填写触发条件')
      }
    }
  }
  if (eventType === 'live_room') {
    if (!trigger.liveLesson || !trigger.liveAction) throw new Error('请填写触发条件')
    if (trigger.liveAction === 'exit' && (trigger.liveOffset == null || !trigger.liveUnit)) {
      throw new Error('请填写触发条件')
    }
  }
  if (eventType === 'course') {
    if (!trigger.courseLesson || !trigger.courseStatusKind || !trigger.courseStatusValue) {
      throw new Error('请填写触发条件')
    }
  }
  if (eventType === 'claim_indicator') {
    if (!trigger.indicatorIds?.length || !trigger.claimStatus) {
      throw new Error('请填写触发条件')
    }
  }
  if (eventType === 'ai_capture' && !trigger.aiAction) {
    throw new Error('请填写触发条件')
  }
  if (eventType === 'agent' && !trigger.agentAction) {
    throw new Error('请填写触发条件')
  }
}

export function getSopEventListMock(params: {
  page?: number
  pageSize?: number
  name?: string
  eventType?: string
  status?: string
}) {
  let list = [...sopEventDb.list]
  if (params.name?.trim()) list = list.filter((i) => i.name.includes(params.name!.trim()))
  if (params.eventType) list = list.filter((i) => i.eventType === params.eventType)
  if (params.status) list = list.filter((i) => i.status === params.status)
  // 按事件类型预定义顺序，同类型内按创建时间倒序
  list.sort((a, b) => {
    const ta = EVENT_TYPE_ORDER.indexOf(a.eventType)
    const tb = EVENT_TYPE_ORDER.indexOf(b.eventType)
    if (ta !== tb) return ta - tb
    return b.createTime.localeCompare(a.createTime)
  })
  return paginate(list, params.page, params.pageSize)
}

export function getSopEventDetailMock(id: number) {
  const item = sopEventDb.list.find((i) => i.id === id)
  if (!item) throw new Error('事件不存在')
  return { ...item, trigger: { ...item.trigger } }
}

export function getIndicatorOptionsMock(keyword?: string) {
  let list = [...indicatorOptions]
  if (keyword?.trim()) list = list.filter((i) => i.name.includes(keyword.trim()))
  return list
}

export function saveSopEventMock(
  payload: Partial<SopEventItem> & {
    name: string
    eventType: SopEventType
    summary: string
    status: SopEnableStatus
    trigger: SopEventItem['trigger']
  }
) {
  const name = payload.name?.trim()
  if (!name) throw new Error('请填写事件名称')
  if (name.length > 50) throw new Error('事件名称最多50字')
  if (!payload.eventType) throw new Error('请选择事件类型')
  if (!payload.summary?.trim()) throw new Error('请填写事件概述')
  if (payload.summary.trim().length > 500) throw new Error('事件概述最多500字')
  validateTrigger(payload.eventType, payload.trigger || {})

  const trigger = { ...payload.trigger }
  if (payload.eventType === 'claim_indicator' && trigger.indicatorIds?.length) {
    trigger.indicatorNames = trigger.indicatorIds.map(
      (id) => indicatorOptions.find((o) => o.id === id)?.name || id
    )
  }

  const dup = sopEventDb.list.find(
    (i) => i.name === name && (!payload.id || i.id !== payload.id)
  )
  if (dup) throw new Error('该事件已存在')

  const triggerSummary = summarizeEventTrigger(payload.eventType, trigger)

  if (payload.id) {
    const item = sopEventDb.list.find((i) => i.id === payload.id)
    if (!item) throw new Error('事件不存在')
    if (item.status === 'enabled') throw new Error('已启用的事件不可编辑，请先禁用')
    Object.assign(item, {
      name,
      eventType: payload.eventType,
      summary: payload.summary.trim(),
      status: payload.status,
      trigger,
      triggerSummary,
      updateBy: '当前用户',
      updateTime: nowText()
    })
    return item
  }

  const item: SopEventItem = {
    id: Date.now(),
    name,
    eventType: payload.eventType,
    summary: payload.summary.trim(),
    status: payload.status || 'enabled',
    trigger,
    triggerSummary,
    referencedBySop: false,
    referencedByEnabledSop: false,
    updateBy: '当前用户',
    updateTime: nowText(),
    createTime: nowText()
  }
  sopEventDb.list.push(item)
  return item
}

export function batchEnableSopEventMock(ids: number[]) {
  if (!ids.length) throw new Error('请选择要启用的事件')
  const items = sopEventDb.list.filter((i) => ids.includes(i.id))
  if (items.some((i) => i.status === 'enabled')) throw new Error('已启用的事件不可操作启用')
  const time = nowText()
  items.forEach((i) => {
    i.status = 'enabled'
    i.updateBy = '当前用户'
    i.updateTime = time
  })
  return true
}

export function batchDisableSopEventMock(ids: number[]) {
  if (!ids.length) throw new Error('请选择要禁用的事件')
  const items = sopEventDb.list.filter((i) => ids.includes(i.id))
  if (items.some((i) => i.status === 'disabled')) throw new Error('已禁用的事件不可操作禁用')
  const time = nowText()
  items.forEach((i) => {
    i.status = 'disabled'
    i.updateBy = '当前用户'
    i.updateTime = time
  })
  return { hasEnabledSopRef: items.some((i) => i.referencedByEnabledSop) }
}

export function batchDeleteSopEventMock(ids: number[]) {
  if (!ids.length) throw new Error('请选择要删除的事件')
  const items = sopEventDb.list.filter((i) => ids.includes(i.id))
  if (items.some((i) => i.status === 'enabled')) throw new Error('启用状态的事件不可删除')
  if (items.some((i) => i.referencedBySop)) throw new Error('已被SOP引用不可删除')
  sopEventDb.list = sopEventDb.list.filter((i) => !ids.includes(i.id))
  return true
}

/** 事件配置入口加载时按流程图回写引用标记 */
rebuildSopRefFlags()
