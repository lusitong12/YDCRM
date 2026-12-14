<!-- 升级业绩、价格带与开户差异 -->
<template>
  <BoardCard title="升级与价格带">
    <template v-if="active" #extra>
      <ElButton link @click="active = null">返回</ElButton>
    </template>
    <template v-if="active">
      <p class="drill-title">{{ active.name }} · 小组差异</p>
      <ElTable v-if="active.teams.length" :data="active.teams">
        <ElTableColumn prop="name" label="小组" min-width="140" />
        <ElTableColumn prop="primary" label="该档升级率" min-width="120" />
      </ElTable>
      <ElEmpty v-else description="暂无" />
    </template>
    <template v-else>
      <div v-if="upgrades?.length || prices?.length" class="chart-row">
        <LeaderV2ChartPane v-if="upgrades?.length" :option="upgradeOption" :height="220" />
        <LeaderV2ChartPane v-if="prices?.length" :option="priceOption" :height="220" />
      </div>
      <ElTable v-if="upgrades?.length" :data="upgrades">
        <ElTableColumn prop="name" label="业务线" min-width="100" />
        <ElTableColumn prop="amount" label="业绩" min-width="100" />
        <ElTableColumn prop="orders" label="订单" min-width="80" />
        <ElTableColumn prop="rate" label="开发率" min-width="100" />
        <ElTableColumn label="状态" width="90">
          <template #default="{ row }">
            <ElTag v-if="row.behind" type="danger">掉队</ElTag>
            <span v-else>正常</span>
          </template>
        </ElTableColumn>
      </ElTable>
      <ElEmpty v-else description="暂无" />
      <h4>价格带</h4>
      <ElTable v-if="prices?.length" :data="prices">
        <ElTableColumn label="价格带" min-width="120">
          <template #default="{ row }">
            <ElButton link @click="active = row">{{ row.name }}</ElButton>
          </template>
        </ElTableColumn>
        <ElTableColumn prop="rate" label="升级率" min-width="100" />
      </ElTable>
      <ElEmpty v-else description="暂无" />
      <h4>开户 / 未开户</h4>
      <ElTable v-if="accounts?.length" :data="accounts">
        <ElTableColumn prop="name" label="客户" min-width="120" />
        <ElTableColumn prop="upgradeRate" label="升级率" min-width="100" />
        <ElTableColumn prop="burstRate" label="开通后爆发率" min-width="130" />
      </ElTable>
      <ElEmpty v-else description="暂无" />
    </template>
  </BoardCard>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import type { EChartsOption } from '@/utils/echarts'
  import type { AccountRow, PriceRow, UpgradeRow } from '@/types/leader-dashboard-v2'
  import { parsePercentText } from '../utils/parse-metric'
  import BoardCard from './BoardCard.vue'
  import LeaderV2ChartPane from './LeaderV2ChartPane.vue'

  defineOptions({ name: 'LeaderBoardV2Upgrade' })

  const props = defineProps<{
    upgrades: UpgradeRow[] | null
    prices: PriceRow[] | null
    accounts: AccountRow[] | null
  }>()

  const active = ref<PriceRow | null>(null)

  const upgradeOption = computed<EChartsOption>(() => {
    const list = props.upgrades ?? []
    return {
      title: { text: '业务线订单量', textStyle: { fontSize: 12 } },
      tooltip: { trigger: 'axis' },
      grid: { left: 8, right: 8, bottom: 8, top: 36, containLabel: true },
      xAxis: { type: 'category', data: list.map((r) => r.name) },
      yAxis: { type: 'value' },
      series: [
        {
          type: 'bar',
          barMaxWidth: 28,
          data: list.map((r) => ({
            value: r.orders,
            itemStyle: { color: r.behind ? '#f56c6c' : '#409eff' }
          }))
        }
      ]
    }
  })

  const priceOption = computed<EChartsOption>(() => {
    const list = props.prices ?? []
    return {
      title: { text: '价格带升级率', textStyle: { fontSize: 12 } },
      tooltip: { trigger: 'axis' },
      grid: { left: 8, right: 16, bottom: 8, top: 36, containLabel: true },
      xAxis: { type: 'value', axisLabel: { formatter: '{value}%' } },
      yAxis: { type: 'category', data: list.map((r) => r.name) },
      series: [
        {
          type: 'bar',
          barMaxWidth: 18,
          data: list.map((r) => parsePercentText(r.rate)),
          itemStyle: { color: '#10b981', borderRadius: [0, 4, 4, 0] }
        }
      ]
    }
  })

  watch(
    () => props.prices,
    () => {
      active.value = null
    }
  )
</script>

<style scoped lang="scss">
  .chart-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin-bottom: 8px;
  }

  h4 {
    margin: 12px 0 8px;
    font-size: 13px;
    font-weight: 600;
  }

  .drill-title {
    margin: 0 0 8px;
    font-size: 13px;
  }

  @media (max-width: 1100px) {
    .chart-row {
      grid-template-columns: 1fr;
    }
  }
</style>