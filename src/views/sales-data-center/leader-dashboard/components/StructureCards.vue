<template>
  <div class="struct-grid">
    <ElCard shadow="never" class="section-card">
      <div class="section-title">客户分层结构</div>
      <div class="chip-list">
        <div v-for="item in structure" :key="item.key" class="chip">
          <span class="label">{{ item.label }}</span>
          <span class="value">{{ item.value }}</span>
          <span class="percent">{{ item.percent }}</span>
        </div>
      </div>
    </ElCard>
    <ElCard shadow="never" class="section-card">
      <div class="section-title">客户池结构</div>
      <div class="chip-list">
        <div v-for="item in pool" :key="item.key" class="chip">
          <span class="label">{{ item.label }}</span>
          <span class="value">{{ item.value }}</span>
          <span class="percent">{{ item.percent }}</span>
        </div>
      </div>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import type { CustomerStructureItem } from '@/types/sales-dashboard'

  defineProps<{ structure: CustomerStructureItem[]; pool: CustomerStructureItem[] }>()
  defineOptions({ name: 'LeaderStructureCards' })
</script>

<style scoped lang="scss">
  .struct-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    height: 100%;
  }

  .section-card {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;
    height: 100%;
    min-height: 0;

    :deep(.el-card__body) {
      height: 100%;
      box-sizing: border-box;
      padding: 16px 20px;
      display: flex;
      flex-direction: column;
    }
  }

  .section-title {
    margin-bottom: 12px;
    font-size: 15px;
    font-weight: 600;
  }

  .chip-list {
    display: grid;
    flex: 1;
    grid-template-columns: repeat(auto-fit, minmax(88px, 1fr));
    gap: 10px;
    align-content: start;
  }

  .chip {
    display: flex;
    flex-direction: column;
    min-width: 72px;
    padding: 10px 12px;
    border-radius: 8px;
    background: var(--el-fill-color-light);

    &:nth-child(1) {
      background: #edf3fb;
    }
    &:nth-child(2) {
      background: #eaf6f4;
    }
    &:nth-child(3) {
      background: #f4f7e8;
    }
    &:nth-child(4) {
      background: #fbf4e6;
    }
    &:nth-child(5) {
      background: #f8eee9;
    }
  }

  .label {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .value {
    margin-top: 4px;
    font-size: 18px;
    font-weight: 600;
  }

  .percent {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  @media (max-width: 1200px) {
    .struct-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
