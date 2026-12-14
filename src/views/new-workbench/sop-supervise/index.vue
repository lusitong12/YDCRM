<template>
  <!-- 新工作台 · 待办任务监管（Tab：团队/员工/任务） -->
  <div class="sop-shell">
    <ElTabs v-model="activeTab" class="sop-tabs" @tab-change="onTabChange">
      <ElTabPane label="团队" name="team" lazy>
        <TeamPage v-if="activeTab === 'team'" />
      </ElTabPane>
      <ElTabPane label="员工" name="staff" lazy>
        <StaffPage v-if="activeTab === 'staff'" />
      </ElTabPane>
      <ElTabPane label="任务" name="task" lazy>
        <TaskPage v-if="activeTab === 'task'" />
      </ElTabPane>
    </ElTabs>
  </div>
</template>

<script setup lang="ts">
  import { onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import TeamPage from '@/views/sop-task-supervise/team/index.vue'
  import StaffPage from '@/views/sop-task-supervise/staff/index.vue'
  import TaskPage from '@/views/sop-task-supervise/task/index.vue'

  defineOptions({ name: 'NewWorkbenchSopSupervise' })

  type TabName = 'team' | 'staff' | 'task'

  const route = useRoute()
  const router = useRouter()
  const activeTab = ref<TabName>('team')
  const TAB_SET = new Set<TabName>(['team', 'staff', 'task'])

  function syncFromQuery() {
    const t = String(route.query.tab || '') as TabName
    activeTab.value = TAB_SET.has(t) ? t : 'team'
  }

  function onTabChange(name: string | number) {
    const tab = String(name)
    const nextQuery: Record<string, string> = { tab }
    // 仅员工 Tab 保留深链筛选，避免切到团队/任务后残留 salesId
    if (tab === 'staff') {
      for (const key of ['salesId', 'salesName', 'poolTab'] as const) {
        const v = route.query[key]
        if (typeof v === 'string' && v) nextQuery[key] = v
      }
    }
    router.replace({ path: '/new-workbench/sop-supervise', query: nextQuery })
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
