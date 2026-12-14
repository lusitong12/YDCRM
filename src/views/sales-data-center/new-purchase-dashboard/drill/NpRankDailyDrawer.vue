<template>
  <ElDrawer :model-value="modelValue" size="720px" append-to-body destroy-on-close @close="emit('update:modelValue', false)">
    <template #header>
      <div class="hdr">{{ title }}</div>
    </template>
    <p class="meta">近 7 日开通/业绩明细（规划表：排行榜下钻日单）</p>
    <div ref="chartRef" class="chart" />
    <ElTable :data="rows" border stripe size="small" max-height="320">
      <ElTableColumn prop="date" label="日期" width="120" />
      <ElTableColumn prop="staff" label="员工" width="88" />
      <ElTableColumn prop="orderCount" label="开通单数" width="96" align="right" />
      <ElTableColumn label="业绩" width="108" align="right">
        <template #default="{ row }">{{ money(row.revenue) }}</template>
      </ElTableColumn>
      <ElTableColumn label="退款" width="96" align="right">
        <template #default="{ row }">{{ row.refundAmount ? money(row.refundAmount) : '—' }}</template>
      </ElTableColumn>
      <ElTableColumn label="净业绩" width="108" align="right">
        <template #default="{ row }">{{ money(row.netRevenue) }}</template>
      </ElTableColumn>
      <ElTableColumn label="当日R" width="88" align="right">
        <template #default="{ row }">{{ row.rValue ? row.rValue.toFixed(2) : '—' }}</template>
      </ElTableColumn>
    </ElTable>
  </ElDrawer>
</template>

<script setup lang="ts">
  import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
  import { echarts, type EChartsOption } from '@/utils/echarts'
  import type { NpRankDailyRow } from '@/types/new-purchase-drill'

  const props = defineProps<{
    modelValue: boolean
    title: string
    rows: NpRankDailyRow[]
  }>()

  const emit = defineEmits<{ 'update:modelValue': [boolean] }>()

  const chartRef = ref<HTMLElement | null>(null)
  let chart: ReturnType<typeof echarts.init> | null = null

  function money(v: number) {
    return `¥${v.toLocaleString('zh-CN')}`
  }

  async function render() {
    if (!props.modelValue || !chartRef.value) return
    await nextTick()
    if (!chart) chart = echarts.init(chartRef.value)
    const option: EChartsOption = {
      grid: { left: 48, right: 16, top: 24, bottom: 28 },
      tooltip: { trigger: 'axis' },
      legend: { data: ['净业绩', '退款'] },
      xAxis: { type: 'category', data: props.rows.map((r) => r.date) },
      yAxis: { type: 'value' },
      series: [
        { name: '净业绩', type: 'bar', data: props.rows.map((r) => r.netRevenue), barMaxWidth: 28 },
        { name: '退款', type: 'line', data: props.rows.map((r) => r.refundAmount) }
      ]
    }
    chart.setOption(option, true)
  }

  watch(
    () => [props.modelValue, props.rows],
    () => render()
  )

  onBeforeUnmount(() => {
    chart?.dispose()
  })
</script>

<style scoped lang="scss">
  .hdr {
    font-weight: 600;
  }

  .meta {
    margin: 0 0 12px;
    font-size: 13px;
    color: var(--el-text-color-secondary);
  }

  .chart {
    height: 200px;
    margin-bottom: 12px;
  }
</style>