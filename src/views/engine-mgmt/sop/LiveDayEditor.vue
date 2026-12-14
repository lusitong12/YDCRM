<template>
  <div class="live-day-editor">
    <ElSelect :model-value="modelValue.liveDay" style="width: 130px" @update:model-value="patch('liveDay', $event)">
      <ElOption v-for="d in days" :key="d" :label="`直播第${d}天`" :value="d" />
    </ElSelect>
    <ElSelect :model-value="modelValue.mode" style="width: 100px" @update:model-value="patch('mode', $event)">
      <ElOption label="当天" value="same" />
      <ElOption label="前" value="before" />
      <ElOption label="后" value="after" />
    </ElSelect>
    <template v-if="modelValue.mode !== 'same'">
      <ElInputNumber
        :model-value="modelValue.offsetDays"
        :min="0"
        :max="30"
        :controls="false"
        style="width: 80px"
        @update:model-value="patch('offsetDays', $event ?? 0)"
      />
      <span>天</span>
    </template>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import type { SopFlowTimeRange } from '@/types/sop-flow'

  const props = withDefaults(
    defineProps<{
      modelValue: SopFlowTimeRange
      maxDay?: number
    }>(),
    { maxDay: 7 }
  )

  const emit = defineEmits<{ 'update:modelValue': [value: SopFlowTimeRange] }>()

  const days = computed(() => Array.from({ length: props.maxDay }, (_, i) => i + 1))

  function patch(key: keyof SopFlowTimeRange, value: unknown) {
    emit('update:modelValue', { ...props.modelValue, [key]: value })
  }
</script>

<style lang="scss" scoped>
  .live-day-editor {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }
</style>
