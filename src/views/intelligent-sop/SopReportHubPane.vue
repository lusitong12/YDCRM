<template>
  <div class="crm-list-page report-hub">
    <div class="report-hub-shell">
      <ElTabs v-model="activeTab" class="report-tabs" @tab-change="onTabChange">
        <!-- 执行总览：指标卡 + 表现趋势 + 团队任务情况对比 -->
        <ElTabPane label="执行总览" name="overview" lazy>
          <SopExecOverviewPane v-if="activeTab === 'overview'" />
        </ElTabPane>
        <!-- 期次维度：一个 tab，两个区域（在期 SOP / 库存 SOP），口径互斥 -->
        <ElTabPane label="期次维度" name="terms" lazy>
          <div v-if="activeTab === 'terms'" class="term-tab">
            <ElTabs v-model="activeRegion" class="region-tabs" @tab-change="onRegionChange">
              <ElTabPane name="in_progress">
                <template #label>
                  <span class="region-tab-label">
                    在期 SOP
                    <ElTag size="small" type="warning" effect="plain">{{ regionCounts.in_progress }}</ElTag>
                  </span>
                </template>
                <div v-if="activeRegion === 'in_progress'" class="region-pane">
                  <SopPlanListPane
                    :manage-enabled="false"
                    region="in_progress"
                    show-region-header
                    @loaded="onRegionLoaded"
                  />
                </div>
              </ElTabPane>
              <ElTabPane name="stock">
                <template #label>
                  <span class="region-tab-label">
                    库存 SOP
                    <ElTag size="small" type="info" effect="plain">{{ regionCounts.stock }}</ElTag>
                  </span>
                </template>
                <div v-if="activeRegion === 'stock'" class="region-pane">
                  <SopPlanListPane
                    :manage-enabled="false"
                    region="stock"
                    show-region-header
                    @loaded="onRegionLoaded"
                  />
                </div>
              </ElTabPane>
            </ElTabs>
          </div>
        </ElTabPane>
        <ElTabPane label="任务明细" name="tasks" lazy>
          <SopTaskReportPane v-if="activeTab === 'tasks'" />
        </ElTabPane>
      </ElTabs>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { onMounted, reactive, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import type { IntelliSopPlanInstance, SopReportRegion } from '@/types/intelligent-sop'
  import { derivePlanReportRegion } from '@/utils/intelligent-sop-report-region'
  import SopPlanListPane from './SopPlanListPane.vue'
  import SopTaskReportPane from './SopTaskReportPane.vue'
  import SopExecOverviewPane from './SopExecOverviewPane.vue'

  defineOptions({ name: 'IntelligentSopReportHub' })

  type TabName = 'overview' | 'terms' | 'tasks'
  const TAB_SET = new Set<TabName>(['overview', 'terms', 'tasks'])

  const route = useRoute()
  const router = useRouter()
  const activeTab = ref<TabName>('terms')
  const activeRegion = ref<SopReportRegion>('in_progress')
  const regionCounts = reactive<Record<SopReportRegion, number>>({ in_progress: 0, stock: 0 })

  /** 从 query 读字符串（路由 query 无类型，做一次宽松读取） */
  function queryText(key: string) {
    const q = route.query as Record<string, unknown>
    return String(q[key] ?? '').trim()
  }

  function syncFromQuery() {
    const raw = queryText('tab')
    // 别名：instances / terms / time → 期次维度；delivery / tasks → 任务明细
    if (!raw) {
      activeTab.value = 'overview'
    } else if (raw === 'instances' || raw === 'terms' || raw === 'time') {
      activeTab.value = 'terms'
    } else if (raw === 'delivery' || raw === 'tasks') {
      activeTab.value = 'tasks'
    } else {
      activeTab.value = TAB_SET.has(raw as TabName) ? (raw as TabName) : 'overview'
    }
    const region = queryText('region')
    activeRegion.value = region === 'stock' ? 'stock' : 'in_progress'
  }

  function pushQuery() {
    const query: Record<string, string> = { tab: activeTab.value }
    if (activeTab.value === 'terms') query.region = activeRegion.value
    // 保留报表跳转带进来的筛选参数，避免切 tab 丢失
    for (const key of ['termName', 'templateName', 'dept']) {
      const v = queryText(key)
      if (v) query[key] = v
    }
    router.replace({ path: '/intelligent-sop/report', query })
  }

  function onTabChange(name: string | number) {
    activeTab.value = String(name) as TabName
    pushQuery()
  }

  function onRegionChange(name: string | number) {
    activeRegion.value = String(name) === 'stock' ? 'stock' : 'in_progress'
    pushQuery()
  }

  function onRegionLoaded(rows: IntelliSopPlanInstance[]) {
    regionCounts.in_progress = rows.filter((r) => derivePlanReportRegion(r) === 'in_progress').length
    regionCounts.stock = rows.filter((r) => derivePlanReportRegion(r) === 'stock').length
  }

  watch(() => route.query.tab, syncFromQuery)
  onMounted(syncFromQuery)
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .report-hub {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
  }

  .report-hub-shell {
    flex: 1;
    min-height: 0;
    overflow: auto;
  }

  .term-tab,
  .region-pane {
    height: 100%;
    min-height: 480px;
  }

  .region-tab-label {
    display: inline-flex;
    gap: 6px;
    align-items: center;
  }

  .report-tabs {
    :deep(.el-tabs__content) {
      padding-top: 8px;
    }

    :deep(.el-tab-pane) {
      height: 100%;
    }

    :deep(.crm-list-page) {
      height: 100%;
    }
  }

  .region-tabs {
    :deep(.el-tabs__header) {
      margin-bottom: 8px;
    }
  }
</style>
