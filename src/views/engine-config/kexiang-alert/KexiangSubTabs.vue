<template>
  <!-- 客响预警配置子模块切换 -->
  <ElTabs :model-value="active" class="kexiang-sub-tabs" @tab-change="onChange">
    <ElTabPane label="预警规则" name="alert" />
    <ElTabPane label="关键词过滤" name="keyword" />
  </ElTabs>
</template>

<script setup lang="ts">
  import { useRouter } from 'vue-router'

  defineProps<{ active: 'alert' | 'keyword' }>()

  const router = useRouter()

  function onChange(name: string | number) {
    if (name === 'keyword') {
      router.push('/engine-config/kexiang-keyword')
    } else {
      router.push('/engine-config/kexiang-alert')
    }
  }
</script>

<style lang="scss" scoped>
  .kexiang-sub-tabs {
    margin-bottom: 4px;

    :deep(.el-tabs__header) {
      margin-bottom: 12px;
    }
  }
</style>
