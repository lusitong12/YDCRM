<template>
  <ElCard shadow="never" class="section-card">
    <div class="section-title">看课 → 成交 → 开户</div>
    <div class="guidance">
      <span class="label">工作指导</span>
      {{ guidance }}
    </div>
    <div class="funnel">
      <button
        v-for="(step, index) in steps"
        :key="step.key"
        type="button"
        class="funnel-step"
        :style="{ width: `${stepWidth(index)}%`, ...stepTone(index) }"
        @click="emit('step-click', step)"
      >
        <span class="step-label">{{ step.label }}</span>
        <span class="step-value">{{ step.value }}</span>
        <span class="step-rate">{{ step.rate }}</span>
      </button>
    </div>
    <div class="hint">点击漏斗段查看对应客户明细（原型示意）</div>
  </ElCard>
</template>

<script setup lang="ts">
  import type { FunnelStep } from '@/types/sales-dashboard'

  const TONES = [
    { from: '#3d7aef', to: '#5b93f5' },
    { from: '#2f9d8a', to: '#4db6a6' },
    { from: '#d48a1a', to: '#e4a63a' },
    { from: '#d45c3a', to: '#e57a55' },
    { from: '#b54d7a', to: '#d06b96' }
  ]

  const props = defineProps<{
    steps: FunnelStep[]
    guidance: string
  }>()

  const emit = defineEmits<{
    'step-click': [step: FunnelStep]
  }>()

  defineOptions({ name: 'PersonalConvertFunnel' })

  function stepWidth(index: number) {
    const max = props.steps[0]?.value || 1
    const val = props.steps[index]?.value || 0
    return Math.min(100, Math.max(28, Math.round((val / max) * 100)))
  }

  function stepTone(index: number): Record<string, string> {
    const tone = TONES[index] || TONES[TONES.length - 1]
    return { '--step-from': tone.from, '--step-to': tone.to }
  }
</script>

<style scoped lang="scss">
  .section-card {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;
    height: 100%;

    :deep(.el-card__body) {
      height: 100%;
      box-sizing: border-box;
      padding: 16px 20px;
      display: flex;
      flex-direction: column;
    }
  }

  .section-title {
    flex-shrink: 0;
    margin-bottom: 10px;
    font-size: 15px;
    font-weight: 600;
  }

  .guidance {
    flex-shrink: 0;
    margin-bottom: 12px;
    padding: 8px 10px;
    border-radius: 8px;
    background: var(--el-fill-color-light);
    color: var(--el-text-color-regular);
    font-size: 12px;
    line-height: 1.5;

    .label {
      display: inline-block;
      margin-right: 8px;
      padding: 0 6px;
      border-radius: 4px;
      background: var(--el-color-primary);
      color: #fff;
      font-size: 11px;
      font-weight: 600;
    }
  }

  .funnel {
    display: flex;
    flex: 1;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    width: 100%;
    min-height: 0;
  }

  .funnel-step {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    min-height: 34px;
    border: none;
    padding: 4px 16px 6px;
    clip-path: polygon(6% 0, 94% 0, 100% 100%, 0 100%);
    background: linear-gradient(90deg, var(--step-from), var(--step-to));
    color: #fff;
    cursor: pointer;
    text-align: center;
    font: inherit;
    transition: filter 0.15s;

    &:hover {
      filter: brightness(1.06);
    }
  }

  .step-label {
    font-size: 12px;
    opacity: 0.92;
  }

  .step-value {
    font-size: 16px;
    font-weight: 700;
    line-height: 1;
  }

  .step-rate {
    font-size: 11px;
    opacity: 0.88;
  }

  .hint {
    flex-shrink: 0;
    margin-top: 8px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
    text-align: center;
  }
</style>
