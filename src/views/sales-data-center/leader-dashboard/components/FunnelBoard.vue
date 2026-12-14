<template>
  <ElCard shadow="never" class="section-card">
    <div class="section-title">销售过程漏斗</div>
    <div class="funnel">
      <button
        v-for="(step, index) in steps"
        :key="step.key"
        type="button"
        class="funnel-step"
        :style="{ width: `${stepWidth(index)}%`, ...stepTone(index) }"
        @click="emit('drill', step)"
      >
        <span class="label">{{ step.label }}</span>
        <span class="value">{{ step.value }}</span>
        <span class="rate">{{ step.rate }}</span>
      </button>
    </div>
    <div class="hint">点击漏斗段可跳转对应明细页</div>
  </ElCard>
</template>

<script setup lang="ts">
  import type { FunnelStep } from '@/types/sales-dashboard'

  const TONES = [
    { from: '#4c6cb3', to: '#6a86c4' },
    { from: '#3d7fa8', to: '#5b99bb' },
    { from: '#2f8f8a', to: '#4aa8a3' },
    { from: '#3d9a6b', to: '#5bb184' },
    { from: '#7aa13d', to: '#96b85c' },
    { from: '#c48a2a', to: '#d4a24a' },
    { from: '#c45c3a', to: '#d47858' }
  ]

  const props = defineProps<{ steps: FunnelStep[] }>()
  const emit = defineEmits<{ drill: [step: FunnelStep] }>()
  defineOptions({ name: 'LeaderFunnelBoard' })

  function stepWidth(index: number) {
    const max = props.steps[0]?.value || 1
    const val = props.steps[index]?.value || 0
    return Math.min(100, Math.max(42, Math.round((val / max) * 100)))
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
    margin-bottom: 12px;
    font-size: 15px;
    font-weight: 600;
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
    justify-content: space-between;
    gap: 10px;
    min-width: 180px;
    min-height: 34px;
    padding: 5px 16px 6px;
    border: none;
    clip-path: polygon(4% 0, 96% 0, 100% 100%, 0 100%);
    background: linear-gradient(90deg, var(--step-from), var(--step-to));
    color: #fff;
    cursor: pointer;
    font: inherit;
    transition: filter 0.15s ease;

    &:hover {
      filter: brightness(1.07);
    }
  }

  .label {
    font-weight: 600;
    font-size: 13px;
  }

  .value {
    font-size: 15px;
    font-weight: 700;
  }

  .rate {
    font-size: 12px;
    opacity: 0.9;
  }

  .hint {
    flex-shrink: 0;
    margin-top: 10px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
    text-align: center;
  }
</style>
