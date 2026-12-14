<template>
  <ElRadioGroup :model-value="modelValue" size="small" @update:model-value="onChange">
    <ElRadioButton v-for="opt in NP_QUICK_TIME_OPTIONS" :key="opt.value || 'all'" :value="opt.value">
      {{ opt.label }}
    </ElRadioButton>
  </ElRadioGroup>
</template>

<script setup lang="ts">
  import type { NpQuickTimePreset } from '../wiki-panels/np-time-quick'
  import { NP_QUICK_TIME_OPTIONS } from '../wiki-panels/np-time-quick'

  defineProps<{ modelValue: NpQuickTimePreset }>()
  const emit = defineEmits<{ 'update:modelValue': [value: NpQuickTimePreset] }>()

  function onChange(value: string | number | boolean | undefined) {
    emit('update:modelValue', (value ?? '') as NpQuickTimePreset)
  }
</script>