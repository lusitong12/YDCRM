<template>
  <div class="survey-link-card" :class="variant">
    <div class="survey-link-card__bar">
      <span class="survey-link-card__badge">{{ variant === 'pc' ? 'PC' : 'APP' }}</span>
      <span class="survey-link-card__title">{{ title || '问卷作答' }}</span>
    </div>
    <div class="survey-link-card__body">
      <p class="survey-link-card__url">{{ url || '—' }}</p>
      <ElButton size="small" type="primary" disabled>{{ variant === 'pc' ? '浏览器打开' : 'App 内打开' }}</ElButton>
    </div>
    <p class="survey-link-card__hint">学员端样式预览（Mock）</p>
  </div>
</template>

<script setup lang="ts">
  defineProps<{
    variant: 'pc' | 'app'
    title?: string
    url?: string
  }>()
</script>

<style scoped lang="scss">
  .survey-link-card {
    max-width: 360px;
    border: 1px solid var(--el-border-color);
    border-radius: 8px;
    overflow: hidden;
    background: var(--el-fill-color-blank);

    &.app {
      max-width: 280px;
      border-radius: 16px;
    }
  }

  .survey-link-card__bar {
    display: flex;
    gap: 8px;
    align-items: center;
    padding: 10px 12px;
    background: var(--el-color-primary-light-9);
  }

  .survey-link-card__badge {
    padding: 2px 6px;
    font-size: 11px;
    font-weight: 600;
    color: var(--el-color-primary);
    background: var(--el-color-primary-light-8);
    border-radius: 4px;
  }

  .survey-link-card__title {
    font-size: 14px;
    font-weight: 600;
  }

  .survey-link-card__body {
    padding: 12px;
  }

  .survey-link-card__url {
    margin: 0 0 10px;
    font-size: 12px;
    line-height: 1.5;
    color: var(--el-text-color-secondary);
    word-break: break-all;
  }

  .survey-link-card__hint {
    margin: 0;
    padding: 0 12px 10px;
    font-size: 11px;
    color: var(--el-text-color-placeholder);
  }
</style>
