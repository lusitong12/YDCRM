<!-- eslint-disable vue/no-mutating-props -- 与模板编辑器共享同一 task 对象 -->
<template>
  <div class="task-card">
    <div class="task-head">
      <div class="task-head__title">
        <span class="label">任务名称</span>
        <ElInput
          v-if="!readonly"
          v-model="task.name"
          maxlength="30"
          show-word-limit
          placeholder="请输入任务名称"
          class="task-name-input"
        />
        <span v-else class="name">{{ task.name }}</span>
      </div>
      <ElButton v-if="!readonly" link type="danger" size="small" @click="$emit('remove')"
        >删除</ElButton
      >
    </div>

    <div class="schedule-block">
      <div class="schedule-inline">
        <span class="label">发送时间</span>
        <ElRadioGroup
          v-model="task.schedule.anchor"
          size="small"
          :disabled="readonly"
          @change="onAnchorChange"
        >
          <ElRadioButton v-if="!hideFixedTime" value="plan_start">固定时间</ElRadioButton>
          <ElRadioButton v-if="!hideCourseTime" value="course">课程时间</ElRadioButton>
          <ElRadioButton v-if="showTagTimeOption" value="tag_time">打标签时间</ElRadioButton>
        </ElRadioGroup>

        <template v-if="task.schedule.anchor === 'plan_start'">
          <ElTimePicker
            v-model="clockValue"
            format="HH:mm:ss"
            value-format="HH:mm:ss"
            placeholder="选择时间"
            size="small"
            :disabled="readonly"
            @change="onClockChange"
          />
        </template>
        <template v-else-if="task.schedule.anchor === 'tag_time' && showTagTimeOption">
          <ElSelect
            v-model="tagTimeTiming"
            size="small"
            class="course-timing-select"
            :disabled="readonly"
            @change="onTagTimeTimingChange"
          >
            <ElOption label="此刻" value="at" />
            <ElOption label="后" value="after" />
          </ElSelect>
          <template v-if="tagTimeTiming === 'after'">
            <ElInputNumber
              v-model="tagTimeOffsetAbs"
              :min="1"
              :max="9999"
              size="small"
              :disabled="readonly"
              @change="onTagTimeOffsetChange"
            />
            <ElSelect
              v-model="tagTimeUnit"
              size="small"
              class="tag-unit-select"
              :disabled="readonly"
              @change="onTagTimeOffsetChange"
            >
              <ElOption label="秒" value="second" />
              <ElOption label="分" value="minute" />
              <ElOption label="小时" value="hour" />
            </ElSelect>
          </template>
        </template>
        <template v-else>
          <ElSelect
            v-model="task.schedule.courseEvent"
            size="small"
            class="course-event-select"
            :disabled="readonly"
            @change="emitSchedule"
          >
            <ElOption
              v-for="(label, key) in courseOptions"
              :key="key"
              :label="label"
              :value="key"
            />
          </ElSelect>
          <ElSelect
            v-model="courseTiming"
            size="small"
            class="course-timing-select"
            :disabled="readonly"
            @change="onCourseTimingChange"
          >
            <ElOption label="前" value="before" />
            <ElOption label="此刻" value="at" />
            <ElOption label="后" value="after" />
          </ElSelect>
          <template v-if="courseTiming !== 'at'">
            <ElInputNumber
              v-model="courseOffsetAbs"
              :min="1"
              :step="5"
              size="small"
              :disabled="readonly"
              @change="onCourseOffsetChange"
            />
            <span>分钟</span>
          </template>
        </template>
      </div>
      <p v-if="task.schedule.planTimeKind === 'offset_from_plan_start'" class="legacy-hint">
        历史规则「相对计划起点」仅展示；请改选时刻后保存。
      </p>
    </div>

    <SopTaskAudienceExtraPanel
      v-if="!readonly || task.taskAudienceExtra?.enabled"
      v-model:extra="taskAudienceModel"
      :template-reach="templateReach"
      :template-summary="templateSummary"
      :template-baseline-groups="templateBaselineGroups"
      :readonly="readonly"
    />

    <div class="contents-block">
      <span class="contents-label">发送内容</span>
      <VueDraggable
        v-model="task.contents"
        class="content-list"
        :animation="200"
        handle=".content-drag-handle"
        :disabled="readonly"
        item-key="id"
      >
        <div
          v-for="(c, index) in task.contents"
          :key="c.id"
          class="content-row"
          :class="{ 'content-row--deleted': c.deleted }"
        >
          <span v-if="!readonly" class="content-drag-handle" title="拖动调整发送顺序">☰</span>
          <span class="content-order">{{ formatContentOrder(index) }}</span>
          <ElImage
            v-if="c.kind === 'image' && isImagePreview(c.preview)"
            :src="c.preview"
            class="content-thumb"
            fit="cover"
            :preview-src-list="[c.preview]"
            preview-teleported
          />
          <button type="button" class="content-main content-main--btn" @click="previewContent(c)">
            <span class="content-type">{{ contentTypeLabel(c) }}</span>
            <span class="content-title-row">
              <span class="content-name">{{ c.materialName }}</span>
            </span>
          </button>
          <ElTag
            size="small"
            :type="c.needReviewBeforeSend ? 'warning' : 'info'"
            effect="plain"
            class="content-review-tag"
          >
            {{ c.needReviewBeforeSend ? '需审核' : '无需审核' }}
          </ElTag>
          <ElButton
            v-if="!readonly && c.materialId && !c.deleted"
            link
            type="primary"
            size="small"
            @click="$emit('replaceMaterial', index)"
          >
            替换
          </ElButton>
          <ElButton v-if="!readonly" link type="danger" size="small" @click="removeContent(index)">
            移除
          </ElButton>
        </div>
      </VueDraggable>
      <div v-if="!readonly" class="actions">
        <ElButton
          type="primary"
          plain
          size="small"
          :disabled="atContentLimit"
          @click="$emit('pickMaterial')"
        >
          引用素材
        </ElButton>
        <span v-if="atContentLimit" class="limit-hint">最多 {{ SOP_TASK_MAX_CONTENTS }} 条</span>
      </div>
    </div>

    <ElDialog
      v-model="previewVisible"
      :title="previewItem?.materialName || '内容预览'"
      width="560px"
      destroy-on-close
    >
      <template v-if="previewItem">
        <ElImage
          v-if="previewItem.kind === 'image' && isImagePreview(previewSrc)"
          :src="previewSrc"
          fit="contain"
          class="preview-image"
          :preview-src-list="[previewSrc]"
          preview-teleported
        />
        <pre v-else-if="previewItem.kind === 'text'" class="preview-text">{{ previewSrc }}</pre>
        <div v-else class="preview-asset">
          <p class="preview-asset-name">{{ previewSrc }}</p>
          <p class="preview-asset-meta">{{ contentTypeLabel(previewItem) }}附件</p>
        </div>
      </template>
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
  /* eslint-disable vue/no-mutating-props -- 与模板编辑器共享同一 task 对象 */
  import { computed, ref, watch } from 'vue'
  import { VueDraggable } from 'vue-draggable-plus'

  defineOptions({ name: 'SopTemplateTaskCard' })

  import type {
    SopAudienceConditionGroup,
    SopTagTimeOffsetUnit,
    SopTemplateTask,
    SopTemplateTaskContent
  } from '@/types/intelligent-sop'
  import { INTELLI_MATERIAL_KIND_LABEL, SOP_COURSE_ANCHOR_LABEL } from '@/types/intelligent-sop'
  import {
    defaultTaskAudienceExtra,
    normalizeTaskAudienceExtra
  } from '@/constants/sop-audience-task-extra'
  import { SOP_TASK_MAX_CONTENTS } from '@/utils/intelligent-sop-task-content'
  import {
    normalizeTagTimeOffsetUnit,
    patchScheduleAnchor,
    resolveSendTimeToken
  } from '@/utils/intelligent-sop-schedule'
  import SopTaskAudienceExtraPanel from './SopTaskAudienceExtraPanel.vue'

  const props = withDefaults(
    defineProps<{
      task: SopTemplateTask
      dayIndex: number
      readonly?: boolean
      templateReach?: number
      templateSummary?: string
      templateBaselineGroups?: SopAudienceConditionGroup[]
      /** 标签触发且任务日=触发当天时，展示「打标签时间」 */
      showTagTimeOption?: boolean
      /** 完期=是时隐藏「课程时间」发送时间条件 */
      hideCourseTime?: boolean
      /** 标签触发时隐藏「固定时间/课程时间」，仅保留「打标签时间」 */
      hideFixedTime?: boolean
    }>(),
    { showTagTimeOption: false, hideCourseTime: false, hideFixedTime: false }
  )

  const emit = defineEmits<{
    remove: []
    pickMaterial: []
    replaceMaterial: [contentIndex: number]
    scheduleChange: []
  }>()

  const courseOptions = SOP_COURSE_ANCHOR_LABEL
  const previewVisible = ref(false)
  const previewItem = ref<SopTemplateTaskContent | null>(null)

  const templateReach = computed(() => props.templateReach ?? 1134)
  const templateSummary = computed(() => props.templateSummary ?? '模板客群')
  const atContentLimit = computed(() => props.task.contents.length >= SOP_TASK_MAX_CONTENTS)
  const previewSrc = computed(
    () => previewItem.value?.rawContent || previewItem.value?.preview || ''
  )
  const taskAudienceModel = computed({
    get: () => props.task.taskAudienceExtra ?? defaultTaskAudienceExtra(),
    set: (val) => {
      props.task.taskAudienceExtra = normalizeTaskAudienceExtra(val)
    }
  })

  /** 标签触发时只用「打标签时间」：固定/课程锚点统一收敛为 tag_time；完期时课程时间回退固定时间 */
  watch(
    () => [props.hideFixedTime, props.hideCourseTime] as const,
    ([hideFixedTime, hideCourseTime]) => {
      const anchor = props.task.schedule.anchor
      if (hideFixedTime) {
        if (anchor === 'plan_start' || anchor === 'course') {
          patchScheduleAnchor(props.task.schedule, 'tag_time')
          emitSchedule()
        }
        return
      }
      if (hideCourseTime && anchor === 'course') {
        props.task.schedule.anchor = 'plan_start'
        emit('scheduleChange')
      }
    },
    { immediate: true }
  )

  watch(
    () => props.task.id,
    () => {
      if (!props.task.taskAudienceExtra) {
        props.task.taskAudienceExtra = defaultTaskAudienceExtra()
      } else {
        props.task.taskAudienceExtra = normalizeTaskAudienceExtra(props.task.taskAudienceExtra)
      }
    },
    { immediate: true }
  )

  const clockValue = ref(props.task.schedule.clockTime ?? '10:00:00')
  type CourseTiming = 'before' | 'at' | 'after'
  type TagTiming = 'at' | 'after'

  function timingFromOffset(mins: number): CourseTiming {
    if (mins === 0) return 'at'
    return mins < 0 ? 'before' : 'after'
  }

  const courseTiming = ref<CourseTiming>(
    timingFromOffset(props.task.schedule.courseOffsetMinutes ?? -30)
  )
  const courseOffsetAbs = ref(
    Math.max(1, Math.abs(props.task.schedule.courseOffsetMinutes ?? 30) || 30)
  )
  const tagTimeTiming = ref<TagTiming>(
    (props.task.schedule.tagTimeOffsetValue ?? 0) > 0 ? 'after' : 'at'
  )
  const tagTimeOffsetAbs = ref(Math.max(1, props.task.schedule.tagTimeOffsetValue ?? 5))
  const tagTimeUnit = ref<SopTagTimeOffsetUnit>(
    normalizeTagTimeOffsetUnit(props.task.schedule.tagTimeOffsetUnit)
  )

  watch(
    () => props.task.schedule.clockTime,
    (v) => {
      if (v) clockValue.value = v
    }
  )

  watch(
    () => props.task.schedule.courseOffsetMinutes,
    (v) => {
      const m = v ?? 0
      courseTiming.value = timingFromOffset(m)
      if (m !== 0) courseOffsetAbs.value = Math.max(1, Math.abs(m))
    }
  )

  watch(
    () => [props.task.schedule.tagTimeOffsetValue, props.task.schedule.tagTimeOffsetUnit] as const,
    ([v, u]) => {
      const n = Math.max(0, v ?? 0)
      tagTimeTiming.value = n > 0 ? 'after' : 'at'
      if (n > 0) tagTimeOffsetAbs.value = n
      tagTimeUnit.value = normalizeTagTimeOffsetUnit(u)
    }
  )

  watch(
    () => props.showTagTimeOption,
    (ok) => {
      if (ok) return
      if (props.task.schedule.anchor !== 'tag_time') return
      props.task.schedule.anchor = 'plan_start'
      patchScheduleAnchor(props.task.schedule, 'plan_start')
      emitSchedule()
    },
    { immediate: true }
  )

  function emitSchedule() {
    props.task.sendTime = resolveSendTimeToken(props.task.schedule, props.dayIndex)
    emit('scheduleChange')
  }

  function onAnchorChange() {
    patchScheduleAnchor(props.task.schedule, props.task.schedule.anchor)
    if (props.task.schedule.anchor === 'tag_time') {
      tagTimeTiming.value = (props.task.schedule.tagTimeOffsetValue ?? 0) > 0 ? 'after' : 'at'
      onTagTimeOffsetChange()
      return
    }
    emitSchedule()
  }

  function onClockChange(val: string | null) {
    if (!val) return
    props.task.schedule.clockTime = val
    props.task.schedule.planTimeKind = 'day_clock'
    emitSchedule()
  }

  function onCourseTimingChange() {
    onCourseOffsetChange()
  }

  function onCourseOffsetChange() {
    if (courseTiming.value === 'at') {
      props.task.schedule.courseOffsetMinutes = 0
    } else {
      const sign = courseTiming.value === 'before' ? -1 : 1
      props.task.schedule.courseOffsetMinutes = sign * (courseOffsetAbs.value ?? 30)
    }
    emitSchedule()
  }

  function onTagTimeTimingChange() {
    if (tagTimeTiming.value === 'at') {
      props.task.schedule.tagTimeOffsetValue = 0
      props.task.schedule.tagTimeOffsetUnit = 'minute'
      emitSchedule()
      return
    }
    if ((props.task.schedule.tagTimeOffsetValue ?? 0) <= 0) {
      tagTimeOffsetAbs.value = Math.max(1, tagTimeOffsetAbs.value || 5)
    }
    onTagTimeOffsetChange()
  }

  function onTagTimeOffsetChange() {
    props.task.schedule.tagTimeOffsetUnit = tagTimeUnit.value
    props.task.schedule.tagTimeOffsetValue =
      tagTimeTiming.value === 'at' ? 0 : Math.max(1, tagTimeOffsetAbs.value || 1)
    emitSchedule()
  }

  function contentTypeLabel(c: SopTemplateTaskContent) {
    if (c.kind === 'voice') return '语音'
    if (c.kind in INTELLI_MATERIAL_KIND_LABEL) {
      return INTELLI_MATERIAL_KIND_LABEL[c.kind as keyof typeof INTELLI_MATERIAL_KIND_LABEL]
    }
    return '内容'
  }

  function formatContentOrder(index: number) {
    return String(index + 1).padStart(2, '0')
  }

  function isImagePreview(preview: string) {
    return preview.startsWith('/') || preview.startsWith('http')
  }

  function removeContent(index: number) {
    props.task.contents.splice(index, 1)
  }

  function previewContent(item: SopTemplateTaskContent) {
    previewItem.value = item
    previewVisible.value = true
  }
</script>

<style lang="scss" scoped>
  .task-card {
    padding: 12px;
    margin-bottom: 10px;
    background: var(--el-fill-color-blank);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 8px;
  }

  .task-head {
    display: flex;
    gap: 8px;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 10px;

    &__title {
      display: flex;
      flex: 1;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
      min-width: 0;

      .label {
        flex-shrink: 0;
        font-size: 12px;
        font-weight: 600;
        color: var(--el-text-color-secondary);
      }
    }

    .name {
      font-weight: 600;
    }
  }

  .task-name-input {
    max-width: 280px;
  }

  .schedule-block {
    padding: 8px 10px;
    margin-bottom: 10px;
    background: var(--el-fill-color-lighter);
    border-radius: 6px;
  }

  .schedule-inline {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;

    .label {
      font-size: 12px;
      font-weight: 600;
      color: var(--el-text-color-secondary);
      white-space: nowrap;
    }
  }

  .course-event-select {
    width: 160px;
  }

  .course-timing-select {
    width: 88px;
  }

  .tag-unit-select {
    width: 88px;
  }

  .legacy-hint {
    margin: 6px 0 0;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .contents-block {
    padding-top: 4px;
  }

  .contents-label {
    display: block;
    margin-bottom: 6px;
    font-size: 12px;
    font-weight: 600;
    color: var(--el-text-color-secondary);
  }

  .content-review-tag {
    flex-shrink: 0;
  }

  .content-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-height: 8px;
    margin-bottom: 8px;
  }

  .content-row {
    display: flex;
    gap: 10px;
    align-items: center;
    padding: 8px 10px;
    background: var(--el-fill-color-lighter);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 8px;

    &--deleted {
      opacity: 0.65;
    }
  }

  .content-drag-handle {
    flex-shrink: 0;
    font-size: 14px;
    line-height: 1;
    color: var(--el-text-color-secondary);
    cursor: move;
    user-select: none;

    &:hover {
      color: var(--el-color-primary);
    }
  }

  .content-order {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    font-size: 12px;
    font-weight: 600;
    color: var(--el-color-primary);
    background: var(--el-color-primary-light-9);
    border-radius: 50%;
  }

  .content-thumb {
    flex-shrink: 0;
    width: 36px;
    height: 36px;
    border-radius: 4px;
  }

  .content-main {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .content-main--btn {
    padding: 0;
    text-align: left;
    cursor: pointer;
    background: none;
    border: none;

    &:hover .content-name {
      color: var(--el-color-primary);
      text-decoration: underline;
    }
  }

  .content-type {
    font-size: 11px;
    color: var(--el-text-color-secondary);
  }

  .content-title-row {
    display: flex;
    gap: 8px;
    align-items: center;
    min-width: 0;
  }

  .content-name {
    overflow: hidden;
    font-size: 13px;
    font-weight: 500;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }

  .limit-hint {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .preview-image {
    display: block;
    width: 100%;
    max-height: 360px;
  }

  .preview-text {
    max-height: 360px;
    margin: 0;
    padding: 12px;
    overflow: auto;
    font-size: 13px;
    line-height: 1.6;
    white-space: pre-wrap;
    word-break: break-word;
    background: var(--el-fill-color-lighter);
    border-radius: 6px;
  }

  .preview-asset {
    padding: 16px;
    text-align: center;
    background: var(--el-fill-color-lighter);
    border-radius: 6px;
  }

  .preview-asset-name {
    margin: 0 0 6px;
    font-size: 14px;
    font-weight: 600;
    word-break: break-all;
  }

  .preview-asset-meta {
    margin: 0;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
</style>
