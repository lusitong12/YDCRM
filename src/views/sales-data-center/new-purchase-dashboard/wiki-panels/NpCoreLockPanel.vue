<template>
  <div class="panel">
    <p class="lead">点击表中 <strong>日期</strong> 或「查看明细」下钻当日用户清单（Wiki 62818655）</p>
    <div ref="chartRef" class="chart-box" />
    <ElTable :data="rows" border stripe size="small" max-height="240">
      <ElTableColumn label="日期" width="128" fixed>
        <template #default="{ row }">
          <ElButton link type="primary" @click="openDetail(row)">{{ row.date }}</ElButton>
        </template>
      </ElTableColumn>
      <ElTableColumn prop="qrcodeView" label="企微活码查看" width="120" align="right" />
      <ElTableColumn prop="codeSave" label="活码保存" width="100" align="right" />
      <ElTableColumn prop="miniapp" label="跳转小程序" width="112" align="right" />
      <ElTableColumn prop="addWecom" label="加微" width="88" align="right" />
      <ElTableColumn label="操作" width="100" fixed="right">
        <template #default="{ row }">
          <ElButton link type="primary" @click="openDetail(row)">查看明细</ElButton>
        </template>
      </ElTableColumn>
    </ElTable>
  </div>
</template>

<script setup lang="ts">
  import { inject, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
  import { NP_DASHBOARD_CTX } from '../composables/np-dashboard-context'
  import { echarts, type EChartsOption } from '@/utils/echarts'
  import type { NpCoreLockDayRow } from '@/types/new-purchase-wiki-modules'

  const props = defineProps<{ rows: NpCoreLockDayRow[] }>()

  const ctx = inject(NP_DASHBOARD_CTX)

  function openDetail(row: NpCoreLockDayRow) {
    ctx?.openCoreLockDetail(row.date)
  }

  const chartRef = ref<HTMLElement | null>(null)
  let chart: ReturnType<typeof echarts.init> | null = null
  let resizeObs: ResizeObserver | null = null

  function render() {
    if (!chartRef.value) return
    if (!chart) chart = echarts.init(chartRef.value)
    const option: EChartsOption = {
      grid: { left: 40, right: 16, top: 32, bottom: 28 },
      tooltip: { trigger: 'axis' },
      legend: { top: 0 },
      xAxis: {
        type: 'category',
        data: props.rows.map((r) => r.date.replace(/^\d{4}-/, ''))
      },
      yAxis: { type: 'value' },
      series: [
        { name: '活码查看', type: 'line', smooth: true, data: props.rows.map((r) => r.qrcodeView) },
        { name: '加微', type: 'line', smooth: true, data: props.rows.map((r) => r.addWecom) }
      ]
    }
    chart.setOption(option, true)
    chart.resize()
  }

  onMounted(async () => {
    await nextTick()
    requestAnimationFrame(() => {
      render()
      if (chartRef.value) {
        resizeObs = new ResizeObserver(() => chart?.resize())
        resizeObs.observe(chartRef.value)
      }
    })
  })

  watch(
    () => props.rows,
    async () => {
      await nextTick()
      render()
    }
  )

  onBeforeUnmount(() => {
    resizeObs?.disconnect()
    chart?.dispose()
    chart = null
  })
</script>

<style scoped lang="scss">
  .lead {
    margin: 0 0 12px;
    font-size: 13px;
    color: var(--el-text-color-secondary);
  }

  .chart-box {
    height: 200px;
    margin-bottom: 12px;
  }
</style>