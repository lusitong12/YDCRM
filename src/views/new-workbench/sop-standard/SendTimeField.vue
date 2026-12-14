<template>
  <!-- 发送时间：每天、每周几、课前/课中/课后 -->
  <div class="send-time">
    <ElRadioGroup :model-value="modelValue.kind" @change="onKind">
      <ElRadio value="daily">每天</ElRadio>
      <ElRadio value="weekly">每周</ElRadio>
      <ElRadio value="class">跟课</ElRadio>
    </ElRadioGroup>
    <div v-if="modelValue.kind === 'weekly'" class="weekdays">
      <ElCheckboxGroup :model-value="modelValue.weekdays" @change="onWeekdays">
        <ElCheckbox v-for="item in WEEKDAY_OPTIONS" :key="item.value" :value="item.value">
          {{ item.label }}
        </ElCheckbox>
      </ElCheckboxGroup>
    </div>
    <ElTimeSelect
      v-if="modelValue.kind !== 'class'"
      :model-value="modelValue.time"
      start="06:00"
      end="23:30"
      step="00:30"
      placeholder="选择时间"
      style="width: 140px"
      @update:model-value="onTime"
    />
    <template v-else>
      <ElRadioGroup :model-value="modelValue.classPoint" @change="onClassPoint">
        <ElRadio value="before">课前</ElRadio>
        <ElRadio value="during">课中</ElRadio>
        <ElRadio value="after">课后</ElRadio>
      </ElRadioGroup>
      <ElInputNumber
        v-if="modelValue.classPoint !== 'during'"
        :model-value="modelValue.offsetMinutes"
        :min="1"
        :max="180"
        @update:model-value="onOffset"
      />
      <span v-if="modelValue.classPoint !== 'during'" class="unit">分钟</span>
    </template>
  </div>
</template>

<script setup lang="ts">
  import { WEEKDAY_OPTIONS, type SopSchedule } from '@/types/sop-standard'

  const props = defineProps<{ modelValue: SopSchedule }>()
  const emit = defineEmits<{ 'update:modelValue': [SopSchedule]; change: [] }>()

  function patch(partial: Partial<SopSchedule>) {
    emit('update:modelValue', {
      ...props.modelValue,
      ...partial,
      weekdays: partial.weekdays ? [...partial.weekdays] : [...props.modelValue.weekdays]
    })
    emit('change')
  }

  function onKind(value: string | number | boolean | undefined) {
    if (value !== 'daily' && value !== 'weekly' && value !== 'class') return
    patch({ kind: value })
  }

  function onWeekdays(value: Array<string | number>) {
    patch({ weekdays: value.map((item) => Number(item)) })
  }

  function onTime(value: string | undefined) {
    patch({ time: value || '' })
  }

  function onClassPoint(value: string | number | boolean | undefined) {
    if (value !== 'before' && value !== 'during' && value !== 'after') return
    patch({ classPoint: value })
  }

  function onOffset(value: number | undefined) {
    patch({ offsetMinutes: value || 1 })
  }
</script>

<style lang="scss" scoped>
  .send-time {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }

  .weekdays {
    width: 100%;
  }

  .unit {
    color: var(--el-text-color-secondary);
  }
</style>
