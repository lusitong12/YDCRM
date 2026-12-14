<template>
  <span class="stat-column-header">
    <span>{{ label }}</span>
    <ElTooltip v-if="tip" placement="top" :show-after="200">
      <template #content>
        <div class="tip-content">{{ tip }}</div>
      </template>
      <ElIcon class="tip-icon"><QuestionFilled /></ElIcon>
    </ElTooltip>
  </span>
</template>

<script setup lang="ts">
  import { QuestionFilled } from '@element-plus/icons-vue'

  defineProps<{
    label: string
    tip?: string
  }>()
</script>

<style scoped lang="scss">
  .stat-column-header {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 2px;
    line-height: 14px;
    vertical-align: middle;
  }

  .tip-content {
    max-width: 360px;
    line-height: 1.55;
    white-space: pre-wrap;
  }

  .tip-icon {
    font-size: 12px;
    color: var(--el-text-color-secondary);
    cursor: help;

    &:hover {
      color: var(--el-color-primary);
    }
  }
</style>
