/**
 * 加微统计 Mock
 */

import type { UpgradeWechatStatRow } from '@/types/sales-intent'
import { bizDeptOptions, db } from './store'

function formatRate(n: number, d: number) {
  if (!d) return '0.00%'
  return `${((n / d) * 100).toFixed(2)}%`
}

export function getUpgradeWechatStatsMock(params: {
  dimension?: string
  className?: string
  employeeName?: string
  deptId?: string
}) {
  let list: UpgradeWechatStatRow[] = [...db.wechatStatRows]
  if (params.employeeName) {
    list = list.filter((i) => (i.employeeName || '').includes(params.employeeName!.trim()))
  }
  if (params.className) list = list.filter((i) => i.className === params.className)
  if (params.deptId) {
    const deptName = bizDeptOptions.find((d) => d.id === params.deptId)?.name
    if (deptName) {
      list = list.filter(
        (i) => i.deptName.includes(deptName) || deptName.includes(i.deptName.split('-')[0])
      )
    }
  }
  if (params.dimension && params.dimension !== 'employee') {
    const map = new Map<string, UpgradeWechatStatRow>()
    list.forEach((row) => {
      const key = row.deptName
        .split('-')
        .slice(0, params.dimension === 'level1' ? 1 : 2)
        .join('-')
      const exist = map.get(key)
      if (!exist) {
        map.set(key, { ...row, id: key, deptName: key, employeeName: undefined, className: '' })
      } else {
        exist.resourceCount += row.resourceCount
        exist.wecomFriendCount += row.wecomFriendCount
        exist.beforeFriendCount += row.beforeFriendCount
        exist.needAddCount += row.needAddCount
        exist.afterNewFriendCount += row.afterNewFriendCount
        exist.afterSuccessAddCount += row.afterSuccessAddCount
        exist.deleteCount += row.deleteCount
        exist.pushReachCount += row.pushReachCount
        exist.pushSuccessCount += row.pushSuccessCount
        exist.push1hCount += row.push1hCount
        exist.push2hCount += row.push2hCount
        exist.pushSameDayCount += row.pushSameDayCount
        exist.push24hCount += row.push24hCount
        exist.manualSuccessCount += row.manualSuccessCount
        exist.neverAddCount += row.neverAddCount
      }
    })
    list = Array.from(map.values()).map((row) => ({
      ...row,
      deleteRate: formatRate(
        row.deleteCount,
        row.beforeFriendCount + row.pushSuccessCount + row.manualSuccessCount
      ),
      afterSuccessRate: formatRate(row.afterSuccessAddCount, row.needAddCount),
      pushSuccessRate: formatRate(row.pushSuccessCount, row.pushReachCount),
      push1hRate: formatRate(row.push1hCount, row.pushReachCount),
      push2hRate: formatRate(row.push2hCount, row.pushReachCount),
      pushSameDayRate: formatRate(row.pushSameDayCount, row.pushReachCount),
      push24hRate: formatRate(row.push24hCount, row.pushReachCount),
      manualSuccessRate: formatRate(row.manualSuccessCount, row.needAddCount),
      neverAddRate: formatRate(row.neverAddCount, row.resourceCount)
    }))
  }
  return {
    list,
    total: list.length,
    lastUpdateTime: '2026-08-12 01:00:00'
  }
}

export function getUpgradeClassOptionsMock() {
  return db.classList.filter((c) => c.courseType.includes('升级')).map((c) => c.name)
}
