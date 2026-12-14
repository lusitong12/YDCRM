<template>
  <ElCollapse v-model="openNames" class="aux-collapse">
    <ElCollapseItem name="rank">
      <template #title>
        <span class="collapse-title">多维度排行榜（业绩 / 到课 / 冒泡）</span>
      </template>
      <DashboardMetricRankBoard
        v-if="openNames.includes('rank')"
        variant="newPurchase"
        @bar-click="onRankBar"
      />
    </ElCollapseItem>
    <ElCollapseItem name="devdist">
      <template #title>
        <div class="collapse-title-row">
          <span class="collapse-title">开发率档位分布</span>
          <ElButton link type="primary" size="small" @click.stop="goDetail('devdist')">
            查看更多
          </ElButton>
        </div>
      </template>
      <NpDevRateDistPanel
        v-if="openNames.includes('devdist')"
        :tiers="data.devRateTiers"
        :staff="data.devRateStaff"
      />
    </ElCollapseItem>
    <ElCollapseItem name="lock">
      <template #title>
        <div class="collapse-title-row">
          <span class="collapse-title">核心功能上锁点击（日趋势 + 汇总表）</span>
          <ElButton link type="primary" size="small" @click.stop="goDetail('lock')">
            查看更多
          </ElButton>
        </div>
      </template>
      <NpCoreLockPanel v-if="openNames.includes('lock')" :rows="data.coreLockDaily" />
    </ElCollapseItem>
    <ElCollapseItem name="monthly">
      <template #title>
        <div class="collapse-title-row">
          <span class="collapse-title">月度重复资源开发率（去重）</span>
          <ElButton link type="primary" size="small" @click.stop="goDetail('monthly')">
            查看更多
          </ElButton>
        </div>
      </template>
      <NpMonthlyDevPanel v-if="openNames.includes('monthly')" :rows="data.monthlyRepeatDev" />
    </ElCollapseItem>
  </ElCollapse>
</template>

<script setup lang="ts">
  import { inject, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { NP_DASHBOARD_CTX } from './composables/np-dashboard-context'
  import type { NpWikiModulesData } from '@/types/new-purchase-wiki-modules'
  import DashboardMetricRankBoard from '@/views/sales-data-center/components/DashboardMetricRankBoard.vue'
  import { NP_MODULE_DETAIL_ROUTE, type NpWikiModuleKey } from './np-wiki-module-keys'
  import NpCoreLockPanel from './wiki-panels/NpCoreLockPanel.vue'
  import NpDevRateDistPanel from './wiki-panels/NpDevRateDistPanel.vue'
  import NpMonthlyDevPanel from './wiki-panels/NpMonthlyDevPanel.vue'

  defineProps<{ data: NpWikiModulesData }>()

  const ctx = inject(NP_DASHBOARD_CTX)
  const router = useRouter()
  /** 辅助模块默认全部展开，避免折叠内 ECharts 初始化宽高为 0 */
  const openNames = ref<string[]>(['rank', 'devdist', 'lock', 'monthly'])

  function goDetail(key: NpWikiModuleKey) {
    router.push({ name: NP_MODULE_DETAIL_ROUTE, query: { key } })
  }

  function onRankBar(payload: { name: string; pane: 'top' | 'bottom' }) {
    const tag = payload.pane === 'top' ? '优秀榜' : '待提升榜'
    ctx?.openRankDaily(payload.name, tag)
  }
</script>

<style scoped lang="scss">
  .aux-collapse {
    border: none;
    margin-top: 16px;

    :deep(.el-collapse-item__header) {
      font-weight: 600;
      font-size: 14px;
    }

    :deep(.el-collapse-item__wrap) {
      border-bottom: none;
    }
  }

  .collapse-title-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding-right: 8px;
    gap: 12px;
  }

  .collapse-title {
    font-weight: 600;
  }
</style>