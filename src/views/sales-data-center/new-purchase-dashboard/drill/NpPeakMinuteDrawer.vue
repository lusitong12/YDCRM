<template>
  <ElDrawer :model-value="modelValue" size="640px" append-to-body destroy-on-close @close="emit('update:modelValue', false)">
    <template #header>
      <div class="hdr">峰值分钟趋势 · {{ data?.courseLabel }}</div>
    </template>
    <p v-if="data" class="meta">
      峰值出现在第 {{ data.peakMinute }} 分钟，峰值人数 {{ data.peakCount }}（Wiki 16159694）
    </p>
    <div ref="chartRef" class="chart" />
    <p class="hint">折线：在线 / 进入 / 退出；柱：小黄车点击（分钟段）</p>
  </ElDrawer>
</template>

<script setup lang="ts">
  import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
  import { echarts, type EChartsOption } from '@/utils/echarts'
  import type { NpPeakMinutePayload } from '@/types/new-purchase-drill'

  const props = defineProps<{
    modelValue: boolean
    data: NpPeakMinutePayload | null
  }>()

  const emit = defineEmits<{ 'update:modelValue': [boolean] }>()

  const chartRef = ref<HTMLElement | null>(null)
  let chart: ReturnType<typeof echarts.init> | null = null

  async function render() {
    if (!props.modelValue || !props.data || !chartRef.value) return
    await nextTick()
    if (!chart) chart = echarts.init(chartRef.value)
    const s = props.data.series
    const option: EChartsOption = {
      grid: { left: 44, right: 16, top: 40, bottom: 32 },
      tooltip: { trigger: 'axis' },
      legend: { data: ['在线人数', '进入', '退出', '小黄车点击'] },
      xAxis: { type: 'category', data: s.map((p) => `${p.minute}分`) },
      yAxis: [{ type: 'value' }, { type: 'value', splitLine: { show: false } }],
      series: [
        { name: '在线人数', type: 'line', smooth: true, data: s.map((p) => p.online) },
        { name: '进入', type: 'line', smooth: true, data: s.map((p) => p.enter) },
        { name: '退出', type: 'line', smooth: true, data: s.map((p) => p.exit) },
        {
          name: '小黄车点击',
          type: 'bar',
          yAxisIndex: 1,
          barMaxWidth: 14,
          data: s.map((p) => p.cartClick)
        }
      ]
    }
    chart.setOption(option, true)
    chart.resize()
  }

  watch(
    () => [props.modelValue, props.data],
    () => render()
  )

  onBeforeUnmount(() => {
    chart?.dispose()
    chart = null
  })
</script>

<style scoped lang="scss">
  .hdr {
    font-weight: 600;
  }

  .meta {
    margin: 0 0 12px;
    font-size: 13px;
  }

  .chart {
    height: 360px;
  }

  .hint {
    margin-top: 12px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
</style>