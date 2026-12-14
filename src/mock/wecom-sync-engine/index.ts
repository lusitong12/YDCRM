/**
 * 企微同步引擎 Mock 接口
 */

import type {
  PageResult,
  SyncFrequency,
  SyncTagItem,
  TagDictItem,
  UpdateRule,
  ValidityType,
  WecomEngineSyncLog,
  WecomPath,
  WecomSyncStrategy
} from '@/types/wecom-sync-engine'
import { calcStrategyStatus } from '@/types/wecom-sync-engine'
import * as store from './store'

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
  return ids.map((id) => store.bizDeptOptions.find((d) => d.id === id)?.name || id)
}

function resolveAudience(audienceTagIds: string[] | undefined) {
  const ids = audienceTagIds || []
  if (!ids.length) return { audience: '全部客户', audienceTagIds: [] as string[] }
  const names = ids
    .map((id) => store.intentTagDict.find((t) => t.id === id)?.name || id)
    .filter(Boolean)
  return { audience: names.join('、') || '全部客户', audienceTagIds: [...ids] }
}

function parseTime(text: string | null) {
  if (!text) return null
  return new Date(text.replace(/-/g, '/')).getTime()
}

/** 区间重叠：永久视为 [−∞, +∞] */
function rangesOverlap(
  a: { validityType: ValidityType; validFrom: string | null; validTo: string | null },
  b: { validityType: ValidityType; validFrom: string | null; validTo: string | null }
) {
  const aStart = a.validityType === 'permanent' ? -Infinity : (parseTime(a.validFrom) ?? -Infinity)
  const aEnd = a.validityType === 'permanent' ? Infinity : (parseTime(a.validTo) ?? Infinity)
  const bStart = b.validityType === 'permanent' ? -Infinity : (parseTime(b.validFrom) ?? -Infinity)
  const bEnd = b.validityType === 'permanent' ? Infinity : (parseTime(b.validTo) ?? Infinity)
  return aStart <= bEnd && bStart <= aEnd
}

function refreshStatuses() {
  store.strategyList.forEach((item) => {
    item.status = calcStrategyStatus(item.validityType, item.validFrom, item.validTo)
  })
}

function assertNoOverlap(payload: {
  id?: number
  deptIds: string[]
  paths: WecomPath[]
  validityType: ValidityType
  validFrom: string | null
  validTo: string | null
}) {
  const excludeId = payload.id || 0
  for (const exist of store.strategyList) {
    if (exist.id === excludeId) continue
    const deptHit = payload.deptIds.some((d) => exist.deptIds.includes(d))
    if (!deptHit) continue
    const pathHit = payload.paths.some((p) => exist.paths.includes(p))
    if (!pathHit) continue
    if (
      rangesOverlap(
        {
          validityType: payload.validityType,
          validFrom: payload.validFrom,
          validTo: payload.validTo
        },
        exist
      )
    ) {
      throw new Error(
        '保存失败：同一适用部门在相同企微路径下已存在有效期重叠的策略，请调整适用部门、企微路径或有效期后重试'
      )
    }
  }
}

function validatePayload(
  payload: Partial<WecomSyncStrategy> & {
    deptIds: string[]
    paths: WecomPath[]
    validityType: ValidityType
  }
) {
  if (!payload.name?.trim()) throw new Error('请输入策略名称')
  if (!payload.syncFrequency) throw new Error('请选择同步频率')
  if (!payload.deptIds?.length) throw new Error('请选择适用部门')
  if (!payload.paths?.length) throw new Error('请选择企微路径')
  if (payload.paths.includes('remark') && !payload.remarkFields?.length) {
    throw new Error('请配置备注同步字段')
  }
  if (payload.paths.includes('description') && !payload.descFields?.length) {
    throw new Error('请配置描述同步字段')
  }
  if (payload.paths.includes('tag') && !payload.tags?.length) {
    throw new Error('请选择同步标签')
  }
  if (payload.validityType === 'custom') {
    if (!payload.validFrom || !payload.validTo) throw new Error('请选择策略有效期起止时间')
    if (parseTime(payload.validFrom)! > parseTime(payload.validTo)!) {
      throw new Error('有效期开始时间不能晚于结束时间')
    }
  }
  assertNoOverlap({
    id: payload.id,
    deptIds: payload.deptIds,
    paths: payload.paths,
    validityType: payload.validityType,
    validFrom: payload.validityType === 'custom' ? payload.validFrom || null : null,
    validTo: payload.validityType === 'custom' ? payload.validTo || null : null
  })
}

/** 部门字典 */
export function getDeptOptionsMock() {
  return store.bizDeptOptions.map((d) => ({ ...d }))
}

/** 意向 / 其他标签字典 */
export function getTagDictMock(type?: 'intent' | 'other'): TagDictItem[] {
  if (type === 'intent') return store.intentTagDict.map((t) => ({ ...t }))
  if (type === 'other') return store.otherTagDict.map((t) => ({ ...t }))
  return [...store.intentTagDict, ...store.otherTagDict].map((t) => ({ ...t }))
}

/** 策略简要选项（日志筛选） */
export function getStrategyOptionsMock() {
  refreshStatuses()
  return store.strategyList.map((i) => ({ id: i.id, name: i.name }))
}

/** 策略列表 */
export function getStrategyListMock(params: {
  page?: number
  pageSize?: number
  name?: string
  deptIds?: string[]
  paths?: WecomPath[]
  status?: string
}) {
  refreshStatuses()
  let list = [...store.strategyList].sort((a, b) => (a.createTime < b.createTime ? 1 : -1))
  const keyword = params.name?.trim()
  if (keyword) {
    list = list.filter((i) => i.name.includes(keyword))
  }
  if (params.deptIds?.length) {
    list = list.filter((i) => i.deptIds.some((d) => params.deptIds!.includes(d)))
  }
  if (params.paths?.length) {
    list = list.filter((i) => i.paths.some((p) => params.paths!.includes(p)))
  }
  if (params.status) {
    list = list.filter((i) => i.status === params.status)
  }
  return paginate(list, params.page, params.pageSize)
}

/** 策略详情 */
export function getStrategyDetailMock(id: number) {
  refreshStatuses()
  const item = store.strategyList.find((i) => i.id === id)
  if (!item) throw new Error('策略不存在')
  return {
    ...item,
    deptIds: [...item.deptIds],
    deptNames: [...item.deptNames],
    paths: [...item.paths],
    remarkFields: [...item.remarkFields],
    descFields: [...item.descFields],
    tags: item.tags.map((t) => ({ ...t })),
    audienceTagIds: [...item.audienceTagIds]
  }
}

/** 保存策略 */
export function saveStrategyMock(
  payload: Partial<WecomSyncStrategy> & {
    deptIds: string[]
    paths: WecomPath[]
    validityType: ValidityType
  }
) {
  validatePayload(payload)
  const deptIds = [...payload.deptIds]
  const deptNames = resolveDeptNames(deptIds)
  const paths = [...payload.paths] as WecomPath[]
  const remarkFields = paths.includes('remark') ? [...(payload.remarkFields || [])] : []
  const remarkUpdateRule = (payload.remarkUpdateRule || 'overwrite') as UpdateRule
  const descFields = paths.includes('description') ? [...(payload.descFields || [])] : []
  const descUpdateRule = (payload.descUpdateRule || 'overwrite') as UpdateRule
  const tags: SyncTagItem[] = paths.includes('tag')
    ? (payload.tags || []).map((t) => ({ ...t }))
    : []
  const { audience, audienceTagIds } = resolveAudience(payload.audienceTagIds)
  const name = payload.name!.trim()
  const syncFrequency = payload.syncFrequency as SyncFrequency
  const validityType = payload.validityType
  const validFrom = validityType === 'custom' ? payload.validFrom || null : null
  const validTo = validityType === 'custom' ? payload.validTo || null : null
  const t = nowText()
  const status = calcStrategyStatus(validityType, validFrom, validTo)
  const operator = '当前用户'

  if (payload.id) {
    const item = store.strategyList.find((i) => i.id === payload.id)
    if (!item) throw new Error('策略不存在')
    if (item.syncStatus === 'syncing') {
      throw new Error('策略同步中，无法编辑，请稍后再试')
    }
    Object.assign(item, {
      name,
      audience,
      audienceTagIds,
      syncFrequency,
      deptIds,
      deptNames,
      paths,
      remarkFields,
      remarkUpdateRule,
      descFields,
      descUpdateRule,
      tags,
      validityType,
      validFrom,
      validTo,
      status,
      updateBy: operator,
      updateTime: t,
      operateBy: operator,
      operateTime: t
    })
    return getStrategyDetailMock(item.id)
  }

  const newItem: WecomSyncStrategy = {
    id: store.allocStrategyId(),
    name,
    audience,
    audienceTagIds,
    syncFrequency,
    deptIds,
    deptNames,
    paths,
    remarkFields,
    remarkUpdateRule,
    descFields,
    descUpdateRule,
    tags,
    validityType,
    validFrom,
    validTo,
    status,
    syncStatus: 'idle',
    createBy: operator,
    createTime: t,
    operateBy: operator,
    operateTime: t,
    updateTime: t,
    updateBy: operator
  }
  store.strategyList.unshift(newItem)
  return getStrategyDetailMock(newItem.id)
}

/** 删除策略 */
export function deleteWecomSyncStrategyMock(id: number) {
  const idx = store.strategyList.findIndex((i) => i.id === id)
  if (idx < 0) throw new Error('策略不存在')
  const item = store.strategyList[idx]
  if (item.syncStatus === 'syncing') {
    throw new Error('策略同步中，无法删除，请稍后再试')
  }
  const remainLogs = store.syncLogList.filter((l) => l.strategyId !== id)
  store.syncLogList.length = 0
  store.syncLogList.push(...remainLogs)
  store.strategyList.splice(idx, 1)
  return true
}

/** 立即同步 */
export function triggerSyncMock(id: number) {
  refreshStatuses()
  const item = store.strategyList.find((i) => i.id === id)
  if (!item) throw new Error('策略不存在')
  if (item.status !== 'active') throw new Error('仅生效中的策略可立即同步')
  item.syncStatus = 'syncing'
  const t = nowText()
  item.lastSyncTime = t
  item.updateTime = t
  item.operateBy = '当前用户'
  item.operateTime = t
  item.updateBy = '当前用户'
  setTimeout(() => {
    const target = store.strategyList.find((i) => i.id === id)
    if (!target || target.syncStatus !== 'syncing') return
    target.syncStatus = 'success'
    const done = nowText()
    target.updateTime = done
    target.operateTime = done
    const path = target.paths[0]
    const log: WecomEngineSyncLog = {
      id: store.allocLogId(),
      strategyId: id,
      wecomPath: path,
      originalValue: '同步前标识',
      syncedValue: '同步后标识',
      expectedValue: '同步后标识',
      truncated: false,
      serviceDept: target.deptNames[0] || '-',
      serviceSales: '当前用户',
      updateTime: nowText()
    }
    store.syncLogList.unshift(log)
  }, 800)
  return getStrategyDetailMock(id)
}

/** 同步日志（strategyId 为空时查全部） */
export function getSyncLogListMock(params: {
  strategyId?: number | null
  page?: number
  pageSize?: number
  truncated?: boolean | ''
}) {
  let list = [...store.syncLogList].sort((a, b) => (a.updateTime < b.updateTime ? 1 : -1))
  if (params.strategyId) {
    list = list.filter((i) => i.strategyId === params.strategyId)
  }
  if (params.truncated === true) list = list.filter((i) => i.truncated)
  if (params.truncated === false) list = list.filter((i) => !i.truncated)
  return paginate(list, params.page, params.pageSize)
}
