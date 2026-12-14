<template>
  <!-- 字段引擎子模块切换：页面管理 | 母版页面 -->
  <ElTabs :model-value="active" class="field-engine-tabs" @tab-change="onChange">
    <ElTabPane label="页面管理" name="page" />
    <ElTabPane label="母版页面" name="master" />
  </ElTabs>
</template>

<script setup lang="ts">
  import { useRouter } from 'vue-router'

  defineProps<{ active: 'page' | 'master' }>()

  const router = useRouter()

  function onChange(name: string | number) {
    if (name === 'master') {
      router.push('/engine-mgmt/field-engine/master')
    } else {
      router.push('/engine-mgmt/field-engine')
    }
  }
</script>

<style lang="scss" scoped>
  .field-engine-tabs {
    margin-bottom: 4px;

    :deep(.el-tabs__header) {
      margin-bottom: 12px;
    }
  }
</style>
