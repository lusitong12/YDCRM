/**
 * 未加微预警配置 Mock
 */

import type {
  PageResult,
  WecomNotAddedAddStatus,
  WecomNotAddedAlertItem
} from '@/types/wecom-not-added-alert'
import { bizDeptOptions } from '@/mock/sales-intent/store'

let alertList: WecomNotAddedAlertItem[] = [
  {
    id: 1,
    name: '新购分配后未加微提醒',
    status: 'enabled',
    staffRoles: ['sales', 'cs'],
    notifyChannels: ['crm', 'wecom'],
    customerScope: 'all',
    addWechatStatuses: ['never'],
    conditions: [],
    employeeRemindMinutes: 30,
    employeeIntervalMinutes: 60,
    maxRemindTimes: 10,
    leaderRemindEnabled: 'disabled',
    leaderRemindMinutes: undefined,
    leaderIntervalMinutes: undefined,
    leaderTargets: [],
    autoEndEnabled: 'enabled',
    autoEndMinutes: 4320,
    deptIds: ['d3'],
    deptNames: ['营销服务中心-销售服务部-销售一部'],
    reminderDayType: 'workday',
    startTime: '09:00:00',
    endTime: '21:00:00',
    remark: '分配后30分钟首次提醒；计时起点=归属变更时间',
    createTime: '2026-09-01 10:00:00',
    updateBy: '管理员',
    updateTime: '2026-09-01 10:00:00'
  },
  {
    id: 2,
    name: '升级改派高意向未加微',
    status: 'disabled',
    staffRoles: ['sales'],
    notifyChannels: ['crm'],
    customerScope: 'all',
    addWechatStatuses: ['never', 'deleted'],
    conditions: [],
    employeeRemindMinutes: 15,
    employeeIntervalMinutes: 30,
    maxRemindTimes: 8,
    leaderRemindEnabled: 'enabled',
    leaderRemindMinutes: 60,
    leaderIntervalMinutes: 120,
    leaderTargets: ['direct'],
    autoEndEnabled: 'enabled',
    autoEndMinutes: 2880,
    deptIds: ['d2'],
    deptNames: ['营销服务中心-销售服务部'],
    reminderDayType: 'everyday',
    startTime: '08:30:00',
    endTime: '22:00:00',
    remark: '仅业务；CRM待办',
    createTime: '2026-09-10 14:20:00',
    updateBy: '运营小李',
    updateTime: '2026-09-12 09:10:00'
  }
]

function nowText() {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

function paginate<T>(list: T[], page = 1, pageSize = 20): PageResult<T> {
  const p = Number(page) || 1
  const size = Number(pageSize) || 20
  const start = (p - 1) * size
  return { list: list.slice(start, start + size), total: list.length }
}

function resolveDeptNames(ids: string[]) {
  return ids.map((id) => bizDeptOptions.find((d) => d.id === id)?.name || id)
}

function assertInt(n: number | undefined, label: string) {
  if (n == null || !Number.isInteger(n) || n < 1 || n > 9999) {
    throw new Error(`${label}需为1-9999的整数`)
  }
}

function validatePayload(payload: Partial<WecomNotAddedAlertItem>, excludeId?: number) {
  if (!payload.name?.trim()) throw new Error('请填写未加微预警名称')
  if (payload.name.length > 50) throw new Error('未加微预警名称最多50字')
  if (alertList.some((i) => i.name === payload.name && i.id !== excludeId)) {
    throw new Error('该未加微预警已存在')
  }
  if (!payload.staffRoles?.length) throw new Error('请选择提醒对象（业务/客服）')
  if (!payload.notifyChannels?.length) throw new Error('请选择提醒渠道')
  if (!payload.customerScope) throw new Error('请选择客户范围')
  if (!payload.addWechatStatuses?.length) throw new Error('请至少选择一种加微状态')
  if (payload.customerScope === 'condition') {
    if (!payload.conditions?.length) throw new Error('请配置客户筛选条件')
    const invalid = payload.conditions.some(
      (c) => !c.assignRuleTypes.length || !c.followStages.length || !c.intentLevels.length
    )
    if (invalid) throw new Error('请完善客户筛选条件（分配来源/阶段/意向）')
  }

  assertInt(payload.employeeRemindMinutes, '首次提醒时间')
  assertInt(payload.employeeIntervalMinutes, '提醒频率')
  if (payload.maxRemindTimes != null && payload.maxRemindTimes < 0) {
    throw new Error('最大提醒次数不能小于0')
  }

  if (!payload.leaderRemindEnabled) throw new Error('请填写领导提醒设置')
  if (payload.leaderRemindEnabled === 'enabled') {
    assertInt(payload.leaderRemindMinutes, '领导提醒时间')
    assertInt(payload.leaderIntervalMinutes, '领导提醒频率')
    if (!payload.leaderTargets?.length) throw new Error('请选择领导提醒对象')
    if (payload.leaderRemindMinutes! <= payload.employeeRemindMinutes!) {
      throw new Error('领导提醒时间应大于员工首次提醒时间')
    }
  }

  if (!payload.autoEndEnabled) throw new Error('请填写自动结束设置')
  if (payload.autoEndEnabled === 'enabled') {
    assertInt(payload.autoEndMinutes, '自动结束时间')
    const base = payload.leaderRemindEnabled === 'enabled' ? payload.leaderRemindMinutes! : payload.employeeRemindMinutes!
    if (payload.autoEndMinutes! <= base) {
      throw new Error('自动结束时间应大于提醒时间')
    }
  }

  if (!payload.deptIds?.length) throw new Error('请选择适用部门')
  if (!payload.reminderDayType) throw new Error('请选择提醒日类型')
  if (!payload.startTime || !payload.endTime) throw new Error('请选择提醒时段')
  if (payload.endTime <= payload.startTime) throw new Error('结束时间必须大于开始时间')
  if (payload.remark && payload.remark.length > 100) throw new Error('备注最多100字')
}

export function getWecomNotAddedAlertListMock(params: {
  page?: number
  pageSize?: number
  name?: string
  status?: string
  deptIds?: string[]
  staffRoles?: string[]
  notifyChannels?: string[]
  reminderDayTypes?: string[]
  leaderRemindEnabled?: string
  autoEndEnabled?: string
}) {
  let list = [...alertList].sort((a, b) => (a.createTime < b.createTime ? 1 : -1))
  if (params.name) list = list.filter((i) => i.name.includes(params.name!.trim()))
  if (params.status) list = list.filter((i) => i.status === params.status)
  if (params.leaderRemindEnabled) {
    list = list.filter((i) => i.leaderRemindEnabled === params.leaderRemindEnabled)
  }
  if (params.autoEndEnabled) {
    list = list.filter((i) => i.autoEndEnabled === params.autoEndEnabled)
  }
  if (params.deptIds?.length) {
    list = list.filter((i) => params.deptIds!.some((id) => i.deptIds.includes(id)))
  }
  if (params.reminderDayTypes?.length) {
    list = list.filter((i) => params.reminderDayTypes!.includes(i.reminderDayType))
  }
  if (params.staffRoles?.length) {
    list = list.filter((i) => params.staffRoles!.some((r) => i.staffRoles.includes(r as any)))
  }
  if (params.notifyChannels?.length) {
    list = list.filter((i) => params.notifyChannels!.some((c) => i.notifyChannels.includes(c as any)))
  }
  return paginate(list, params.page, params.pageSize)
}

function toItem(payload: Partial<WecomNotAddedAlertItem> & { name: string }) {
  const deptIds = [...(payload.deptIds || [])]
  return {
    name: payload.name.trim(),
    staffRoles: [...(payload.staffRoles || [])],
    notifyChannels: [...(payload.notifyChannels || [])],
    customerScope: payload.customerScope || 'all',
    addWechatStatuses: [
      ...(payload.addWechatStatuses?.length
        ? payload.addWechatStatuses
        : (['never'] as WecomNotAddedAddStatus[]))
    ],
    conditions:
      payload.customerScope === 'condition'
        ? (payload.conditions || []).map((c) => ({
            assignRuleTypes: [...c.assignRuleTypes],
            followStages: [...c.followStages],
            intentLevels: [...c.intentLevels]
          }))
        : [],
    employeeRemindMinutes: payload.employeeRemindMinutes!,
    employeeIntervalMinutes: payload.employeeIntervalMinutes!,
    maxRemindTimes: payload.maxRemindTimes ?? 0,
    leaderRemindEnabled: payload.leaderRemindEnabled || 'disabled',
    leaderRemindMinutes:
      payload.leaderRemindEnabled === 'enabled' ? payload.leaderRemindMinutes : undefined,
    leaderIntervalMinutes:
      payload.leaderRemindEnabled === 'enabled' ? payload.leaderIntervalMinutes : undefined,
    leaderTargets:
      payload.leaderRemindEnabled === 'enabled' ? [...(payload.leaderTargets || [])] : [],
    autoEndEnabled: payload.autoEndEnabled || 'disabled',
    autoEndMinutes: payload.autoEndEnabled === 'enabled' ? payload.autoEndMinutes : undefined,
    deptIds,
    deptNames: resolveDeptNames(deptIds),
    reminderDayType: payload.reminderDayType!,
    startTime: payload.startTime!,
    endTime: payload.endTime!,
    remark: payload.remark || ''
  }
}

export function saveWecomNotAddedAlertMock(payload: Partial<WecomNotAddedAlertItem> & { name: string }) {
  validatePayload(payload, payload.id)
  const data = toItem(payload)
  if (payload.id) {
    const item = alertList.find((i) => i.id === payload.id)
    if (!item) throw new Error('未加微预警不存在')
    if (item.status === 'enabled') throw new Error('启用状态的未加微预警不可编辑')
    Object.assign(item, data, { updateBy: '管理员', updateTime: nowText() })
    return item
  }
  const item: WecomNotAddedAlertItem = {
    id: Date.now(),
    status: 'enabled',
    ...data,
    createTime: nowText(),
    updateBy: '管理员',
    updateTime: nowText()
  }
  alertList.unshift(item)
  return item
}

export function batchEnableWecomNotAddedAlertMock(ids: number[]) {
  if (!ids.length) throw new Error('请选择要启用的规则')
  alertList.filter((i) => ids.includes(i.id)).forEach((i) => {
    i.status = 'enabled'
    i.updateBy = '管理员'
    i.updateTime = nowText()
  })
  return { success: true }
}

export function batchDisableWecomNotAddedAlertMock(ids: number[]) {
  if (!ids.length) throw new Error('请选择要禁用的规则')
  alertList.filter((i) => ids.includes(i.id)).forEach((i) => {
    i.status = 'disabled'
    i.updateBy = '管理员'
    i.updateTime = nowText()
  })
  return { success: true }
}

export function batchDeleteWecomNotAddedAlertMock(ids: number[]) {
  if (!ids.length) throw new Error('请选择要删除的规则')
  if (alertList.some((i) => ids.includes(i.id) && i.status === 'enabled')) {
    throw new Error('启用状态的未加微预警不可删除')
  }
  alertList = alertList.filter((i) => !ids.includes(i.id))
  return { success: true }
}
