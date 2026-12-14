<template>
  <div class="crm-list-page report-hub">
    <div class="report-hub-shell">
      <ElTabs v-model="activeTab" class="report-tabs" @tab-change="onTabChange">
        <ElTabPane label="执行总览" name="overview" lazy>
          <SopExecOverviewPane v-if="activeTab === 'overview'" />
        </ElTabPane>
        <ElTabPane label="期次维度" name="terms" lazy>
          <div v-if="activeTab === 'terms'" class="term-tab">
            <SopPlanListPane :manage-enabled="false" />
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
  import { onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import SopExecOverviewPane from './SopExecOverviewPane.vue'
  import SopPlanListPane from './SopPlanListPane.vue'
  import SopTaskReportPane from './SopTaskReportPane.vue'

  defineOptions({ name: 'IntelligentSopReportHub' })

  type TabName = 'overview' | 'terms' | 'tasks'
  const TAB_SET = new Set<TabName>(['overview', 'terms', 'tasks'])

  const route = useRoute()
  const router = useRouter()
  const activeTab = ref<TabName>('overview')

  function syncFromQuery() {
    const raw = String(route.query.tab || 'overview')
    if (raw === 'instances' || raw === 'terms') {
      activeTab.value = 'terms'
      return
    }
    if (raw === 'time' || raw === 'overview') {
      activeTab.value = 'overview'
      return
    }
    if (raw === 'delivery' || raw === 'tasks') {
      activeTab.value = 'tasks'
      return
    }
    activeTab.value = TAB_SET.has(raw as TabName) ? (raw as TabName) : 'overview'
  }

  function onTabChange(name: string | number) {
    router.replace({ path: '/intelligent-sop/report', query: { tab: String(name) } })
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

  .term-tab {
    height: 100%;
    min-height: 480px;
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
</style>
