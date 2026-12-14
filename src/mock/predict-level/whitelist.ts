/**
 * 预测等级白名单 Mock
 */

import type {
  CourseStatus,
  IntakeStatus,
  PredictWhitelistItem,
  PredictWhitelistQuery,
  PredictWhitelistSavePayload,
  PredictWhitelistStats
} from '@/types/predict-level'
import { calcGroupCounts, classOptions, cloneSales, nowText, paginate, state } from './shared'

function assertEditable(item: PredictWhitelistItem) {
  if (item.courseStatus === 'finished') {
    throw new Error('已经完班的期次不可编辑或删除')
  }
}

/** 白名单顶栏统计 */
export function getPredictWhitelistStatsMock(): PredictWhitelistStats {
  const salesIds = new Set<number>()
  let customerCount = 0
  state.whitelistList.forEach((item) => {
    item.salesList.forEach((s) => {
      if (s.group !== 'none') salesIds.add(s.salesId)
    })
    customerCount += item.experimentCustomerCount + item.controlCustomerCount
  })
  return {
    classCount: state.whitelistList.length,
    salesCount: salesIds.size,
    customerCount,
    todayTaggedCount: 126,
    globalPredictEnabled: state.globalPredictEnabled
  }
}

/** 更新全局预测开关 */
export function updateGlobalPredictSwitchMock(enabled: boolean) {
  state.globalPredictEnabled = Boolean(enabled)
  return { globalPredictEnabled: state.globalPredictEnabled }
}

/** 白名单列表 */
export function getPredictWhitelistListMock(params: PredictWhitelistQuery) {
  let rows = [...state.whitelistList].sort((a, b) => (a.updateTime < b.updateTime ? 1 : -1))
  if (params.intakeStatus) {
    rows = rows.filter((i) => i.intakeStatus === params.intakeStatus)
  }
  if (params.courseStatus) {
    rows = rows.filter((i) => i.courseStatus === params.courseStatus)
  }
  const name = params.className?.trim()
  if (name) {
    rows = rows.filter((i) => i.className.includes(name))
  }
  return paginate(rows, params.page, params.pageSize)
}

/** 白名单详情 */
export function getPredictWhitelistDetailMock(id: number) {
  const item = state.whitelistList.find((i) => i.id === Number(id))
  if (!item) throw new Error('白名单不存在')
  return {
    ...item,
    salesList: item.salesList.map((s) => ({ ...s }))
  }
}

/** 可选期次（排除已配置，编辑时保留当前） */
export function getWhitelistClassOptionsMock(excludeId?: number) {
  const used = new Set(
    state.whitelistList.filter((i) => i.id !== Number(excludeId || 0)).map((i) => i.classId)
  )
  return classOptions.filter((c) => !used.has(c.id))
}

/** 销售池（新建时默认分组） */
export function getWhitelistSalesPoolMock() {
  return cloneSales()
}

/** 保存白名单 */
export function savePredictWhitelistMock(payload: PredictWhitelistSavePayload) {
  const classOpt = classOptions.find((c) => c.id === Number(payload.classId))
  if (!classOpt) throw new Error('请选择期次')
  const salesList = (payload.salesList || []).map((s) => ({ ...s }))
  const counts = calcGroupCounts(salesList)
  if (counts.experimentCustomerCount <= 0) {
    throw new Error('实验组客户不可为空，请为实验组分配销售')
  }
  if (counts.controlCustomerCount <= 0) {
    throw new Error('对照组客户不可为空，请为对照组分配销售')
  }
  const remark = (payload.remark || '').slice(0, 100)

  if (payload.id) {
    const idx = state.whitelistList.findIndex((i) => i.id === Number(payload.id))
    if (idx < 0) throw new Error('白名单不存在')
    assertEditable(state.whitelistList[idx])
    state.whitelistList[idx] = {
      ...state.whitelistList[idx],
      classId: classOpt.id,
      className: classOpt.name,
      remark,
      autoAssignByLastGroup: Boolean(payload.autoAssignByLastGroup),
      autoAssignBySystem: Boolean(payload.autoAssignBySystem),
      salesList,
      ...counts,
      updateTime: nowText()
    }
    return state.whitelistList[idx]
  }

  const created: PredictWhitelistItem = {
    id: state.nextWhitelistId++,
    classId: classOpt.id,
    className: classOpt.name,
    intakeStatus: 'not_started' as IntakeStatus,
    courseStatus: 'not_started' as CourseStatus,
    remark,
    autoAssignByLastGroup: Boolean(payload.autoAssignByLastGroup),
    autoAssignBySystem: Boolean(payload.autoAssignBySystem),
    salesList,
    ...counts,
    updateTime: nowText()
  }
  state.whitelistList.unshift(created)
  return created
}

/** 删除白名单（校验完班） */
export function deletePredictWhitelistMock(ids: number[]) {
  const idSet = new Set(ids.map(Number))
  if (!idSet.size) throw new Error('请先选择要删除的白名单')
  const targets = state.whitelistList.filter((i) => idSet.has(i.id))
  if (!targets.length) throw new Error('未找到可删除的白名单')
  const finished = targets.filter((i) => i.courseStatus === 'finished')
  if (finished.length) {
    throw new Error(
      `所选包含已完班期次（${finished.map((i) => i.className).join('、')}），不可删除`
    )
  }
  state.whitelistList = state.whitelistList.filter((i) => !idSet.has(i.id))
  return { deleted: targets.length }
}
