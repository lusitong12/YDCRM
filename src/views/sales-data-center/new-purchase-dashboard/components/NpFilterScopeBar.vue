<template>
  <div v-if="scopeText" class="scope-bar">
    <ElIcon><InfoFilled /></ElIcon>
    <span>下钻模块已继承顶部筛选：</span>
    <span class="scope-text">{{ scopeText }}</span>
    <ElTag size="small" type="info">Mock · 查询时刷新</ElTag>
  </div>
</template>

<script setup lang="ts">
  import { InfoFilled } from '@element-plus/icons-vue'
  import { computed, inject } from 'vue'
  import { NP_DASHBOARD_CTX } from '../composables/np-dashboard-context'

  const ctx = inject(NP_DASHBOARD_CTX)
  const scopeText = computed(() => ctx?.scopeEcho.value ?? '')
</script>

<style scoped lang="scss">
  .scope-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-bottom: 12px;
    padding: 8px 12px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
    background: var(--el-fill-color-light);
    border-radius: 8px;
  }

  .scope-text {
    color: var(--el-text-color-primary);
    font-weight: 500;
  }
</style>