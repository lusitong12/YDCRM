<template>
  <div class="time-rule-editor">
    <ElSelect v-model="local.anchor" placeholder="锚点" style="width: 180px" @change="emitChange">
      <ElOption v-for="a in anchors" :key="a" :label="a" :value="a" />
    </ElSelect>
    <ElSelect v-model="local.mode" style="width: 100px; margin-left: 8px" @change="onModeChange">
      <ElOption label="此刻" value="now" />
      <ElOption label="前" value="before" />
      <ElOption label="后" value="after" />
      <ElOption label="中" value="at" />
    </ElSelect>
    <template v-if="local.mode === 'before' || local.mode === 'after'">
      <ElInputNumber
        v-model="local.days"
        :min="0"
        :max="1000"
        :precision="0"
        controls-position="right"
        style="width: 110px; margin-left: 8px"
        @change="emitChange"
      />
      <span class="unit">天</span>
      <ElTimeSelect
        v-model="local.time"
        start="00:00"
        step="00:15"
        end="23:45"
        placeholder="时间"
        style="width: 110px; margin-left: 8px"
        @change="emitChange"
      />
    </template>
    <template v-else-if="local.mode === 'at'">
      <ElTimeSelect
        v-model="local.time"
        start="00:00"
        step="00:15"
        end="23:45"
        placeholder="时间"
        style="width: 110px; margin-left: 8px"
        @change="emitChange"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
  import { reactive, watch } from 'vue'
  import type { StageTimeRule, TimeRuleMode } from '@/types/sales-intent'

  const props = defineProps<{
    modelValue: StageTimeRule
    anchors: string[]
  }>()

  const emit = defineEmits<{
    'update:modelValue': [value: StageTimeRule]
  }>()

  const local = reactive<StageTimeRule>({
    anchor: '',
    mode: 'now',
    days: 0,
    time: '23:45'
  })

  watch(
    () => props.modelValue,
    (val) => {
      local.anchor = val?.anchor || props.anchors[0] || ''
      local.mode = val?.mode || 'now'
      local.days = val?.days ?? 0
      local.time = val?.time === '23:59' ? '23:45' : val?.time || '23:45'
    },
    { immediate: true, deep: true }
  )

  function emitChange() {
    emit('update:modelValue', {
      anchor: local.anchor,
      mode: local.mode,
      days: local.mode === 'before' || local.mode === 'after' ? local.days : undefined,
      time: local.mode === 'now' ? undefined : local.time
    })
  }

  function onModeChange(mode: TimeRuleMode) {
    local.mode = mode
    if (mode === 'now') {
      local.days = undefined
      local.time = undefined
    } else if (mode === 'at') {
      local.days = undefined
      local.time = local.time || '23:45'
    } else {
      local.days = local.days ?? 0
      local.time = local.time || '23:45'
    }
    emitChange()
  }
</script>

<style lang="scss" scoped>
  .time-rule-editor {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    width: 100%;
  }

  .unit {
    margin-left: 4px;
    color: var(--el-text-color-secondary);
  }
</style>
