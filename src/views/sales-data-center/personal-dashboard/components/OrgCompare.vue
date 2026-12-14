<template>
  <ElCard shadow="never" class="section-card">
    <div class="section-head">
      <span class="section-title">我 vs 组织</span>
      <div class="legend">
        <span class="dot self" />本人
        <span class="dot team" />小组
        <span class="dot dept" />部门
      </div>
    </div>
    <div ref="chartRef" class="chart-box" />
  </ElCard>
</template>

<script setup lang="ts">
  import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
  import { echarts, type EChartsOption } from '@/utils/echarts'
  import type { OrgCompareItem } from '@/types/sales-dashboard'

  const props = defineProps<{ items: OrgCompareItem[] }>()
  defineOptions({ name: 'PersonalOrgCompare' })

  const chartRef = ref<HTMLElement>()
  let chart: ReturnType<typeof echarts.init> | null = null
  let resizeObs: ResizeObserver | null = null

  function render() {
    if (!chartRef.value) return
    if (!chart) chart = echarts.init(chartRef.value)
    const categories = props.items.map((i) => i.label)
    const selfData = props.items.map((i) => ({
      value: i.selfValue,
      itemStyle: { color: i.belowAvg ? '#f56c6c' : '#409eff' }
    }))
    const option: EChartsOption = {
      grid: { left: 48, right: 16, top: 36, bottom: 28 },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const list = params as Array<{ seriesName: string; value: number; dataIndex: number }>
          const idx = list[0]?.dataIndex ?? 0
          const item = props.items[idx]
          if (!item) return ''
          const flag = item.belowAvg ? '（低于小组均值）' : ''
          return `${item.label}${flag}<br/>本人：${item.selfValue}%<br/>小组：${item.teamAvg}%<br/>部门：${item.deptAvg}%<br/>占小组贡献 ${item.shareInTeam}`
        }
      },
      legend: { top: 0, data: ['本人', '小组', '部门'] },
      xAxis: { type: 'category', data: categories, axisTick: { show: false } },
      yAxis: {
        type: 'value',
        axisLabel: { formatter: '{value}%' },
        splitLine: { lineStyle: { type: 'dashed' } }
      },
      series: [
        { name: '本人', type: 'bar', barMaxWidth: 22, data: selfData },
        { name: '小组', type: 'bar', barMaxWidth: 22, itemStyle: { color: '#67c23a' }, data: props.items.map((i) => i.teamAvg) },
        { name: '部门', type: 'bar', barMaxWidth: 22, itemStyle: { color: '#e6a23c' }, data: props.items.map((i) => i.deptAvg) }
      ]
    }
    chart.setOption(option, true)
  }

  function onResize() {
    chart?.resize()
  }

  onMounted(async () => {
    await nextTick()
    render()
    resizeObs = new ResizeObserver(() => onResize())
    if (chartRef.value) resizeObs.observe(chartRef.value)
    window.addEventListener('resize', onResize)
  })

  onBeforeUnmount(() => {
    resizeObs?.disconnect()
    window.removeEventListener('resize', onResize)
    chart?.dispose()
    chart = null
  })

  watch(() => props.items, render, { deep: true })
</script>

<style scoped lang="scss">
  .section-card {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;

    :deep(.el-card__body) {
      padding: 16px 20px;
    }
  }

  .section-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
  }

  .section-title {
    font-size: 15px;
    font-weight: 600;
  }

  .legend {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .dot {
    display: inline-block;
    width: 8px;
    height: 8px;
    border-radius: 2px;
    margin-right: 4px;
    vertical-align: middle;

    &.self {
      background: #409eff;
    }

    &.team {
      background: #67c23a;
    }

    &.dept {
      background: #e6a23c;
    }
  }

  .chart-box {
    height: 260px;
  }
</style>
