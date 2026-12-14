<template>
  <ElCard shadow="never" class="section-card">
    <div class="section-title">近周期趋势</div>
    <div class="charts-grid">
      <div v-for="item in metrics" :key="item.key" class="chart-item">
        <div class="chart-label">{{ item.label }}</div>
        <div :ref="(el) => setChartRef(item.key, el)" class="chart-box" />
      </div>
    </div>
  </ElCard>
</template>

<script setup lang="ts">
  import { nextTick, onBeforeUnmount, onMounted, watch } from 'vue'
  import { echarts, type EChartsOption } from '@/utils/echarts'
  import type { TrendPoint } from '@/types/sales-dashboard'

  const props = defineProps<{ data: TrendPoint[] }>()
  defineOptions({ name: 'PersonalTrendChart' })

  type MetricKey = 'follow' | 'bubble' | 'attend' | 'deal'

  const metrics: { key: MetricKey; label: string }[] = [
    { key: 'follow', label: '跟进次数' },
    { key: 'bubble', label: '冒泡人数' },
    { key: 'attend', label: '到课人数' },
    { key: 'deal', label: '成交数' }
  ]

  const chartEls: Partial<Record<MetricKey, HTMLElement>> = {}
  const charts: Partial<Record<MetricKey, ReturnType<typeof echarts.init>>> = {}
  let resizeObs: ResizeObserver | null = null

  function setChartRef(key: MetricKey, el: unknown) {
    if (el instanceof HTMLElement) chartEls[key] = el
  }

  function buildOption(key: MetricKey, label: string): EChartsOption {
    return {
      grid: { left: 36, right: 12, top: 16, bottom: 24 },
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        data: props.data.map((d) => d.date),
        axisTick: { show: false },
        axisLabel: { fontSize: 11 }
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { type: 'dashed' } },
        axisLabel: { fontSize: 11 }
      },
      series: [
        {
          name: label,
          type: 'line',
          smooth: true,
          symbolSize: 5,
          areaStyle: { opacity: 0.12 },
          data: props.data.map((d) => d[key])
        }
      ]
    }
  }

  function renderAll() {
    metrics.forEach(({ key, label }) => {
      const el = chartEls[key]
      if (!el) return
      if (!charts[key]) charts[key] = echarts.init(el)
      charts[key]!.setOption(buildOption(key, label), true)
    })
  }

  function onResize() {
    Object.values(charts).forEach((c) => c?.resize())
  }

  onMounted(async () => {
    await nextTick()
    renderAll()
    resizeObs = new ResizeObserver(() => onResize())
    metrics.forEach(({ key }) => {
      const el = chartEls[key]
      if (el) resizeObs?.observe(el)
    })
    window.addEventListener('resize', onResize)
  })

  onBeforeUnmount(() => {
    resizeObs?.disconnect()
    resizeObs = null
    window.removeEventListener('resize', onResize)
    Object.values(charts).forEach((c) => c?.dispose())
    metrics.forEach(({ key }) => {
      delete charts[key]
    })
  })

  watch(
    () => props.data,
    async () => {
      await nextTick()
      renderAll()
    }
  )
</script>

<style scoped lang="scss">
  .section-card {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;

    :deep(.el-card__body) {
      padding: 16px 20px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
  }

  .section-title {
    font-size: 15px;
    font-weight: 600;
  }

  .charts-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px 16px;
  }

  .chart-item {
    min-width: 0;
  }

  .chart-label {
    margin-bottom: 4px;
    font-size: 13px;
    color: var(--el-text-color-regular);
  }

  .chart-box {
    height: 180px;
  }

  @media (max-width: 1200px) {
    .charts-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
