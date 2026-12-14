<!-- 月目标与新购、3升6、6升8 红绿灯 -->
<template>
  <BoardCard title="目标红绿灯">
    <div v-if="cards?.length" class="targets-wrap">
      <LeaderV2ChartPane v-if="issuedCards.length" :option="chartOption" :height="200" />
      <div class="target-grid">
        <div v-for="card in cards" :key="card.key" class="target-card" :class="{ behind: card.behind }">
          <div class="target-card__title">
            <span>{{ card.title }}</span>
            <ElTag v-if="!card.issued" size="small">未下达</ElTag>
            <ElTag v-else-if="card.behind" type="danger" size="small">掉队</ElTag>
          </div>
          <template v-if="card.issued">
            <p class="target-card__main">{{ card.actual }}</p>
            <p class="target-card__line">月目标 {{ card.monthTarget }}</p>
            <p class="target-card__line">应完成 {{ card.shouldDone }}</p>
            <p class="target-card__line">缺口 {{ card.gap }} · 完成率 {{ card.rate }}</p>
          </template>
          <p v-else class="target-card__line">本周目标尚未下达</p>
        </div>
      </div>
    </div>
    <ElEmpty v-else description="暂无" />
  </BoardCard>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import type { EChartsOption } from '@/utils/echarts'
  import type { TargetCard } from '@/types/leader-dashboard-v2'
  import { parsePercentText } from '../utils/parse-metric'
  import BoardCard from './BoardCard.vue'
  import LeaderV2ChartPane from './LeaderV2ChartPane.vue'

  defineOptions({ name: 'LeaderBoardV2Targets' })

  const props = defineProps<{ cards: TargetCard[] | null }>()

  const issuedCards = computed(() => (props.cards ?? []).filter((c) => c.issued))

  const chartOption = computed<EChartsOption>(() => {
    const list = issuedCards.value
    return {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: 8, right: 24, bottom: 8, top: 24, containLabel: true },
      xAxis: { type: 'value', max: 100, axisLabel: { formatter: '{value}%' } },
      yAxis: { type: 'category', data: list.map((c) => c.title) },
      series: [
        {
          type: 'bar',
          barMaxWidth: 18,
          data: list.map((c) => ({
            value: parsePercentText(c.rate),
            itemStyle: { color: c.behind ? '#f56c6c' : '#67c23a', borderRadius: [0, 4, 4, 0] }
          })),
          label: { show: true, position: 'right', formatter: '{c}%' }
        }
      ]
    }
  })
</script>

<style scoped lang="scss">
  .targets-wrap {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .target-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
  }

  .target-card {
    padding: 12px;
    border-radius: 8px;
    background: var(--el-fill-color-light);

    &.behind {
      background: var(--el-color-danger-light-9);
    }
  }

  .target-card__title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 13px;
    font-weight: 600;
  }

  .target-card__main {
    margin: 8px 0 4px;
    font-size: 22px;
    font-weight: 600;
  }

  .target-card__line {
    margin: 0;
    color: var(--el-text-color-secondary);
    font-size: 12px;
    line-height: 1.6;
  }

  @media (max-width: 1200px) {
    .target-grid {
      grid-template-columns: 1fr 1fr;
    }
  }
</style>