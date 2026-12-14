/**
 * 客响预警配置 Mock（V1.2.4.2 领导提醒 / 自动结束）
 */

import type { KexiangAlertItem, PageResult } from '@/types/kexiang-alert'
import { bizDeptOptions } from '@/mock/sales-intent/store'

let alertList: KexiangAlertItem[] = [
  {
    id: 1,
    name: '销售一部工作日预警',
    status: 'enabled',
    customerScope: 'all',
    conditions: [],
    excludeDeletedWecomFriend: 'enabled',
    employeeRemindMinutes: 10,
    employeeIntervalMinutes: 30,
    leaderRemindEnabled: 'disabled',
    leaderRemindMinutes: undefined,
    leaderIntervalMinutes: undefined,
    leaderTargets: [],
    autoEndEnabled: 'enabled',
    autoEndMinutes: 240,
    deptIds: ['d3'],
    deptNames: ['营销服务中心-销售服务部-销售一部'],
    reminderDayType: 'workday',
    startTime: '09:00:00',
    endTime: '21:00:00',
    remark: '历史配置：领导提醒默认禁用',
    createTime: '2026-07-01 10:00:00',
    updateBy: '管理员',
    updateTime: '2026-07-01 10:00:00'
  },
  {
    id: 2,
    name: '高意向客户节假日预警',
    status: 'disabled',
    customerScope: 'condition',
    excludeDeletedWecomFriend: 'disabled',
    conditions: [
      {
        followStages: ['B0级（员工报价）', 'B1级（群报价）'],
        intentLevels: ['意向强烈', '有意向']
      }
    ],
    employeeRemindMinutes: 5,
    employeeIntervalMinutes: 15,
    leaderRemindEnabled: 'enabled',
    leaderRemindMinutes: 30,
    leaderIntervalMinutes: 60,
    leaderTargets: ['direct', 'skipLevel'],
    autoEndEnabled: 'enabled',
    autoEndMinutes: 180,
    deptIds: ['d2'],
    deptNames: ['营销服务中心-销售服务部'],
    reminderDayType: 'holiday',
    startTime: '10:00:00',
    endTime: '20:00:00',
    remark: '节假日高意向 + 领导催办',
    createTime: '2026-07-05 14:20:00',
    updateBy: '运营小李',
    updateTime: '2026-07-08 09:10:00'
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

function validatePayload(payload: Partial<KexiangAlertItem>, excludeId?: number) {
  if (!payload.name?.trim()) throw new Error('请填写客响预警名称')
  if (payload.name.length > 50) throw new Error('客响预警名称最多50字')
  if (alertList.some((i) => i.name === payload.name && i.id !== excludeId)) {
    throw new Error('该客响预警已存在')
  }
  if (!payload.customerScope) throw new Error('请选择客户范围')
  if (
    payload.excludeDeletedWecomFriend &&
    payload.excludeDeletedWecomFriend !== 'enabled' &&
    payload.excludeDeletedWecomFriend !== 'disabled'
  ) {
    throw new Error('请正确配置是否排除已删企微好友')
  }
  if (payload.customerScope === 'condition') {
    if (!payload.conditions?.length) throw new Error('请配置客户范围获取条件')
    const invalid = payload.conditions.some((c) => !c.followStages.length || !c.intentLevels.length)
    if (invalid) throw new Error('请配置客户范围获取条件')
  }

  assertInt(payload.employeeRemindMinutes, '员工提醒设置')
  assertInt(payload.employeeIntervalMinutes, '员工提醒设置')

  if (!payload.leaderRemindEnabled) throw new Error('请填写领导提醒设置')
  if (payload.leaderRemindEnabled === 'enabled') {
    assertInt(payload.leaderRemindMinutes, '领导提醒设置')
    assertInt(payload.leaderIntervalMinutes, '领导提醒设置')
    if (!payload.leaderTargets?.length) throw new Error('请填写领导提醒设置')
    if (payload.leaderRemindMinutes! <= payload.employeeRemindMinutes!) {
      throw new Error('领导提醒设置的提醒时间应大于员工提醒设置的提醒时间')
    }
  }

  if (!payload.autoEndEnabled) throw new Error('请填写自动结束提醒')
  if (payload.autoEndEnabled === 'enabled') {
    assertInt(payload.autoEndMinutes, '自动结束提醒')
    if (payload.leaderRemindEnabled === 'enabled') {
      if (payload.autoEndMinutes! <= payload.leaderRemindMinutes!) {
        throw new Error('结束提醒时间应大于领导提醒设置的提醒时间')
      }
    } else if (payload.autoEndMinutes! <= payload.employeeRemindMinutes!) {
      throw new Error('结束提醒时间应大于员工提醒设置的提醒时间')
    }
  }

  if (!payload.deptIds?.length) throw new Error('请填写适用部门')
  if (!payload.reminderDayType) throw new Error('请填写提醒时间')
  if (!payload.startTime) throw new Error('请选择开始时间')
  if (!payload.endTime) throw new Error('请选择结束时间')
  if (payload.endTime <= payload.startTime) throw new Error('结束时间必须大于开始时间')
  if (payload.remark && payload.remark.length > 100) throw new Error('备注最多100字')
}

/** 列表 */
export function getKexiangAlertListMock(params: {
  page?: number
  pageSize?: number
  name?: string
  status?: string
  deptIds?: string[]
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
  return paginate(list, params.page, params.pageSize)
}

function toItem(
  payload: Partial<KexiangAlertItem> & { name: string },
  base?: KexiangAlertItem
): Omit<KexiangAlertItem, 'id' | 'status' | 'createTime' | 'updateBy' | 'updateTime'> {
  const deptIds = [...(payload.deptIds || [])]
  return {
    name: payload.name.trim(),
    customerScope: payload.customerScope || 'all',
    excludeDeletedWecomFriend: payload.excludeDeletedWecomFriend ?? 'enabled',
    conditions:
      payload.customerScope === 'condition' ? (payload.conditions || []).map((c) => ({ ...c })) : [],
    employeeRemindMinutes: payload.employeeRemindMinutes!,
    employeeIntervalMinutes: payload.employeeIntervalMinutes!,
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
    remark: payload.remark || base?.remark || ''
  }
}

/** 保存 */
export function saveKexiangAlertMock(payload: Partial<KexiangAlertItem> & { name: string }) {
  validatePayload(payload, payload.id)
  const data = toItem(payload)
  if (payload.id) {
    const item = alertList.find((i) => i.id === payload.id)
    if (!item) throw new Error('客响预警不存在')
    if (item.status === 'enabled') throw new Error('启用状态的客响预警不可编辑')
    Object.assign(item, data, { updateBy: '管理员', updateTime: nowText() })
    return item
  }
  const item: KexiangAlertItem = {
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

export function batchEnableKexiangAlertMock(ids: number[]) {
  if (!ids.length) throw new Error('请选择要启用的客响预警')
  const rows = alertList.filter((i) => ids.includes(i.id))
  if (rows.some((i) => i.status === 'enabled')) throw new Error('已启用的客响预警不可操作启用')
  const time = nowText()
  rows.forEach((i) => {
    i.status = 'enabled'
    i.updateBy = '管理员'
    i.updateTime = time
  })
  return { success: true }
}

export function batchDisableKexiangAlertMock(ids: number[]) {
  if (!ids.length) throw new Error('请选择要禁用的客响预警')
  const rows = alertList.filter((i) => ids.includes(i.id))
  if (rows.some((i) => i.status === 'disabled')) throw new Error('已禁用的客响预警不可操作禁用')
  const time = nowText()
  rows.forEach((i) => {
    i.status = 'disabled'
    i.updateBy = '管理员'
    i.updateTime = time
  })
  return { success: true }
}

export function batchDeleteKexiangAlertMock(ids: number[]) {
  if (!ids.length) throw new Error('请选择要删除的客响预警')
  const rows = alertList.filter((i) => ids.includes(i.id))
  if (rows.some((i) => i.status === 'enabled')) throw new Error('启用状态的客响预警不可删除')
  alertList = alertList.filter((i) => !ids.includes(i.id))
  return { success: true }
}
