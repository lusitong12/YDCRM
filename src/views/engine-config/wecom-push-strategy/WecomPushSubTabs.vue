<template>
  <!-- 企微加微相关配置：推码策略 / 推码统计 -->
  <ElTabs :model-value="active" class="wecom-push-sub-tabs" @tab-change="onChange">
    <ElTabPane label="推企微码策略" name="strategy" />
    <ElTabPane label="推码统计" name="stats" />
  </ElTabs>
</template>

<script setup lang="ts">
  import { useRouter } from 'vue-router'

  defineProps<{ active: 'strategy' | 'stats' }>()

  const router = useRouter()

  function onChange(name: string | number) {
    if (name === 'stats') {
      router.push('/engine-config/wecom-push-stats')
      return
    }
    router.push('/engine-config/wecom-push-strategy')
  }
</script>

<style lang="scss" scoped>
  .wecom-push-sub-tabs {
    margin-bottom: 4px;

    :deep(.el-tabs__header) {
      margin-bottom: 12px;
    }
  }
</style>
