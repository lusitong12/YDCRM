<!-- 星级爆发、外诉与退款 -->
<template>
  <BoardCard title="风险">
    <div v-if="risks?.length" class="chart-block">
      <LeaderV2ChartPane :option="burstOption" :height="240" />
    </div>
    <h4>星级爆发</h4>
    <ElTable v-if="risks?.length" :data="risks" size="small">
      <ElTableColumn prop="star" label="星级" min-width="80" />
      <ElTableColumn prop="resource" label="资源量" min-width="90" />
      <ElTableColumn prop="totalRate" label="总爆发率" min-width="100" />
      <ElTableColumn prop="day5" label="5日" min-width="80" />
      <ElTableColumn prop="day10" label="10日" min-width="80" />
      <ElTableColumn prop="day30" label="30日" min-width="80" />
      <ElTableColumn label="状态" width="100">
        <template #default="{ row }">
          <ElTag v-if="row.over" type="danger">超目标</ElTag>
          <span v-else>正常</span>
        </template>
      </ElTableColumn>
    </ElTable>
    <ElEmpty v-else description="暂无" />
    <LeaderV2ChartPane v-if="complaints?.length" :option="complaintOption" :height="200" class="complaint-chart" />
    <h4>外诉</h4>
    <ElTable v-if="complaints?.length" :data="complaints" size="small">
      <ElTableColumn prop="star" label="星级" min-width="80" />
      <ElTableColumn prop="count" label="投诉量" min-width="90" />
      <ElTableColumn prop="channel" label="投诉渠道" min-width="120" />
    </ElTable>
    <ElEmpty v-else description="暂无" />
    <h4>退款</h4>
    <div v-if="refund" class="refund">
      <span>金额 {{ refund.amount }}</span>
      <template v-if="refund.configured">
        <span>目标 {{ refund.target }}</span>
        <ElTag v-if="refund.over" type="danger">超目标</ElTag>
        <span v-else>未超目标</span>
      </template>
      <span v-else>目标未配置</span>
      <span>{{ refund.structure }}</span>
    </div>
    <ElEmpty v-else description="暂无" />
  </BoardCard>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import type { EChartsOption } from '@/utils/echarts'
  import type { ComplaintRow, RefundBlock, RiskRow } from '@/types/leader-dashboard-v2'
  import { parsePercentText } from '../utils/parse-metric'
  import BoardCard from './BoardCard.vue'
  import LeaderV2ChartPane from './LeaderV2ChartPane.vue'

  defineOptions({ name: 'LeaderBoardV2Risk' })

  const props = defineProps<{
    risks: RiskRow[] | null
    complaints: ComplaintRow[] | null
    refund: RefundBlock | null
  }>()

  const burstOption = computed<EChartsOption>(() => {
    const list = props.risks ?? []
    return {
      title: { text: '星级爆发 · 5/10/30 日', textStyle: { fontSize: 12, fontWeight: 500 } },
      tooltip: { trigger: 'axis' },
      legend: { data: ['5日', '10日', '30日', '总爆发'], top: 24 },
      grid: { left: 8, right: 8, bottom: 8, top: 56, containLabel: true },
      xAxis: { type: 'category', data: list.map((r) => r.star) },
      yAxis: { type: 'value', axisLabel: { formatter: '{value}%' } },
      series: [
        {
          name: '5日',
          type: 'bar',
          barMaxWidth: 16,
          data: list.map((r) => parsePercentText(r.day5))
        },
        {
          name: '10日',
          type: 'bar',
          barMaxWidth: 16,
          data: list.map((r) => parsePercentText(r.day10))
        },
        {
          name: '30日',
          type: 'bar',
          barMaxWidth: 16,
          data: list.map((r) => ({
            value: parsePercentText(r.day30),
            itemStyle: { color: r.over ? '#f56c6c' : undefined }
          }))
        },
        {
          name: '总爆发',
          type: 'line',
          data: list.map((r) => parsePercentText(r.totalRate))
        }
      ]
    }
  })

  const complaintOption = computed<EChartsOption>(() => {
    const list = props.complaints ?? []
    return {
      title: { text: '外诉投诉量', textStyle: { fontSize: 12 } },
      tooltip: { trigger: 'axis' },
      grid: { left: 8, right: 8, bottom: 8, top: 36, containLabel: true },
      xAxis: { type: 'category', data: list.map((r) => `${r.star}星`) },
      yAxis: { type: 'value' },
      series: [
        {
          type: 'bar',
          barMaxWidth: 32,
          data: list.map((r) => r.count),
          itemStyle: { color: '#e6a23c' }
        }
      ]
    }
  })
</script>

<style scoped lang="scss">
  .chart-block {
    margin-bottom: 8px;
  }

  .complaint-chart {
    margin: 8px 0;
  }

  h4 {
    margin: 12px 0 8px;
    font-size: 13px;
    font-weight: 600;
  }

  h4:first-of-type {
    margin-top: 0;
  }

  .refund {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    align-items: center;
    font-size: 13px;
  }
</style>