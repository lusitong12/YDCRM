<template>
  <div class="reach-shell">
    <ElTabs v-model="activeTab" class="reach-tabs" @tab-change="onTabChange">
      <ElTabPane label="私聊SOP模板" name="templates" lazy>
        <SopDefinitionPane v-if="activeTab === 'templates'" />
      </ElTabPane>
      <ElTabPane label="发送设置" name="send-settings" lazy>
        <SendSettingsPane v-if="activeTab === 'send-settings'" />
      </ElTabPane>
    </ElTabs>
  </div>
</template>

<script setup lang="ts">
  import { onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import SendSettingsPane from './SendSettingsPane.vue'
  import SopDefinitionPane from './SopDefinitionPane.vue'

  defineOptions({ name: 'IntelligentSopReachContentConfigPane' })

  type TabName = 'templates' | 'send-settings'
  const TAB_SET = new Set<TabName>(['templates', 'send-settings'])

  const route = useRoute()
  const router = useRouter()
  const activeTab = ref<TabName>('templates')

  function syncFromQuery() {
    const raw = String(route.query.tab || 'templates')
    // 兼容旧链接：发送任务已拆到「待审核发送」独立页
    if (raw === 'send' || raw === 'instances' || raw === 'execution') {
      router.replace({ path: '/intelligent-sop/review-send' })
      return
    }
    // 标签 SOP 已并入私聊 SOP「标签触发」
    if (raw === 'tag') {
      activeTab.value = 'templates'
      router.replace({ path: '/intelligent-sop/sop' })
      return
    }
    activeTab.value = TAB_SET.has(raw as TabName) ? (raw as TabName) : 'templates'
  }

  function onTabChange(name: string | number) {
    const tab = String(name) as TabName
    router.replace({
      path: '/intelligent-sop/sop',
      query: tab === 'templates' ? {} : { tab }
    })
  }

  watch(() => route.query.tab, syncFromQuery)
  onMounted(syncFromQuery)
</script>

<style lang="scss" scoped>
  .reach-shell {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
  }

  .reach-tabs {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;

    :deep(.el-tabs__header) {
      flex-shrink: 0;
      margin-bottom: 8px;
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
