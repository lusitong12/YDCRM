<template>
  <!-- 新工作台 · SOP标准化：策略、手动圈选、发送报表 -->
  <div class="sop-shell">
    <ElTabs v-model="activeTab" class="sop-tabs" @tab-change="onTabChange">
      <ElTabPane label="策略配置" name="strategy" lazy>
        <StrategyPane v-if="activeTab === 'strategy'" />
      </ElTabPane>
      <ElTabPane label="手动圈选发送" name="manual" lazy>
        <ManualPane v-if="activeTab === 'manual'" />
      </ElTabPane>
      <ElTabPane label="业务场景确认" name="scene" lazy>
        <SceneConfirmPane v-if="activeTab === 'scene'" />
      </ElTabPane>
      <ElTabPane label="业务提醒" name="reminder" lazy>
        <ReminderPane v-if="activeTab === 'reminder'" />
      </ElTabPane>
      <ElTabPane label="朋友圈任务" name="moments" lazy>
        <MomentsPane v-if="activeTab === 'moments'" />
      </ElTabPane>
      <ElTabPane label="发送报表" name="report" lazy>
        <ReportPane v-if="activeTab === 'report'" />
      </ElTabPane>
    </ElTabs>
  </div>
</template>

<script setup lang="ts">
  import { onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import StrategyPane from './StrategyPane.vue'
  import ManualPane from './ManualPane.vue'
  import MomentsPane from './MomentsPane.vue'
  import SceneConfirmPane from './SceneConfirmPane.vue'
  import ReminderPane from './ReminderPane.vue'
  import ReportPane from './ReportPane.vue'

  defineOptions({ name: 'NewWorkbenchSopStandard' })

  type TabName = 'strategy' | 'manual' | 'scene' | 'reminder' | 'moments' | 'report'
  const TAB_SET = new Set<TabName>(['strategy', 'manual', 'scene', 'reminder', 'moments', 'report'])
  const route = useRoute()
  const router = useRouter()
  const activeTab = ref<TabName>('strategy')

  function syncFromQuery() {
    const tab = String(route.query.tab || '') as TabName
    activeTab.value = TAB_SET.has(tab) ? tab : 'strategy'
  }

  function onTabChange(name: string | number) {
    router.replace({ path: '/intelligent-sop/execution', query: { tab: String(name) } })
  }

  watch(() => route.query.tab, syncFromQuery)
  onMounted(syncFromQuery)
</script>

<style lang="scss" scoped>
  .sop-shell {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
  }

  .sop-tabs {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-height: 0;

    :deep(.el-tabs__header) {
      flex-shrink: 0;
      margin: 0 0 12px;
    }

    :deep(.el-tabs__content) {
      flex: 1;
      min-height: 0;
      overflow: hidden;
    }

    :deep(.el-tab-pane) {
      height: 100%;
    }

    :deep(.crm-list-page) {
      height: 100%;
    }
  }
</style>
