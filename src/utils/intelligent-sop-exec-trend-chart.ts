import type { EChartsOption } from '@/utils/echarts'
import type { SopExecBarMetricKey, SopExecBarTrendData } from '@/utils/intelligent-sop-exec-report'

const METRIC_META: Record<SopExecBarMetricKey, { title: string; unit: 'count' | 'rate' }> = {
  taskCount: { title: '任务数', unit: 'count' },
  executedRate: { title: '执行率', unit: 'rate' },
  overdueExecutedRate: { title: '逾期执行率', unit: 'rate' }
}

/** 执行总览 · 单指标柱图（横轴=执行组，系列=近2周期） */
export function buildExecBarChartOption(
  trend: SopExecBarTrendData | null,
  metric: SopExecBarMetricKey
): EChartsOption {
  if (!trend) return {}
  const meta = METRIC_META[metric]
  const series: EChartsOption['series'] = (trend.series[metric] || []).map((item) => ({
    name: item.periodLabel,
    type: 'bar',
    data: item.values,
    barMaxWidth: 32
  }))
  const isRate = meta.unit === 'rate'
  return {
    title: {
      text: meta.title,
      left: 0,
      top: 0,
      textStyle: { fontSize: 13, fontWeight: 600 }
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      valueFormatter: (v) => {
        if (v == null || v === '-') return '—'
        return isRate ? `${v}%` : String(v)
      }
    },
    legend: { type: 'scroll', top: 0, right: 0 },
    grid: { left: 48, right: 16, top: 40, bottom: 48 },
    xAxis: {
      type: 'category',
      data: trend.depts,
      axisLabel: { interval: 0, hideOverlap: true, rotate: trend.depts.length > 4 ? 20 : 0 }
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: isRate ? 100 : undefined,
      axisLabel: { formatter: isRate ? '{value}%' : '{value}' }
    },
    series
  }
}
