export type MetricRankDimension = 'staff' | 'team' | 'group' | 'dept'

export type DashboardRankVariant = 'newPurchase' | 'upgrade' | 'leader'

export interface MetricRankDefinition {
  key: string
  label: string
  unit: '%' | '单' | '人'
  /** true：数值越大越好 */
  higherIsBetter: boolean
}

export interface MetricRankRow {
  id: string
  name: string
  value: number
  avg: number
  diff: number
  rank: number
  highlighted?: boolean
}

const STAFF_NAMES = [
  '张三',
  '李四',
  '王五',
  '赵六',
  '钱七',
  '孙八',
  '周九',
  '吴十',
  '郑一',
  '冯二',
  '陈明',
  '林溪'
]
const TEAM_NAMES = ['一小组', '二小组', '三小组', '四小组', '五小组', '六小组']
const GROUP_NAMES = ['销售一组', '销售二组', '销售三组', '销售四组']
const DEPT_NAMES = ['销售一部', '销售二部', '销售三部']

export const METRIC_DEFS: Record<DashboardRankVariant, MetricRankDefinition[]> = {
  newPurchase: [
    { key: 'deal', label: '转化率', unit: '%', higherIsBetter: true },
    { key: 'attend', label: '到课率', unit: '%', higherIsBetter: true },
    { key: 'pool', label: '留池率', unit: '%', higherIsBetter: true },
    { key: 'todo', label: '待办完成率', unit: '%', higherIsBetter: true },
    { key: 'response', label: '客响及时率', unit: '%', higherIsBetter: true },
    { key: 'delete', label: '删微率', unit: '%', higherIsBetter: false },
    { key: 'bubble', label: '冒泡率', unit: '%', higherIsBetter: true }
  ],
  upgrade: [
    { key: 'upgradeDeal', label: '升级转化率', unit: '%', higherIsBetter: true },
    { key: 'conceptAttend', label: '理念课到课率', unit: '%', higherIsBetter: true },
    { key: 'attend', label: '到课率', unit: '%', higherIsBetter: true },
    { key: 'todo', label: '待办完成率', unit: '%', higherIsBetter: true },
    { key: 'response', label: '客响及时率', unit: '%', higherIsBetter: true },
    { key: 'deal', label: '成交单数', unit: '单', higherIsBetter: true }
  ],
  leader: [
    { key: 'attend', label: '到课率', unit: '%', higherIsBetter: true },
    { key: 'bubble', label: '冒泡率', unit: '%', higherIsBetter: true },
    { key: 'deal', label: '成交单数', unit: '单', higherIsBetter: true },
    { key: 'response', label: '客响及时率', unit: '%', higherIsBetter: true },
    { key: 'timeout', label: '超时率', unit: '%', higherIsBetter: false }
  ]
}

function namesForDimension(dimension: MetricRankDimension): string[] {
  if (dimension === 'staff') return STAFF_NAMES
  if (dimension === 'team') return TEAM_NAMES
  if (dimension === 'group') return GROUP_NAMES
  return DEPT_NAMES
}

function seedValue(metricKey: string, index: number, dimension: MetricRankDimension): number {
  const base = metricKey.includes('deal') && !metricKey.includes('Rate') ? 5 : 72
  const spread = (index * 7 + metricKey.length * 3) % 28
  if (metricKey === 'delete' || metricKey === 'timeout') return Math.max(2, 22 - spread * 0.6)
  if (metricKey === 'deal' && dimension === 'staff') return Math.max(0, base - spread + 8)
  return Math.max(8, Math.min(98, base - spread + (index % 3) * 4))
}

function applyRateBias(value: number, unit: MetricRankDefinition['unit'], bias: number): number {
  if (bias === 1) return value
  if (unit === '%') return Math.round(Math.min(99.9, Math.max(0.1, value * bias)) * 10) / 10
  return Math.max(0, Math.round(value * bias))
}

/** Mock 排行榜（Top / Bottom 各 10，按指标与组织维度） */
export function buildMetricRankLists(
  variant: DashboardRankVariant,
  metricKey: string,
  dimension: MetricRankDimension,
  highlightName = '张三',
  namesOverride?: string[],
  rateBias = 1
): { top: MetricRankRow[]; bottom: MetricRankRow[]; avg: number; def: MetricRankDefinition } {
  const def = METRIC_DEFS[variant].find((m) => m.key === metricKey) ?? METRIC_DEFS[variant][0]
  const names = namesOverride?.length ? namesOverride : namesForDimension(dimension)
  const rows = names.map((name, i) => {
    const value = applyRateBias(seedValue(def.key, i, dimension), def.unit, rateBias)
    return {
      id: `${dimension}-${i}`,
      name,
      value,
      avg: 0,
      diff: 0,
      rank: 0,
      highlighted: name === highlightName
    }
  })
  const avg = rows.reduce((s, r) => s + r.value, 0) / rows.length
  rows.forEach((r) => {
    r.avg = Math.round(avg * 10) / 10
    r.diff = Math.round((r.value - avg) * 10) / 10
  })
  const sorted = [...rows].sort((a, b) =>
    def.higherIsBetter ? b.value - a.value : a.value - b.value
  )
  sorted.forEach((r, i) => {
    r.rank = i + 1
  })
  const top = sorted.slice(0, Math.min(10, sorted.length))
  const bottom = [...sorted].reverse().slice(0, Math.min(10, sorted.length))
  return { top, bottom, avg: Math.round(avg * 10) / 10, def }
}
