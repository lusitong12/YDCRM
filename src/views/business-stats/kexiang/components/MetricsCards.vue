<template>
  <ElCard shadow="never" class="metrics-card">
    <div
      class="metrics-grid"
      :style="{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }"
    >
      <div v-for="item in items" :key="item.label" class="metric-item">
        <div class="metric-label">{{ item.label }}</div>
        <div class="metric-value">
          {{ item.value }}
          <span v-if="item.sub" class="metric-sub">{{ item.sub }}</span>
        </div>
      </div>
    </div>
  </ElCard>
</template>

<script setup lang="ts">
  defineOptions({ name: 'KexiangMetricsCards' })

  withDefaults(
    defineProps<{
      items: Array<{ label: string; value: string | number; sub?: string }>
      columns?: number
    }>(),
    { columns: 6 }
  )
</script>

<style lang="scss" scoped>
  .metrics-card {
    flex-shrink: 0;
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;

    :deep(.el-card__body) {
      padding: 16px 20px;
    }
  }

  .metrics-grid {
    display: grid;
    gap: 12px;
  }

  .metric-item {
    padding: 8px 12px;
    background: var(--el-fill-color-light);
    border-radius: 8px;

    .metric-label {
      font-size: 13px;
      color: var(--el-text-color-secondary);
      margin-bottom: 6px;
    }

    .metric-value {
      font-size: 20px;
      font-weight: 600;
      line-height: 1.3;
    }

    .metric-sub {
      display: block;
      margin-top: 4px;
      font-size: 12px;
      font-weight: 400;
      color: var(--el-text-color-secondary);
    }
  }
</style>
