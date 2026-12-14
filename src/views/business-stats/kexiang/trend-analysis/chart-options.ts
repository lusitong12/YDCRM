/**
 * 客响整体趋势分析 - 图表渲染辅助
 */
import { echarts, type EChartsOption } from '@/utils/echarts'
import type { RankItem, TimeoutDistItem, TrendPoint } from '@/types/kexiang-report'

export function ensureChart(el: HTMLDivElement | undefined, current: echarts.ECharts | null) {
  if (!el) return current
  if (current) return current
  return echarts.init(el)
}

export function buildRateOption(points: TrendPoint[]): EChartsOption {
  return {
    tooltip: { trigger: 'axis' },
    legend: { data: ['回复率', '超时率'] },
    grid: { left: 40, right: 20, top: 40, bottom: 30 },
    xAxis: { type: 'category', data: points.map((p) => p.date.slice(5)) },
    yAxis: { type: 'value', axisLabel: { formatter: '{value}%' } },
    series: [
      {
        name: '回复率',
        type: 'line',
        data: points.map((p) => p.replyRate),
        itemStyle: { color: '#409EFF' }
      },
      {
        name: '超时率',
        type: 'line',
        data: points.map((p) => p.timeoutRate),
        itemStyle: { color: '#F56C6C' }
      }
    ]
  }
}

export function buildCountOption(points: TrendPoint[]): EChartsOption {
  return {
    tooltip: { trigger: 'axis' },
    legend: { data: ['应回复数', '已回复数'] },
    grid: { left: 40, right: 20, top: 40, bottom: 30 },
    xAxis: { type: 'category', data: points.map((p) => p.date.slice(5)) },
    yAxis: { type: 'value' },
    series: [
      {
        name: '应回复数',
        type: 'bar',
        data: points.map((p) => p.shouldReplyCount),
        itemStyle: { color: '#A0CFFF' }
      },
      {
        name: '已回复数',
        type: 'bar',
        data: points.map((p) => p.repliedCount),
        itemStyle: { color: '#409EFF' }
      }
    ]
  }
}

export function buildDistOption(list: TimeoutDistItem[]): EChartsOption {
  return {
    tooltip: { trigger: 'axis' },
    grid: { left: 100, right: 30, top: 20, bottom: 20 },
    xAxis: { type: 'value', axisLabel: { formatter: '{value}%' } },
    yAxis: { type: 'category', data: list.map((i) => i.name).reverse() },
    series: [
      {
        type: 'bar',
        data: list.map((i) => i.ratio).reverse(),
        itemStyle: { color: '#E6A23C' },
        label: { show: true, position: 'right', formatter: '{c}%' }
      }
    ]
  }
}

export function buildUrgeOption(before: number, after: number): EChartsOption {
  return {
    tooltip: { trigger: 'axis' },
    grid: { left: 40, right: 20, top: 30, bottom: 30 },
    xAxis: { type: 'category', data: ['催办前回复率', '催办后回复率'] },
    yAxis: { type: 'value', axisLabel: { formatter: '{value}%' } },
    series: [
      {
        type: 'bar',
        data: [
          { value: before, itemStyle: { color: '#909399' } },
          { value: after, itemStyle: { color: '#67C23A' } }
        ],
        barWidth: 48,
        label: { show: true, position: 'top', formatter: '{c}%' }
      }
    ]
  }
}

export function buildRankOption(list: RankItem[], color: string): EChartsOption {
  const avg = list[0]?.avg ?? 0
  return {
    tooltip: { trigger: 'axis' },
    grid: { left: 80, right: 20, top: 20, bottom: 30 },
    xAxis: { type: 'value', axisLabel: { formatter: '{value}%' } },
    yAxis: { type: 'category', data: list.map((i) => i.name).reverse() },
    series: [
      {
        type: 'bar',
        data: list.map((i) => i.value).reverse(),
        itemStyle: { color },
        markLine: {
          data: [{ xAxis: avg }],
          label: { formatter: `均值 ${avg}%` }
        }
      }
    ]
  }
}
