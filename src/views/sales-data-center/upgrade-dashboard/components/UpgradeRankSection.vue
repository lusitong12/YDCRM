<template>
  <ElCard shadow="never" class="module-card">
    <template #header>
      <span class="title">E · 排行榜（总业绩 / 分星级 / 续费）</span>
    </template>
    <p class="hint">柱状条点击下钻员工日单；与顶部售卖周期同源（Mock）。</p>
    <DashboardMetricRankBoard
      variant="upgrade"
      :org-names="{ staff: rankStaffNames }"
      @bar-click="(p) => emit('rank-drill', p.name)"
    />
    <div class="slice-row">
      <div v-for="slice in slices" :key="slice.title" class="slice-card">
        <div class="slice-title">{{ slice.title }}</div>
        <div v-for="row in slice.rows" :key="row.staffName" class="slice-line">
          <span>{{ row.staffName }}</span>
          <span class="val">{{ row.metricValue }}{{ slice.unit }}<template v-if="row.productStar"> · {{ row.productStar }}</template></span>
        </div>
      </div>
    </div>
  </ElCard>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import DashboardMetricRankBoard from '@/views/sales-data-center/components/DashboardMetricRankBoard.vue'
  import type { UpgradeRankSlice } from '@/types/upgrade-dashboard'

  const props = defineProps<{
    total: UpgradeRankSlice[]
    byStar: UpgradeRankSlice[]
    renew: UpgradeRankSlice[]
    rankStaffNames?: string[]
  }>()

  const rankStaffNames = computed(() => props.rankStaffNames)

  const emit = defineEmits<{ 'rank-drill': [staffName: string] }>()

  const slices = computed(() => [
    { title: '周期总业绩（单）', rows: props.total, unit: '单' },
    { title: '分星级产品', rows: props.byStar, unit: '单' },
    { title: '续费', rows: props.renew, unit: '%' }
  ])
</script>

<style scoped lang="scss">
  .module-card {
    border: none !important;
    border-radius: 12px;
  }

  .title {
    font-weight: 600;
  }

  .hint {
    margin: 0 0 12px;
    font-size: 12px;
    color: var(--el-color-primary);
  }

  .slice-row {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    margin-top: 16px;
  }

  .slice-card {
    padding: 12px;
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 10px;
  }

  .slice-title {
    font-weight: 600;
    margin-bottom: 8px;
    font-size: 13px;
  }

  .slice-line {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    margin-bottom: 4px;
  }

  .val {
    color: var(--el-text-color-secondary);
  }

  @media (max-width: 1100px) {
    .slice-row {
      grid-template-columns: 1fr;
    }
  }
</style>