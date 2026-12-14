<template>
  <!-- 新工作台 · 销售工作台（Tab：客户池/待办/期次/开户池） -->
  <div class="sales-shell">
    <ElTabs v-model="activeTab" class="sales-tabs" @tab-change="onTabChange">
      <ElTabPane label="我的客户池" name="customer-pool" lazy>
        <CustomerPoolPage v-if="activeTab === 'customer-pool'" />
      </ElTabPane>
      <ElTabPane label="我的企微好友" name="my-wecom-friends" lazy>
        <WecomFriendsPoolPage v-if="activeTab === 'my-wecom-friends'" />
      </ElTabPane>
      <ElTabPane label="待办任务" name="todo-tasks" lazy>
        <TodoTasksPage v-if="activeTab === 'todo-tasks'" />
      </ElTabPane>
      <ElTabPane label="我的期次" name="my-class" lazy>
        <MyClassPage v-if="activeTab === 'my-class'" :key="myClassMountKey" />
      </ElTabPane>
      <ElTabPane label="我的开户池" name="account-open-pool" lazy>
        <AccountOpenPoolPage v-if="activeTab === 'account-open-pool'" />
      </ElTabPane>
    </ElTabs>
  </div>
</template>

<script setup lang="ts">
  import { onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import AccountOpenPoolPage from '@/views/sales-workbench/account-open-pool/index.vue'
  import CustomerPoolPage from '@/views/sales-workbench/customer-pool/index.vue'
  import TodoTasksPage from '@/views/sales-workbench/todo-tasks/index.vue'
  import MyClassPage from '@/views/new-workbench/my-class/index.vue'
  import WecomFriendsPoolPage from '@/views/sales-workbench/wecom-friends-pool/index.vue'

  defineOptions({ name: 'NewWorkbenchSales' })

  type TabName =
    | 'customer-pool'
    | 'my-wecom-friends'
    | 'todo-tasks'
    | 'my-class'
    | 'account-open-pool'

  const route = useRoute()
  const router = useRouter()
  const activeTab = ref<TabName>('customer-pool')
  /** 强制挂载最新「我的期次」页面，避免 Tab/KeepAlive 残留旧版新购指标 UI */
  const myClassMountKey = ref(`my-class-classic-${Date.now()}`)

  const TAB_SET = new Set<TabName>([
    'customer-pool',
    'my-wecom-friends',
    'todo-tasks',
    'my-class',
    'account-open-pool'
  ])

  function syncFromQuery() {
    const t = String(route.query.tab || '') as TabName
    activeTab.value = TAB_SET.has(t) ? t : 'customer-pool'
    if (activeTab.value === 'my-class') {
      myClassMountKey.value = `my-class-classic-${Date.now()}`
    }
  }

  function onTabChange(name: string | number) {
    const tab = String(name) as TabName
    if (tab === 'my-class') {
      myClassMountKey.value = `my-class-classic-${Date.now()}`
    }
    router.replace({ path: '/new-workbench/sales', query: { ...route.query, tab } })
  }

  watch(() => route.query.tab, syncFromQuery)
  onMounted(syncFromQuery)
</script>

<style lang="scss" scoped>
  .sales-shell {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
  }

  .sales-tabs {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-height: 0;

    :deep(.el-tabs__header) {
      flex-shrink: 0;
      margin: 0 0 12px;
      padding: 0 4px;
      background: transparent;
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
