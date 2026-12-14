<!-- 新资源、库存、重复进线、综合开发率对照 -->
<template>
  <BoardCard title="开发率对照">
    <div v-if="rows?.length" class="chart-table">
      <LeaderV2ChartPane :option="chartOption" :height="240" />
      <ElTable :data="rows" size="small" class="compact-table">
        <ElTableColumn prop="name" label="口径" min-width="100" />
        <ElTableColumn prop="rate" label="开发率" min-width="88" />
        <ElTableColumn prop="completion" label="目标完成度" min-width="108" />
        <ElTableColumn prop="delta" label="较上月" min-width="80" />
        <ElTableColumn label="状态" width="80">
          <template #default="{ row }">
            <ElTag v-if="row.behind" type="danger" size="small">掉队</ElTag>
            <span v-else>正常</span>
          </template>
        </ElTableColumn>
      </ElTable>
    </div>
    <ElEmpty v-else description="暂无" />
  </BoardCard>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import type { EChartsOption } from '@/utils/echarts'
  import type { DevRateRow } from '@/types/leader-dashboard-v2'
  import { parsePercentText } from '../utils/parse-metric'
  import BoardCard from './BoardCard.vue'
  import LeaderV2ChartPane from './LeaderV2ChartPane.vue'

  defineOptions({ name: 'LeaderBoardV2DevRate' })

  const props = defineProps<{ rows: DevRateRow[] | null }>()

  const chartOption = computed<EChartsOption>(() => {
    const list = props.rows ?? []
    return {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { data: ['开发率', '目标完成度'], top: 0 },
      grid: { left: 12, right: 12, bottom: 8, top: 36, containLabel: true },
      xAxis: { type: 'category', data: list.map((r) => r.name), axisLabel: { interval: 0, rotate: list.length > 4 ? 18 : 0 } },
      yAxis: { type: 'value', axisLabel: { formatter: '{value}%' }, max: 100 },
      series: [
        {
          name: '开发率',
          type: 'bar',
          barMaxWidth: 28,
          data: list.map((r) => ({
            value: parsePercentText(r.rate),
            itemStyle: { color: r.behind ? '#f56c6c' : '#409eff' }
          }))
        },
        {
          name: '目标完成度',
          type: 'bar',
          barMaxWidth: 28,
          data: list.map((r) => parsePercentText(r.completion)),
          itemStyle: { color: '#10b981' }
        }
      ]
    }
  })
</script>

<style scoped lang="scss">
  .chart-table {
    display: grid;
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
    gap: 16px;
    align-items: start;
  }

  @media (max-width: 1100px) {
    .chart-table {
      grid-template-columns: 1fr;
    }
  }
</style>