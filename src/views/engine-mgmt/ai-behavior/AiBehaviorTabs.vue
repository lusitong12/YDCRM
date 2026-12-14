<template>
  <!-- AI行为捕捉子模块切换 -->
  <ElTabs :model-value="active" class="ai-behavior-tabs" @tab-change="onChange">
    <ElTabPane label="行为配置" name="config" />
    <ElTabPane label="行为日志" name="logs" />
  </ElTabs>
</template>

<script setup lang="ts">
  import { useRouter } from 'vue-router'

  defineProps<{ active: 'config' | 'logs' }>()

  const router = useRouter()

  function onChange(name: string | number) {
    if (name === 'logs') {
      router.push('/engine-mgmt/ai-behavior/logs')
    } else {
      router.push('/engine-mgmt/ai-behavior')
    }
  }
</script>

<style lang="scss" scoped>
  .ai-behavior-tabs {
    margin-bottom: 4px;

    :deep(.el-tabs__header) {
      margin-bottom: 12px;
    }
  }
</style>
