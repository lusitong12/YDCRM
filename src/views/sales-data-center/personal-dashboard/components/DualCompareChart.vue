<template>
  <ElCard shadow="never" class="section-card">
    <div class="section-title">转化双对比</div>
    <div class="charts">
      <div class="chart-pane">
        <div class="pane-title">环比自己（本期 vs 上期）</div>
        <div ref="periodRef" class="chart-box" />
      </div>
      <div class="chart-pane">
        <div class="pane-title">我 vs 团队均值</div>
        <div ref="teamRef" class="chart-box" />
      </div>
    </div>
  </ElCard>
</template>

<script setup lang="ts">
  import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
  import { echarts, type EChartsOption } from '@/utils/echarts'
  import type { ConvertComparePoint } from '@/types/sales-dashboard'

  const props = defineProps<{ data: ConvertComparePoint[] }>()
  defineOptions({ name: 'PersonalDualCompareChart' })

  const periodRef = ref<HTMLElement>()
  const teamRef = ref<HTMLElement>()
  let periodChart: ReturnType<typeof echarts.init> | null = null
  let teamChart: ReturnType<typeof echarts.init> | null = null
  let resizeObs: ResizeObserver | null = null

  function baseOption(categories: string[], series: EChartsOption['series']): EChartsOption {
    return {
      grid: { left: 40, right: 12, top: 36, bottom: 28 },
      tooltip: { trigger: 'axis' },
      legend: { top: 0 },
      xAxis: { type: 'category', data: categories, axisTick: { show: false } },
      yAxis: { type: 'value', splitLine: { lineStyle: { type: 'dashed' } } },
      series
    }
  }

  function render() {
    if (!periodRef.value || !teamRef.value) return
    if (!periodChart) periodChart = echarts.init(periodRef.value)
    if (!teamChart) teamChart = echarts.init(teamRef.value)
    const labels = props.data.map((d) => d.label)
    periodChart.setOption(
      baseOption(labels, [
        { name: '本期', type: 'bar', barMaxWidth: 28, data: props.data.map((d) => d.current) },
        { name: '上期', type: 'bar', barMaxWidth: 28, data: props.data.map((d) => d.previous) }
      ]),
      true
    )
    teamChart.setOption(
      baseOption(labels, [
        { name: '我', type: 'bar', barMaxWidth: 28, data: props.data.map((d) => d.selfValue) },
        { name: '团队均值', type: 'bar', barMaxWidth: 28, data: props.data.map((d) => d.teamAvg) }
      ]),
      true
    )
  }

  function onResize() {
    periodChart?.resize()
    teamChart?.resize()
  }

  onMounted(async () => {
    await nextTick()
    render()
    resizeObs = new ResizeObserver(() => onResize())
    if (periodRef.value) resizeObs.observe(periodRef.value)
    if (teamRef.value) resizeObs.observe(teamRef.value)
    window.addEventListener('resize', onResize)
  })

  onBeforeUnmount(() => {
    resizeObs?.disconnect()
    resizeObs = null
    window.removeEventListener('resize', onResize)
    periodChart?.dispose()
    teamChart?.dispose()
    periodChart = null
    teamChart = null
  })

  watch(
    () => props.data,
    () => render(),
    { deep: true }
  )
</script>

<style scoped lang="scss">
  .section-card {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;
    height: 100%;

    :deep(.el-card__body) {
      height: 100%;
      box-sizing: border-box;
      padding: 16px 20px;
      display: flex;
      flex-direction: column;
    }
  }

  .section-title {
    flex-shrink: 0;
    margin-bottom: 12px;
    font-size: 15px;
    font-weight: 600;
  }

  .pane-title {
    flex-shrink: 0;
    margin-bottom: 4px;
    font-size: 13px;
    color: var(--el-text-color-secondary);
  }

  .charts {
    display: grid;
    flex: 1;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    min-height: 200px;
  }

  .chart-pane {
    display: flex;
    flex-direction: column;
    min-height: 0;
  }

  .chart-box {
    flex: 1;
    min-height: 180px;
  }

  @media (max-width: 1200px) {
    .charts {
      grid-template-columns: 1fr;
    }
  }
</style>
