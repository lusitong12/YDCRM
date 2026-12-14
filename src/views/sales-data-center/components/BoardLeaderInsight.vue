<template>
  <ElCard shadow="never" class="insight-card">
    <div class="head">
      <span class="label">一眼决策</span>
      <span v-if="weakHint" class="weak">{{ weakHint }}</span>
    </div>
    <div class="kpis">
      <div v-for="item in items" :key="item.label" class="kpi">
        <span class="kpi-label">{{ item.label }}</span>
        <span class="kpi-value">{{ item.value }}</span>
        <span v-if="item.sub" class="kpi-sub" :class="{ danger: item.alert }">{{ item.sub }}</span>
      </div>
    </div>
  </ElCard>
</template>

<script setup lang="ts">
  defineProps<{
    items: { label: string; value: string; sub?: string; alert?: boolean }[]
    weakHint?: string
  }>()
</script>

<style scoped lang="scss">
  .insight-card {
    margin-bottom: 12px;
    border: none !important;
    border-radius: 12px;

    :deep(.el-card__body) {
      padding: 14px 18px;
    }
  }

  .head {
    display: flex;
    gap: 12px;
    align-items: center;
    margin-bottom: 12px;
  }

  .label {
    font-size: 13px;
    font-weight: 600;
  }

  .weak {
    flex: 1;
    font-size: 13px;
    color: var(--el-color-warning);
  }

  .kpis {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
    gap: 12px;
  }

  .kpi {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 8px 10px;
    background: var(--el-fill-color-lighter);
    border-radius: 8px;
  }

  .kpi-label {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .kpi-value {
    font-size: 20px;
    font-weight: 700;
    line-height: 1.2;
  }

  .kpi-sub {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .kpi-sub.danger {
    color: var(--el-color-danger);
  }
</style>