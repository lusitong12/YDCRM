import {
  perfDualFieldTip,
  perfFieldTip,
  perfInboundColumnLabel,
  WIKI_REFUND_R_TIPS
} from '@/constants/new-purchase-metric-tips'
import type { DimensionStatRow, ResourceMetricSlice } from '@/types/new-purchase-dimension-stats'

/** 与需求表「字段名称」顺序一致（首列资源量 → 开发量 → 开发率 → 业绩总额 → 客单价 → R值 → 删除率） */
export const PERF_TABLE_FIELD_ORDER = [
  'inbound',
  'developCount',
  'developRate',
  'revenue',
  'avgOrder',
  'rValue',
  'deleteRate'
] as const

export interface PerfMetricColDef {
  prop: string
  label: string
  tip: string
  format: (slice: ResourceMetricSlice, row: DimensionStatRow) => string
}

function money(value: number) {
  return `¥${value.toLocaleString('zh-CN')}`
}

function percent(value: number) {
  return `${value.toFixed(1)}%`
}

function revenueMoney(slice: ResourceMetricSlice) {
  return money(slice.revenue ?? slice.developCount * slice.avgOrder)
}

export function mergeMetricSlices(a: ResourceMetricSlice, b: ResourceMetricSlice): ResourceMetricSlice {
  const inbound = a.inbound + b.inbound
  const developCount = a.developCount + b.developCount
  const revenue = a.revenue + b.revenue
  return {
    inbound,
    developCount,
    revenue,
    developRate:
      inbound > 0 ? Math.round((developCount / inbound) * 1000) / 10 : 0,
    avgOrder: developCount > 0 ? Math.round(revenue / developCount) : 0,
    rValue: inbound > 0 ? Math.round(revenue / inbound) : 0,
    roi: null,
    deleteResource: null,
    deleteRate: null,
    refundCount: null,
    refundAmount: null,
    refundRate: null,
    targetRValue: null,
    cycleRValue: null
  }
}

/** 新资源 + 重复进线（周期口径合并） */
export function freshRepeatPeriodSlice(row: DimensionStatRow): ResourceMetricSlice {
  return mergeMetricSlices(row.fresh.period, row.repeat.period)
}

function inboundValue(
  group: 'total' | 'fresh' | 'stock' | 'repeat' | 'freshRepeat',
  slice: ResourceMetricSlice,
  row: DimensionStatRow
) {
  if (group === 'total') {
    return String(row.fresh.period.inbound)
  }
  return String(slice.inbound)
}

type PerfGroupKey = 'total' | 'fresh' | 'stock' | 'repeat' | 'freshRepeat'

function buildOrderedColumns(
  propPrefix: string,
  group: PerfGroupKey,
  tipFn: (
    field: 'inbound' | 'developCount' | 'developRate' | 'revenue' | 'avgOrder' | 'rValue' | 'deleteRate'
  ) => string,
  options?: { showDeleteRate?: boolean; showWikiRefundR?: boolean }
): PerfMetricColDef[] {
  const list: PerfMetricColDef[] = [
    {
      prop: `${propPrefix}.inbound`,
      label: perfInboundColumnLabel(group),
      tip: tipFn('inbound'),
      format: (slice, row) => inboundValue(group, slice, row)
    },
    {
      prop: `${propPrefix}.developCount`,
      label: '开发量',
      tip: tipFn('developCount'),
      format: (slice) => String(slice.developCount)
    },
    {
      prop: `${propPrefix}.developRate`,
      label: '开发率',
      tip: tipFn('developRate'),
      format: (slice) => percent(slice.developRate)
    },
    {
      prop: `${propPrefix}.revenue`,
      label: '业绩总和',
      tip: tipFn('revenue'),
      format: (slice) => revenueMoney(slice)
    },
    {
      prop: `${propPrefix}.avgOrder`,
      label: '客单价',
      tip: tipFn('avgOrder'),
      format: (slice) => money(slice.avgOrder)
    },
    {
      prop: `${propPrefix}.rValue`,
      label: 'R值',
      tip: tipFn('rValue'),
      format: (slice) => money(slice.rValue)
    }
  ]
  if (options?.showDeleteRate) {
    list.push({
      prop: `${propPrefix}.deleteRate`,
      label: '删除率',
      tip: tipFn('deleteRate'),
      format: (slice) => (slice.deleteRate == null ? '—' : percent(slice.deleteRate))
    })
  }
  if (options?.showWikiRefundR) {
    list.push(
      {
        prop: `${propPrefix}.refundCount`,
        label: '退款单数',
        tip: WIKI_REFUND_R_TIPS.refundCount,
        format: (slice) => (slice.refundCount == null ? '—' : String(slice.refundCount))
      },
      {
        prop: `${propPrefix}.refundAmount`,
        label: '退款金额',
        tip: WIKI_REFUND_R_TIPS.refundAmount,
        format: (slice) => (slice.refundAmount == null ? '—' : money(slice.refundAmount))
      },
      {
        prop: `${propPrefix}.refundRate`,
        label: '退款率',
        tip: WIKI_REFUND_R_TIPS.refundRate,
        format: (slice) => (slice.refundRate == null ? '—' : percent(slice.refundRate))
      },
      {
        prop: `${propPrefix}.targetRValue`,
        label: '目标R',
        tip: WIKI_REFUND_R_TIPS.targetR,
        format: (slice) => (slice.targetRValue == null ? '—' : money(slice.targetRValue))
      },
      {
        prop: `${propPrefix}.cycleRValue`,
        label: '周期综合R',
        tip: WIKI_REFUND_R_TIPS.cycleR,
        format: (slice) => (slice.cycleRValue == null ? '—' : money(slice.cycleRValue))
      }
    )
  }
  return list
}

export function buildSingleScopePerfColumns(
  prefix: PerfGroupKey,
  options?: { showDeleteRate?: boolean; showWikiRefundR?: boolean; propPrefix?: string }
): PerfMetricColDef[] {
  const propPrefix = options?.propPrefix ?? prefix
  return buildOrderedColumns(propPrefix, prefix, (field) => perfFieldTip(prefix, field), options)
}

export function buildDualScopePerfColumns(
  prefix: 'fresh' | 'repeat',
  scope: 'termComplete' | 'period',
  options?: { showDeleteRate?: boolean }
): PerfMetricColDef[] {
  return buildOrderedColumns(
    `${prefix}.${scope}`,
    prefix,
    (field) => perfDualFieldTip(prefix, scope, field),
    options
  )
}

export function perfExportMetricHeaders(title: string, variant: 'default' | 'fresh' | 'stock' | 'combo') {
  const inbound =
    title.includes('综合') || (title.includes('新资源') && !title.includes('重复'))
      ? `${title}新资源`
      : title.includes('库存')
        ? `${title}上月有效库存资源数`
        : title.includes('新资源+重复') || variant === 'combo'
          ? `${title}资源数`
          : `${title}进线量`
  const headers = [
    inbound,
    `${title}开发量`,
    `${title}开发率`,
    `${title}业绩总和`,
    `${title}客单价`,
    `${title}R值`
  ]
  if (variant === 'fresh' || variant === 'stock') {
    headers.push(`${title}删除率`)
  }
  if (title.includes('综合')) {
    headers.push(
      `${title}退款单数`,
      `${title}退款金额`,
      `${title}退款率`,
      `${title}目标R`,
      `${title}周期综合R`
    )
  }
  return headers
}

export function perfExportMetricCells(
  slice: ResourceMetricSlice,
  variant: 'default' | 'fresh' | 'stock' | 'combo',
  row?: DimensionStatRow,
  isTotalGroup?: boolean
) {
  const inbound = isTotalGroup && row ? row.fresh.period.inbound : slice.inbound
  const cells: Array<string | number> = [
    inbound,
    slice.developCount,
    percent(slice.developRate),
    revenueMoney(slice),
    money(slice.avgOrder),
    money(slice.rValue)
  ]
  if (variant === 'fresh' || variant === 'stock') {
    cells.push(slice.deleteRate == null ? '—' : percent(slice.deleteRate))
  }
  if (isTotalGroup) {
    cells.push(
      slice.refundCount ?? '—',
      slice.refundAmount == null ? '—' : money(slice.refundAmount),
      slice.refundRate == null ? '—' : percent(slice.refundRate),
      slice.targetRValue == null ? '—' : money(slice.targetRValue),
      slice.cycleRValue == null ? '—' : money(slice.cycleRValue)
    )
  }
  return cells
}
