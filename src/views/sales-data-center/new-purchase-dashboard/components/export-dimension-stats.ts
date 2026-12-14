import * as XLSX from 'xlsx'
import { STAT_CALIBER_LABEL } from '@/constants/new-purchase-dimension-stats'
import {
  freshRepeatPeriodSlice,
  perfExportMetricCells,
  perfExportMetricHeaders
} from '@/views/sales-data-center/new-purchase-dashboard/components/perf-metric-column-defs'
import type {
  DimensionStatRow,
  ResourceMetricDualBundle,
  SalesDimension,
  StatCaliber,
  StatQueryScope,
  TrackingProcessSlice
} from '@/types/new-purchase-dimension-stats'

const NAME_LABEL: Record<SalesDimension, string> = {
  center: '中心',
  dept: '部门',
  group: '组',
  team: '小组',
  staff: '员工'
}

type ExportColumnFlags = {
  showTermColumn?: boolean
  showChannelColumn?: boolean
}

function channelHeader(flags?: ExportColumnFlags) {
  return flags?.showChannelColumn ? ['渠道名称'] : []
}

function channelCells(row: DimensionStatRow, flags?: ExportColumnFlags) {
  return flags?.showChannelColumn ? [row.channelName ?? '—'] : []
}

function termHeader(flags?: ExportColumnFlags) {
  return flags?.showTermColumn ? ['期次名称'] : []
}

function termCells(row: DimensionStatRow, flags?: ExportColumnFlags) {
  return flags?.showTermColumn ? [row.termName ?? '—'] : []
}

function orgContextHeaders(dimension: SalesDimension) {
  const headers: string[] = []
  if (dimension === 'staff') {
    headers.push('所在部门')
    return headers
  }
  if (dimension === 'group' || dimension === 'team') {
    headers.push('部门')
  }
  if (dimension === 'team') {
    headers.push('组')
  }
  return headers
}

function orgContextCells(row: DimensionStatRow, dimension: SalesDimension) {
  const cells: string[] = []
  if (dimension === 'staff') {
    cells.push(row.deptName)
    return cells
  }
  if (dimension === 'group' || dimension === 'team') {
    cells.push(row.deptName)
  }
  if (dimension === 'team') {
    cells.push(row.groupName)
  }
  return cells
}

type SliceVariant = 'default' | 'fresh' | 'stock'

function perfDualExportHeaders(resourceTitle: string, variant: SliceVariant, periodSuffix = '当月数据') {
  return [
    ...perfExportMetricHeaders(`${resourceTitle}·完班`, variant),
    ...perfExportMetricHeaders(`${resourceTitle}·${periodSuffix}`, variant)
  ]
}

function perfDualExportCells(
  bundle: ResourceMetricDualBundle,
  variant: SliceVariant,
  row: DimensionStatRow
) {
  return [
    ...perfExportMetricCells(bundle.termComplete, variant, row, false),
    ...perfExportMetricCells(bundle.period, variant, row, false)
  ]
}

/** 图1 · 按月份五列组 */
function perfPeriodExportHeaders(queryScope: StatQueryScope) {
  if (queryScope !== 'by_date_range') return []
  return [
    ...perfExportMetricHeaders('综合数据', 'default'),
    ...perfExportMetricHeaders('新资源', 'fresh'),
    ...perfExportMetricHeaders('库存资源', 'stock'),
    ...perfExportMetricHeaders('重复进线', 'default'),
    ...perfExportMetricHeaders('新资源+重复进线', 'combo')
  ]
}

/** 图2 · 按期次 */
function perfTermExportHeaders() {
  return [
    ...perfDualExportHeaders('新资源', 'fresh'),
    ...perfDualExportHeaders('重复进线', 'default'),
    ...perfExportMetricHeaders('新资源+重复进线', 'combo')
  ]
}

function perfPeriodExportCells(row: DimensionStatRow, queryScope: StatQueryScope) {
  if (queryScope !== 'by_date_range') return []
  return [
    ...perfExportMetricCells(row.total, 'default', row, true),
    ...perfExportMetricCells(row.fresh.period, 'fresh', row, false),
    ...perfExportMetricCells(row.stock, 'stock', row, false),
    ...perfExportMetricCells(row.repeat.period, 'default', row, false),
    ...perfExportMetricCells(freshRepeatPeriodSlice(row), 'combo', row, false)
  ]
}

function perfTermExportCells(row: DimensionStatRow) {
  return [
    ...perfDualExportCells(row.fresh, 'fresh', row),
    ...perfDualExportCells(row.repeat, 'default', row),
    ...perfExportMetricCells(freshRepeatPeriodSlice(row), 'combo', row, false)
  ]
}

const PROCESS_SUMMARY_HEADERS = [
  '过程摘要·拨打量',
  '过程摘要·人均拨打',
  '过程摘要·冒泡率',
  '过程摘要·删微率',
  '过程摘要·关键节到课率'
]

function processSummaryExportCells(row: DimensionStatRow) {
  const p = row.processSummary
  return [
    p.dialCount,
    p.dialPerCap,
    percent(p.bubbleRate),
    percent(p.deleteRate),
    percent(p.keyAttendRate)
  ]
}

const TRACK_GROUPS: Array<{
  key: keyof DimensionStatRow['tracking']
  title: string
}> = [
  { key: 'total', title: '综合数据' },
  { key: 'fresh', title: '新资源' },
  { key: 'stock', title: '上期库存资源' },
  { key: 'repeat', title: '重复进线' }
]

function money(value: number) {
  return `¥${value.toLocaleString('zh-CN')}`
}

function percent(value: number) {
  return `${value.toFixed(1)}%`
}

function trackSliceHeaders(title: string) {
  return [
    `${title}进线量`,
    `${title}冒泡量`,
    `${title}冒泡率`,
    `${title}删微量`,
    `${title}删微率`
  ]
}

function trackSliceCells(slice: TrackingProcessSlice) {
  return [
    slice.inbound,
    slice.bubbleCount,
    percent(slice.bubbleRate),
    slice.deleteCount,
    percent(slice.deleteRate)
  ]
}

/** 导出业绩指标 */
export function downloadDimensionStats(
  rows: DimensionStatRow[],
  dimension: SalesDimension,
  caliber: StatCaliber,
  _queryScope: StatQueryScope,
  flags?: ExportColumnFlags
) {
  const nameHeader = NAME_LABEL[dimension]
  const byTerm = _queryScope === 'by_term'
  const headers = [
    nameHeader,
    ...orgContextHeaders(dimension),
    ...channelHeader(flags),
    ...perfPeriodExportHeaders(_queryScope),
    ...(byTerm ? termHeader(flags) : []),
    ...(byTerm ? perfTermExportHeaders() : []),
    ...PROCESS_SUMMARY_HEADERS
  ]
  const body = rows.map((row) => [
    row.name,
    ...orgContextCells(row, dimension),
    ...channelCells(row, flags),
    ...perfPeriodExportCells(row, _queryScope),
    ...(byTerm ? termCells(row, flags) : []),
    ...(byTerm ? perfTermExportCells(row) : []),
    ...processSummaryExportCells(row)
  ])
  const sheet = XLSX.utils.aoa_to_sheet([headers, ...body])
  const book = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(book, sheet, '业绩指标')
  const caliberLabel = STAT_CALIBER_LABEL[caliber].replace(/[（）]/g, '')
  XLSX.writeFile(book, `新购销售看板-业绩指标-${nameHeader}-${caliberLabel}.xlsx`)
}

/** 导出跟踪指标 */
export function downloadTrackingStats(
  rows: DimensionStatRow[],
  dimension: SalesDimension,
  caliber: StatCaliber,
  flags?: ExportColumnFlags
) {
  const nameHeader = NAME_LABEL[dimension]
  const headers = [
    nameHeader,
    ...orgContextHeaders(dimension),
    ...channelHeader(flags),
    ...termHeader(flags),
    ...TRACK_GROUPS.flatMap((item) => trackSliceHeaders(item.title))
  ]
  const body = rows.map((row) => [
    row.name,
    ...orgContextCells(row, dimension),
    ...channelCells(row, flags),
    ...termCells(row, flags),
    ...TRACK_GROUPS.flatMap((item) => trackSliceCells(row.tracking[item.key]))
  ])
  const sheet = XLSX.utils.aoa_to_sheet([headers, ...body])
  const book = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(book, sheet, '跟踪指标')
  const caliberLabel = STAT_CALIBER_LABEL[caliber].replace(/[（）]/g, '')
  XLSX.writeFile(book, `新购销售看板-跟踪指标-${nameHeader}-${caliberLabel}.xlsx`)
}
