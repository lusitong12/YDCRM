<template>
  <div class="crm-list-page report-hub">
    <div class="report-hub-shell">
      <ElTabs v-model="activeTab" class="report-tabs" @tab-change="onTabChange">
        <!-- 执行总览：指标卡 + 表现趋势 + 团队任务情况对比 -->
        <ElTabPane label="执行总览" name="overview" lazy>
          <SopExecOverviewPane v-if="activeTab === 'overview'" />
        </ElTabPane>
        <ElTabPane name="in_progress">
          <template #label>
            <span class="region-tab-label">
              在期 SOP
              <ElTooltip :content="SOP_REPORT_REGION_HINT.in_progress" placement="top" :show-after="200">
                <ElIcon class="region-tab-help" @click.stop><QuestionFilled /></ElIcon>
              </ElTooltip>
            </span>
          </template>
          <div class="region-pane">
            <SopPlanListPane :manage-enabled="false" region="in_progress" />
          </div>
        </ElTabPane>
        <ElTabPane name="stock">
          <template #label>
            <span class="region-tab-label">
              库存 SOP
              <ElTooltip :content="SOP_REPORT_REGION_HINT.stock" placement="top" :show-after="200">
                <ElIcon class="region-tab-help" @click.stop><QuestionFilled /></ElIcon>
              </ElTooltip>
            </span>
          </template>
          <div class="region-pane">
            <SopPlanListPane :manage-enabled="false" region="stock" />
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
  import { QuestionFilled } from '@element-plus/icons-vue'
  import { SOP_REPORT_REGION_HINT } from '@/types/intelligent-sop'
  import SopPlanListPane from './SopPlanListPane.vue'
  import SopTaskReportPane from './SopTaskReportPane.vue'
  import SopExecOverviewPane from './SopExecOverviewPane.vue'

  defineOptions({ name: 'IntelligentSopReportHub' })

  type TabName = 'overview' | 'in_progress' | 'stock' | 'tasks'
  const TAB_SET = new Set<TabName>(['overview', 'in_progress', 'stock', 'tasks'])

  const route = useRoute()
  const router = useRouter()
  const activeTab = ref<TabName>('overview')

  /** 从 query 读字符串（路由 query 无类型，做一次宽松读取） */
  function queryText(key: string) {
    const q = route.query as Record<string, unknown>
    return String(q[key] ?? '').trim()
  }

  function syncFromQuery() {
    const raw = queryText('tab')
    // 旧别名：instances / terms / time → 在期 SOP；delivery / tasks → 任务明细
    if (!raw) {
      activeTab.value = 'overview'
    } else if (raw === 'instances' || raw === 'terms' || raw === 'time') {
      activeTab.value = 'in_progress'
    } else if (raw === 'delivery' || raw === 'tasks') {
      activeTab.value = 'tasks'
    } else {
      activeTab.value = TAB_SET.has(raw as TabName) ? (raw as TabName) : 'overview'
    }
  }

  function pushQuery() {
    const query: Record<string, string> = { tab: activeTab.value }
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

  .region-pane {
    height: 100%;
    min-height: 480px;
  }

  .region-tab-label {
    display: inline-flex;
    gap: 4px;
    align-items: center;
  }

  .region-tab-help {
    font-size: 14px;
    color: var(--el-text-color-secondary);
    cursor: help;

    &:hover {
      color: var(--el-color-primary);
    }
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
