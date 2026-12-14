<template>
  <div class="crm-list-page np-module-detail">
    <ElScrollbar class="page-scroll">
      <div class="scroll-inner">
        <ElCard shadow="never" class="breadcrumb-card">
          <div class="breadcrumb-content">
            <ElButton text @click="goBack">
              <ElIcon><ArrowLeft /></ElIcon>
              返回新购销售看板
            </ElButton>
            <span class="divider">|</span>
            <span class="page-info">{{ pageTitle }}明细</span>
            <div class="spacer" />
            <ElButton type="primary" :icon="Download" @click="onExport">导出</ElButton>
          </div>
        </ElCard>

        <ElCard v-if="wiki" shadow="never" class="detail-card">
          <NpConvertPanel v-if="moduleKey === 'convert'" :blocks="wiki.convertBlocks" />
          <NpDevRateDistPanel
            v-else-if="moduleKey === 'devdist'"
            :tiers="wiki.devRateTiers"
            :staff="wiki.devRateStaff"
            full
          />
          <NpCoreLockPanel v-else-if="moduleKey === 'lock'" :rows="wiki.coreLockDaily" />
          <NpMonthlyDevPanel
            v-else-if="moduleKey === 'monthly'"
            :rows="wiki.monthlyRepeatDev"
          />
        </ElCard>
        <ElEmpty v-else description="无效的模块参数" />
      </div>
    </ElScrollbar>
    <NpDrillLayer ref="drillRef" />
  </div>
</template>

<script setup lang="ts">
  import { ArrowLeft, Download } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { computed, onMounted, provide, ref, type Ref } from 'vue'
  import type { PageStatFilter, SalesDimension } from '@/types/new-purchase-dimension-stats'
  import { useRoute, useRouter } from 'vue-router'
  import { getNpWikiModulesMock } from '@/mock/new-purchase-wiki-modules'
  import type { NpWikiModulesData } from '@/types/new-purchase-wiki-modules'
  import { exportSheet } from '@/views/sales-data-center/retransfer-dashboard/export-sheet'
  import { NP_DASHBOARD_CTX } from '../composables/np-dashboard-context'
  import NpDrillLayer from '../NpDrillLayer.vue'
  import {
    NP_WIKI_MODULE_TITLES,
    type NpWikiModuleKey
  } from '../np-wiki-module-keys'
  import NpConvertPanel from '../wiki-panels/NpConvertPanel.vue'
  import NpCoreLockPanel from '../wiki-panels/NpCoreLockPanel.vue'
  import NpDevRateDistPanel from '../wiki-panels/NpDevRateDistPanel.vue'
  import NpMonthlyDevPanel from '../wiki-panels/NpMonthlyDevPanel.vue'
  import { rowsForNpModuleExport } from './np-module-export'

  defineOptions({ name: 'SalesDataCenterNpModuleDetail' })

  const route = useRoute()
  const router = useRouter()
  const drillRef = ref<InstanceType<typeof NpDrillLayer> | null>(null)
  const wiki = ref<NpWikiModulesData | null>(null)

  const moduleKey = computed(() => {
    const k = route.query.key
    if (typeof k !== 'string') return null
    return k in NP_WIKI_MODULE_TITLES ? (k as NpWikiModuleKey) : null
  })

  const pageTitle = computed(() =>
    moduleKey.value ? NP_WIKI_MODULE_TITLES[moduleKey.value] : '模块'
  )

  function goBack() {
    router.push({ name: 'SalesDataCenterNewPurchaseDashboard' })
  }

  function onExport() {
    if (!wiki.value || !moduleKey.value) return
    const rows = rowsForNpModuleExport(moduleKey.value, wiki.value)
    if (!rows.length) {
      ElMessage.warning('暂无数据可导出')
      return
    }
    exportSheet(`新购看板-${pageTitle.value}.xlsx`, rows)
    ElMessage.success('已导出 Excel')
  }

  const appliedFilter = ref({}) as Ref<PageStatFilter>
  const salesDimension = ref<SalesDimension>('dept')
  const scopeEcho = ref('明细页 · 全量')

  provide(NP_DASHBOARD_CTX, {
    appliedFilter,
    salesDimension,
    scopeEcho,
    openPeakMinute: (row) => drillRef.value?.openPeak(row),
    openConvertDrill: (p) => drillRef.value?.openConvert(p.segment, p.stepLabel),
    openCoreLockDetail: (date) => drillRef.value?.openCoreLock(date),
    exportLiveComments: () => ElMessage.info('请在看板主页面导出直播评论'),
    openBehaviorStar: () => {},
    openRankDaily: (staff, label) => drillRef.value?.openRankDaily(staff, label)
  })

  onMounted(() => {
    if (!moduleKey.value) {
      wiki.value = null
      return
    }
    wiki.value = getNpWikiModulesMock()
  })
</script>

<style scoped lang="scss">
  .np-module-detail {
    height: 100%;
  }

  .breadcrumb-card {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;
    margin-bottom: 16px;

    :deep(.el-card__body) {
      padding: 0 20px;
      min-height: 60px;
      display: flex;
      align-items: center;
    }
  }

  .breadcrumb-content {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    min-height: 60px;
  }

  .divider {
    color: var(--el-border-color);
  }

  .page-info {
    font-size: 14px;
    font-weight: 600;
  }

  .spacer {
    flex: 1;
  }

  .detail-card {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;
  }
</style>