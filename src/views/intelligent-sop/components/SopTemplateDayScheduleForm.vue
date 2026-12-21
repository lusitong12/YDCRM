<template>
  <div class="day-schedule-form">
    <ElRadioGroup
      v-if="!restrictToPlanStart"
      v-model="schedule.anchorType"
      class="anchor-type"
      @change="onAnchorTypeChange"
    >
      <ElRadio v-for="opt in anchorTypeOptions" :key="opt.value" :value="opt.value">
        {{ opt.label }}
      </ElRadio>
    </ElRadioGroup>

    <div v-if="schedule.anchorType === 'plan_start_offset'" class="anchor-body anchor-body--inline">
      <ElRadioGroup v-model="planOffsetMode" size="small">
        <ElRadioButton value="same">{{ taskDayPlanStartSameLabel }}</ElRadioButton>
        <ElRadioButton value="after">{{ taskDayPlanStartAfterPrefix }}</ElRadioButton>
      </ElRadioGroup>
      <template v-if="planOffsetMode === 'after'">
        <ElInputNumber
          v-model="schedule.planOffsetDays"
          :min="1"
          :max="365"
          size="small"
          controls-position="right"
          class="days-input"
        />
        <span class="unit">天</span>
      </template>
      <p class="hint">相对基本信息中的触发条件：触发当天或触发后第 N 天编排本任务日。</p>
    </div>

    <div v-else-if="schedule.anchorType === 'stage_lesson'" class="anchor-body">
      <div class="row">
        <span class="row-label">课程阶段</span>
        <ElSelect
          v-model="schedule.courseStage"
          class="row-control"
          placeholder="请选择"
          :teleported="true"
          popper-class="intelli-sop-template-select-popper"
          @change="onStageChange"
        >
          <ElOption v-for="s in stageOptions" :key="s" :label="s" :value="s" />
        </ElSelect>
      </div>
      <div class="row">
        <span class="row-label">上课时间</span>
        <ElSelect
          v-model="schedule.lessonIndex"
          class="row-control"
          placeholder="请选择"
          :teleported="true"
          popper-class="intelli-sop-template-select-popper"
        >
          <ElOption
            v-for="opt in lessonOptions"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
          />
        </ElSelect>
      </div>
      <p class="hint">第 N 节课即阶段内第 N 个上课日。</p>
    </div>

    <div v-else-if="schedule.anchorType === 'no_class_index'" class="anchor-body">
      <div class="row">
        <span class="row-label">第</span>
        <ElInputNumber
          v-model="schedule.noClassIndex"
          :min="1"
          :max="365"
          size="small"
          controls-position="right"
          class="days-input no-class-input"
        />
        <span class="unit">个无课日</span>
      </div>
      <p class="hint">按期内无课日出现顺序计数，第 N 个无课日即第 N 次不排课的自然日。</p>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, watch } from 'vue'

  defineOptions({ name: 'SopTemplateDayScheduleForm' })

  import {
    listCourseStageOptions,
    primaryTermType,
    resolveScopeStageLessonDays,
    SOP_DAY_ANCHOR_LABEL,
    SOP_DAY_ANCHOR_TYPE_OPTIONS,
    SOP_TASK_DAY_PLAN_START_AFTER_PREFIX,
    SOP_TASK_DAY_PLAN_START_SAME_LABEL
  } from '@/constants/intelligent-sop-day-schedule'
  import type {
    SopDayAnchorType,
    SopTemplateDaySchedule,
    SopTemplateScope
  } from '@/types/intelligent-sop'

  const schedule = defineModel<SopTemplateDaySchedule>('schedule', { required: true })

  const props = withDefaults(
    defineProps<{
      scope: Pick<SopTemplateScope, 'courseType' | 'termType' | 'termTypes' | 'isCompletedTerm'>
      /** 标签触发时仅展示「开始执行时间」（触发当天 / 触发后 x 天） */
      restrictToPlanStart?: boolean
    }>(),
    { restrictToPlanStart: false }
  )

  const isCompletedTerm = computed(
    () =>
      props.scope.isCompletedTerm === 'yes' &&
      !(props.scope.termTypes || []).includes('服务期')
  )
  const anchorTypeOptions = computed(() =>
    SOP_DAY_ANCHOR_TYPE_OPTIONS.filter(
      (value) => !isCompletedTerm.value || value === 'plan_start_offset'
    ).map((value) => ({ value, label: SOP_DAY_ANCHOR_LABEL[value] }))
  )

  watch(
    isCompletedTerm,
    (yes) => {
      if (yes && schedule.value.anchorType !== 'plan_start_offset') {
        schedule.value.anchorType = 'plan_start_offset'
        schedule.value.planOffsetDays = schedule.value.planOffsetDays ?? 0
      }
    },
    { immediate: true }
  )

  const taskDayPlanStartSameLabel = SOP_TASK_DAY_PLAN_START_SAME_LABEL
  const taskDayPlanStartAfterPrefix = SOP_TASK_DAY_PLAN_START_AFTER_PREFIX

  watch(
    () => props.restrictToPlanStart,
    (only) => {
      if (!only) return
      schedule.value.anchorType = 'plan_start_offset'
      schedule.value.planOffsetDays = Math.max(0, schedule.value.planOffsetDays ?? 0)
    },
    { immediate: true }
  )

  const stageOptions = computed(() => listCourseStageOptions(props.scope))
  const termTypeKey = computed(() => primaryTermType(props.scope))

  const lessonDaysN = computed(() =>
    resolveScopeStageLessonDays(
      props.scope,
      schedule.value.courseStage || stageOptions.value[0] || ''
    )
  )

  const lessonOptions = computed(() => {
    const n = lessonDaysN.value
    return Array.from({ length: n }, (_, i) => {
      const lessonIndex = i + 1
      return { value: lessonIndex, label: `第${lessonIndex}节课` }
    })
  })

  const planOffsetMode = computed<'same' | 'after'>({
    get: () => ((schedule.value.planOffsetDays ?? 0) > 0 ? 'after' : 'same'),
    set: (mode) => {
      if (mode === 'same') schedule.value.planOffsetDays = 0
      else if ((schedule.value.planOffsetDays ?? 0) <= 0) schedule.value.planOffsetDays = 1
    }
  })

  function onAnchorTypeChange(type: SopDayAnchorType | string | number | boolean | undefined) {
    const t = type as SopDayAnchorType
    if (t === 'plan_start_offset') {
      schedule.value.planOffsetDays = schedule.value.planOffsetDays ?? 0
    }
    if (t === 'stage_lesson') {
      schedule.value.courseStage = stageOptions.value[0] ?? ''
      schedule.value.lessonIndex = 1
    }
    if (t === 'no_class_index') {
      schedule.value.noClassIndex = Math.max(1, schedule.value.noClassIndex ?? 1)
    }
  }

  function onStageChange() {
    const max = lessonDaysN.value
    schedule.value.lessonIndex = Math.min(schedule.value.lessonIndex ?? 1, max)
  }

  watch(
    () => [props.scope.courseType, termTypeKey.value, ...(props.scope.termTypes || [])],
    () => {
      if (schedule.value.anchorType !== 'stage_lesson') return
      if (!stageOptions.value.includes(schedule.value.courseStage || '')) {
        schedule.value.courseStage = stageOptions.value[0] ?? ''
      }
      onStageChange()
    }
  )
</script>

<style lang="scss" scoped>
  .day-schedule-form {
    font-size: 13px;
  }

  .anchor-type {
    display: flex;
    flex-direction: column;
    gap: 6px;
    align-items: flex-start;
  }

  .anchor-body {
    margin-top: 10px;
    padding: 10px;
    background: var(--el-fill-color-lighter);
    border-radius: 8px;

    &--inline {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;

      .hint {
        flex: 1 1 100%;
        margin-top: 4px;
      }

      .days-input {
        margin-left: 0;
      }
    }
  }

  .row {
    display: flex;
    gap: 8px;
    align-items: center;
    margin-bottom: 8px;

    &-label {
      flex: 0 0 72px;
      color: var(--el-text-color-secondary);
    }

    &-control {
      flex: 1;
      min-width: 0;
    }
  }

  .days-input {
    width: 100px;
    margin-left: 8px;
  }

  .no-class-input {
    margin-left: 0;
  }

  .unit {
    margin-left: 4px;
    font-size: 12px;
  }

  .hint {
    margin: 8px 0 0;
    font-size: 12px;
    line-height: 1.5;
    color: var(--el-text-color-secondary);
  }
</style>
