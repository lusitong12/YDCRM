import type { SuperviseMetricBlock, SuperviseTaskTypeStat } from '@/types/sop-task'

export const EMPTY_METRIC: SuperviseMetricBlock = {
  taskCount: 0,
  unfinishedCount: 0,
  unfinishedRate: 0,
  overdueTaskCount: 0,
  customerCount: 0,
  unfinishedCustomerCount: 0,
  unfinishedCustomerRate: 0,
  overdueCustomerCount: 0
}

export type MetricFieldKey = keyof SuperviseMetricBlock

export interface MetricColDef {
  key: string
  label: string
  field: MetricFieldKey
  isRate?: boolean
}

export function formatMetricRate(rate: number) {
  return `${rate}%`
}

export function pickMetric(
  row: { total?: SuperviseMetricBlock; byTask?: SuperviseTaskTypeStat[] },
  taskName?: string
): SuperviseMetricBlock {
  if (taskName) {
    return row.byTask?.find((i) => i.taskName === taskName) || EMPTY_METRIC
  }
  return row.total || EMPTY_METRIC
}

/** 构建总览或某任务类型的指标列 */
export function buildMetricColDefs(showTaskQty: boolean, labelPrefix = ''): MetricColDef[] {
  const cols: MetricColDef[] = []
  if (showTaskQty) {
    cols.push(
      { key: `${labelPrefix}taskCount`, label: `${labelPrefix}任务量`, field: 'taskCount' },
      {
        key: `${labelPrefix}unfinishedCount`,
        label: `${labelPrefix}未完成量`,
        field: 'unfinishedCount'
      },
      {
        key: `${labelPrefix}unfinishedRate`,
        label: `${labelPrefix}任务未完成率`,
        field: 'unfinishedRate',
        isRate: true
      },
      {
        key: `${labelPrefix}overdueTaskCount`,
        label: `${labelPrefix}逾期任务`,
        field: 'overdueTaskCount'
      }
    )
  }
  cols.push(
    { key: `${labelPrefix}customerCount`, label: `${labelPrefix}客户量`, field: 'customerCount' },
    {
      key: `${labelPrefix}unfinishedCustomerCount`,
      label: `${labelPrefix}未完成数`,
      field: 'unfinishedCustomerCount'
    },
    {
      key: `${labelPrefix}unfinishedCustomerRate`,
      label: `${labelPrefix}客户未完成率`,
      field: 'unfinishedCustomerRate',
      isRate: true
    },
    {
      key: `${labelPrefix}overdueCustomerCount`,
      label: `${labelPrefix}逾期客户`,
      field: 'overdueCustomerCount'
    }
  )
  return cols
}
