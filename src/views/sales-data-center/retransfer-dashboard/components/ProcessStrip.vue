<template>
  <ElCard shadow="never" class="process-card">
    <div class="process-head">
      <span class="title">再转怎么往下做</span>
      <span class="advice">{{ advice }}</span>
      <ElButton link type="primary" @click="emit('select', 'customer', 'customer')"
        >看客户</ElButton
      >
    </div>
    <div class="steps">
      <button
        v-for="(step, index) in steps"
        :key="step.key"
        type="button"
        class="step"
        :class="{ 'is-active': activeKey === step.key, 'is-weak': step.weak }"
        @click="emit('select', step.stage, step.key)"
      >
        <span class="index">{{ index + 1 }}</span>
        <span class="name">{{ step.title }}</span>
        <span class="value">{{ step.value }}</span>
        <span class="rate">{{ step.rate }}</span>
      </button>
    </div>
    <p class="caliber">
      后面的到课、冒泡、下单、支付、开通，分母都是继承 7
      日内加微量。直播完播率的分母是这一节直播到课人数。课上转化按 11 月 2 日调回后的口径。
    </p>
  </ElCard>
</template>

<script setup lang="ts">
  import type { BoardStage } from '@/types/retransfer-dashboard'

  defineProps<{
    activeKey: string
    advice: string
    steps: {
      key: string
      stage: BoardStage
      title: string
      value: string
      rate: string
      weak: boolean
    }[]
  }>()

  const emit = defineEmits<{ select: [stage: BoardStage, key: string] }>()
</script>

<style scoped lang="scss">
  .process-card {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;

    :deep(.el-card__body) {
      padding: 12px 20px 14px;
    }
  }

  .process-head {
    display: flex;
    gap: 12px;
    align-items: center;
    margin-bottom: 12px;
  }

  .title {
    flex: none;
    font-size: 14px;
    font-weight: 600;
  }

  .advice {
    flex: 1;
    font-size: 13px;
    line-height: 20px;
    color: var(--el-color-warning);
  }

  .steps {
    display: flex;
    gap: 8px;
    overflow-x: auto;
  }

  .step {
    display: flex;
    flex: 1 0 128px;
    flex-direction: column;
    gap: 2px;
    align-items: flex-start;
    padding: 8px 10px;
    text-align: left;
    cursor: pointer;
    background: var(--el-fill-color-light);
    border: 1px solid transparent;
    border-radius: 8px;
  }

  .step.is-active {
    background: var(--el-color-primary-light-9);
    border-color: var(--el-color-primary);
  }

  .step.is-weak .value {
    color: var(--el-color-danger);
  }

  .index {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .name,
  .value,
  .rate {
    font-size: 13px;
    font-weight: 600;
    white-space: nowrap;
  }

  .rate {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .caliber {
    margin: 10px 0 0;
    font-size: 12px;
    line-height: 18px;
    color: var(--el-text-color-secondary);
  }
</style>
