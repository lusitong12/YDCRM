<template>
  <ElCard shadow="never" class="section-card">
    <div class="head">
      <div class="section-title">销售管道与预测</div>
      <div class="forecast">
        <span>管道总额 {{ forecast.pipelineAmount }}</span>
        <span>加权预测 {{ forecast.weightedForecast }}</span>
        <span>预测准确率 {{ forecast.accuracy }}</span>
      </div>
    </div>
    <div v-if="forecast.tip" class="tip">{{ forecast.tip }}</div>
    <div class="pipeline">
      <div v-for="stage in stages" :key="stage.key" class="stage">
        <div class="label">{{ stage.label }}</div>
        <div class="amount">¥{{ stage.amount.toLocaleString('zh-CN') }}</div>
        <div class="meta">{{ stage.count }} 人 · 赢率 {{ stage.weightRate }}</div>
      </div>
    </div>
  </ElCard>
</template>

<script setup lang="ts">
  import type { ForecastSummary, PipelineStage } from '@/types/sales-dashboard'

  defineProps<{ stages: PipelineStage[]; forecast: ForecastSummary }>()
  defineOptions({ name: 'LeaderPipelineBoard' })
</script>

<style scoped lang="scss">
  .section-card {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;

    :deep(.el-card__body) {
      padding: 16px 20px;
    }
  }

  .head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 8px;
  }

  .section-title {
    font-size: 15px;
    font-weight: 600;
  }

  .forecast {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .tip {
    margin-bottom: 12px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .pipeline {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 10px;
  }

  .stage {
    padding: 12px;
    border-radius: 10px;
    background: var(--el-fill-color-light);

    &:nth-child(1) {
      background: #edf3fb;
    }
    &:nth-child(2) {
      background: #eaf6fb;
    }
    &:nth-child(3) {
      background: #e8f6f4;
    }
    &:nth-child(4) {
      background: #eaf6ee;
    }
    &:nth-child(5) {
      background: #f4f7e8;
    }
    &:nth-child(6) {
      background: #fbf4e6;
    }
  }

  .label {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .amount {
    margin-top: 6px;
    font-size: 15px;
    font-weight: 600;
  }

  .meta {
    margin-top: 4px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  @media (max-width: 1200px) {
    .pipeline {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
</style>
