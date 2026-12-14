<template>
  <div class="panel">
    <div ref="chartRef" class="chart-box" />
    <ElTable :data="tiers" border stripe size="small" :max-height="full ? undefined : 200">
      <ElTableColumn prop="tier" label="开发率档位" width="120" />
      <ElTableColumn prop="headcount" label="人数" width="88" align="right" />
      <ElTableColumn label="占比" width="88" align="right">
        <template #default="{ row }">{{ row.sharePct }}%</template>
      </ElTableColumn>
    </ElTable>
    <ElTable
      v-if="full && staff.length"
      class="staff-table"
      :data="staff"
      border
      stripe
      size="small"
    >
      <ElTableColumn prop="dept" label="部门" width="108" fixed />
      <ElTableColumn prop="staff" label="员工" width="96" />
      <ElTableColumn label="综合开发率" width="112" align="right">
        <template #default="{ row }">{{ row.devRate }}</template>
      </ElTableColumn>
      <ElTableColumn prop="tier" label="档位" width="108" />
      <ElTableColumn prop="resourceCount" label="资源量" width="96" align="right" />
      <ElTableColumn prop="payCount" label="支付人数" width="100" align="right" />
    </ElTable>
    <p class="hint">规划表：&gt;3.5 / 3–3.5 / 2.5–3.0 / 2–2.5 / &lt;2.0；按员工人数占比 Mock</p>
  </div>
</template>

<script setup lang="ts">
  import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
  import { echarts, type EChartsOption } from '@/utils/echarts'
  import type { NpDevRateStaffRow, NpDevRateTierRow } from '@/types/new-purchase-wiki-modules'

  const props = withDefaults(
    defineProps<{
      tiers: NpDevRateTierRow[]
      staff?: NpDevRateStaffRow[]
      full?: boolean
    }>(),
    { staff: () => [], full: false }
  )

  const chartRef = ref<HTMLElement | null>(null)
  let chart: ReturnType<typeof echarts.init> | null = null
  let resizeObs: ResizeObserver | null = null

  function render() {
    if (!chartRef.value) return
    if (!chart) chart = echarts.init(chartRef.value)
    const option: EChartsOption = {
      grid: { left: 48, right: 16, top: 24, bottom: 32 },
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        data: props.tiers.map((t) => t.tier)
      },
      yAxis: { type: 'value', name: '人数' },
      series: [
        {
          type: 'bar',
          barMaxWidth: 40,
          data: props.tiers.map((t) => t.headcount),
          itemStyle: { borderRadius: [4, 4, 0, 0], color: '#5B8FF9' }
        }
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
    () => props.tiers,
    async () => {
      await nextTick()
      render()
    },
    { deep: true }
  )

  onBeforeUnmount(() => {
    resizeObs?.disconnect()
    chart?.dispose()
    chart = null
  })
</script>

<style scoped lang="scss">
  .chart-box {
    height: 220px;
    margin-bottom: 12px;
  }

  .staff-table {
    margin-top: 16px;
  }

  .hint {
    margin: 8px 0 0;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
</style>