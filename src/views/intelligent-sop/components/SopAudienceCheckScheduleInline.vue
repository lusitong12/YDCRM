<template>
  <div class="check-schedule">
    <span class="check-label">判定时间</span>
    <ElRadioGroup v-model="schedule.anchor" size="small" @change="onAnchorChange">
      <ElRadioButton value="plan_start">固定时间</ElRadioButton>
      <ElRadioButton value="course">课程时间</ElRadioButton>
    </ElRadioGroup>
    <div v-if="schedule.anchor === 'plan_start'" class="row">
      <ElTimePicker
        v-model="clockValue"
        format="HH:mm:ss"
        value-format="HH:mm:ss"
        placeholder="选择时间"
        size="small"
        @change="onClockChange"
      />
    </div>
    <div v-else class="row">
      <ElSelect
        v-model="schedule.courseEvent"
        size="small"
        class="event-select"
        @change="emitChange"
      >
        <ElOption v-for="(label, key) in courseOptions" :key="key" :label="label" :value="key" />
      </ElSelect>
      <ElRadioGroup v-model="courseTiming" size="small" @change="onCourseTimingChange">
        <ElRadioButton value="before">前</ElRadioButton>
        <ElRadioButton value="at">此刻</ElRadioButton>
        <ElRadioButton value="after">后</ElRadioButton>
      </ElRadioGroup>
      <template v-if="courseTiming !== 'at'">
        <ElInputNumber
          v-model="courseOffsetAbs"
          :min="1"
          :step="5"
          size="small"
          @change="onCourseOffsetChange"
        />
        <span class="unit">分钟</span>
      </template>
    </div>
    <p class="hint">{{ scheduleHint }}</p>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import type { SopCourseAnchorEvent, SopTemplateTaskSchedule } from '@/types/intelligent-sop'
  import { SOP_COURSE_ANCHOR_LABEL } from '@/types/intelligent-sop'
  import { formatTaskScheduleLabel, patchScheduleAnchor } from '@/utils/intelligent-sop-schedule'

  defineOptions({ name: 'SopAudienceCheckScheduleInline' })

  const schedule = defineModel<SopTemplateTaskSchedule>('schedule', { required: true })
  const emit = defineEmits<{ change: [] }>()

  const courseOptions = SOP_COURSE_ANCHOR_LABEL
  const clockValue = ref(schedule.value.clockTime ?? '09:00:00')

  type CourseTiming = 'before' | 'at' | 'after'
  const courseTiming = ref<CourseTiming>(
    timingFromOffset(schedule.value.courseOffsetMinutes ?? -30)
  )
  const courseOffsetAbs = ref(Math.max(1, Math.abs(schedule.value.courseOffsetMinutes ?? 30) || 30))

  const scheduleHint = computed(() => formatTaskScheduleLabel(schedule.value))

  function timingFromOffset(mins: number): CourseTiming {
    if (mins === 0) return 'at'
    return mins < 0 ? 'before' : 'after'
  }

  function emitChange() {
    emit('change')
  }

  function onAnchorChange() {
    patchScheduleAnchor(schedule.value, schedule.value.anchor)
    emitChange()
  }

  function onClockChange(val: string | null) {
    if (!val) return
    schedule.value.clockTime = val
    schedule.value.planTimeKind = 'day_clock'
    emitChange()
  }

  function onCourseTimingChange() {
    if (courseTiming.value === 'at') {
      schedule.value.courseOffsetMinutes = 0
    } else if (courseTiming.value === 'before') {
      schedule.value.courseOffsetMinutes = -courseOffsetAbs.value
    } else {
      schedule.value.courseOffsetMinutes = courseOffsetAbs.value
    }
    emitChange()
  }

  function onCourseOffsetChange() {
    onCourseTimingChange()
  }

  watch(
    () => schedule.value.clockTime,
    (t) => {
      if (t) clockValue.value = t
    }
  )

  watch(
    () => schedule.value.courseOffsetMinutes,
    (m) => {
      courseTiming.value = timingFromOffset(m ?? 0)
      courseOffsetAbs.value = Math.max(1, Math.abs(m ?? 30) || 30)
    }
  )

  watch(
    () => schedule.value.courseEvent,
    (ev) => {
      if (!ev) schedule.value.courseEvent = 'lesson_start' as SopCourseAnchorEvent
    },
    { immediate: true }
  )
</script>

<style lang="scss" scoped>
  .check-schedule {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: 8px;
  }

  .check-label {
    font-size: 13px;
    color: var(--el-text-color-regular);
  }

  .row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }

  .event-select {
    width: 160px;
  }

  .unit {
    font-size: 13px;
  }

  .hint {
    margin: 0;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
</style>
