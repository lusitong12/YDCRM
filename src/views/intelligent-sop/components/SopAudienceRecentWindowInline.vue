<template>
  <div class="recent-window">
    <span class="label">最近</span>
    <ElInputNumber
      v-model="innerValue"
      :min="1"
      :max="9999"
      :step="1"
      size="small"
      controls-position="right"
      class="num"
      :disabled="disabled"
      @change="emitChange"
    />
    <ElSelect
      v-model="innerUnit"
      size="small"
      class="unit"
      :disabled="disabled"
      @change="emitChange"
    >
      <ElOption
        v-for="u in SOP_RECENT_WINDOW_UNITS"
        :key="u"
        :label="SOP_RECENT_WINDOW_UNIT_LABEL[u]"
        :value="u"
      />
    </ElSelect>
  </div>
</template>

<script setup lang="ts">
  import { ref, watch } from 'vue'
  import type { SopRecentWindow, SopRecentWindowUnit } from '@/types/intelligent-sop'
  import {
    SOP_RECENT_WINDOW_UNIT_LABEL,
    SOP_RECENT_WINDOW_UNITS,
    defaultRecentWindow
  } from '@/constants/sop-audience-window'

  defineOptions({ name: 'SopAudienceRecentWindowInline' })

  const props = defineProps<{
    modelValue?: SopRecentWindow | null
    disabled?: boolean
  }>()

  const emit = defineEmits<{
    'update:modelValue': [SopRecentWindow]
  }>()

  const innerValue = ref(props.modelValue?.value ?? 1)
  const innerUnit = ref<SopRecentWindowUnit>(props.modelValue?.unit ?? 'day')

  watch(
    () => props.modelValue,
    (v) => {
      const next = v ?? defaultRecentWindow()
      innerValue.value = next.value
      innerUnit.value = next.unit
    },
    { deep: true }
  )

  function emitChange() {
    emit('update:modelValue', {
      value: innerValue.value || 1,
      unit: innerUnit.value
    })
  }
</script>

<style lang="scss" scoped>
  .recent-window {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;
  }

  .label {
    font-size: 13px;
    color: var(--el-text-color-regular);
  }

  .num {
    width: 110px;
  }

  .unit {
    width: 96px;
  }
</style>
