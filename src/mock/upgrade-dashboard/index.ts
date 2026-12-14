import type { UpgradeBoardFilter, UpgradeBoardPayload, UpgradeLessonCell } from '@/types/upgrade-dashboard'
import { resolveUpgradeOrgNames } from '@/mock/upgrade-dimension-stats'
import { getUpgradeWikiMetricsMock } from '@/mock/upgrade-wiki-metrics'

function lessonSeries(
  prefix: string,
  count: number,
  base: number,
  extras: 'concept' | 'sell'
): UpgradeLessonCell[] {
  return Array.from({ length: count }, (_, i) => {
    const n = i + 1
    const attend = Math.max(38, base - i * 2.4 + (n % 2) * 3)
    const finish = Math.max(28, attend - 8)
    const row: UpgradeLessonCell = {
      lessonKey: `${prefix}${n}`,
      lessonLabel: `${prefix === '理念' ? '理念' : prefix === '售卖' ? '售卖' : '种草'}${n}`,
      attendRate: Number(attend.toFixed(1)),
      finish80Rate: Number(finish.toFixed(1)),
      weak: n === 3 && extras === 'sell'
    }
    if (extras === 'concept') {
      row.onceConceptRate = Number((attend * 0.62).toFixed(1))
      row.twiceConceptRate = Number((attend * 0.41).toFixed(1))
    }
    if (extras === 'sell') {
      row.quoteRate = Number((attend * 0.48).toFixed(1))
      row.orderRate = Number((attend * 0.36).toFixed(1))
      row.lessonOpenRate = Number((attend * 0.22).toFixed(1))
      row.dayOpenRate = Number((attend * 0.19).toFixed(1))
      row.naturalOpenRate = Number((attend * 0.17).toFixed(1))
      row.afterClassPayRate = Number((finish * 0.35).toFixed(1))
    }
    return row
  })
}

export function getUpgradeBoardMock(filter: UpgradeBoardFilter): UpgradeBoardPayload {
  const wikiRows = getUpgradeWikiMetricsMock({
    coreOnly: filter.coreOnly,
    roundType: filter.roundTypes[0] ?? '全部',
    classStatus: filter.classStatus
  })

  let classes = [
    {
      id: 'c1',
      roundType: '三升六' as const,
      className: '量化六13班',
      classRole: '主班' as const,
      classStatus: '售卖期' as const,
      totalResource: 506,
      currentResource: 420,
      stockResource: 86,
      forbidCount: 24,
      forbidRate: 4.7,
      conceptPeriod: '2025-09-01 00:00 - 2025-09-02 24:00',
      sellPeriod: '2025-09-01 - 2025-09-10'
    },
    {
      id: 'c2',
      roundType: '六升八' as const,
      className: '量化六12/1班',
      classRole: '分流班' as const,
      classStatus: '理念期' as const,
      totalResource: 452,
      currentResource: 380,
      stockResource: 72,
      forbidCount: 18,
      forbidRate: 4.0,
      conceptPeriod: '2025-10-01 00:00 - 2025-10-02 24:00',
      sellPeriod: '2025-10-08 - 2025-10-18'
    }
  ]

  if (filter.classStatus !== '全部') {
    classes = classes.filter((c) => c.classStatus === filter.classStatus)
  }
  if (filter.classRoles.length) {
    classes = classes.filter((c) => filter.classRoles.includes(c.classRole))
  }

  const perf = wikiRows.map((w) => ({
    className: w.className,
    targetAmount: w.targetAmount,
    actualAmount: w.actualAmount,
    targetRate: w.targetRate,
    currentSharePct: 72,
    stockSharePct: 28,
    completePayRate: 18.6,
    completeOpenRate: 16.2,
    completePayR: 1.86,
    completeOpenR: 1.62
  }))

  return {
    insight: [
      { label: '目标达成', value: `${perf[0]?.targetRate ?? 82}%`, sub: '所选班次汇总', alert: (perf[0]?.targetRate ?? 0) < 85 },
      { label: '当期资源', value: String(classes.reduce((a, c) => a + c.currentResource, 0)) },
      { label: '连续7节到课率', value: '46%', sub: '62820556' },
      { label: '售卖课次开通', value: '16.2%', sub: '弱：售卖3', alert: true }
    ],
    weakHint: '弱项：售卖3 报价→课次开通落差大；建议对照理念2 完课名单做定向报价，并下钻看课行为核对峰值与评论。',
    classes,
    perf,
    grassLessons: lessonSeries('种草', 2, 52, 'concept').map((r) => ({
      ...r,
      lessonLabel: r.lessonLabel
    })),
    conceptLessons: lessonSeries('理念', 7, 68, 'concept'),
    sellLessons: lessonSeries('售卖', 5, 61, 'sell'),
    streak: [
      {
        className: '量化六13班',
        dept: '销售一部',
        staff: '张三',
        resource: 420,
        attend3: 186,
        attend3Rate: 44.3,
        attend5: 142,
        attend5Rate: 33.8,
        attend7: 96,
        attend7Rate: 22.9,
        finish3: 152,
        finish3Rate: 36.2,
        finish5: 118,
        finish5Rate: 28.1,
        finish7: 78,
        finish7Rate: 18.6
      },
      {
        className: '量化六12/1班',
        dept: '销售一部',
        staff: '李四',
        resource: 380,
        attend3: 168,
        attend3Rate: 44.2,
        attend5: 128,
        attend5Rate: 33.7,
        attend7: 88,
        attend7Rate: 23.2,
        finish3: 140,
        finish3Rate: 36.8,
        finish5: 104,
        finish5Rate: 27.4,
        finish7: 68,
        finish7Rate: 17.9
      }
    ].filter((row) => {
      const { deptName, staffName } = resolveUpgradeOrgNames(filter)
      if (deptName && row.dept !== deptName) return false
      if (staffName && row.staff !== staffName) return false
      return true
    }),
    rankTotal: [
      { staffName: '张三', metricValue: 128 },
      { staffName: '李四', metricValue: 112 },
      { staffName: '王五', metricValue: 98 }
    ],
    rankByStar: [
      { staffName: '张三', metricValue: 86, productStar: '六星' },
      { staffName: '赵六', metricValue: 72, productStar: '八星' }
    ],
    rankRenew: [
      { staffName: '孙悦', metricValue: 31 },
      { staffName: '周宁', metricValue: 28 }
    ],
    wikiRows
  }
}