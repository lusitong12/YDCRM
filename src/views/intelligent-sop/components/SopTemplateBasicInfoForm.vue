<template>
  <ElForm
    :model="form"
    label-width="168px"
    label-position="left"
    class="base-form base-form--stacked"
  >
    <ElFormItem label="SOP模板名称" required class="stack-field">
      <ElInput v-model="form.name" maxlength="20" show-word-limit class="field-control" />
    </ElFormItem>
    <ElFormItem label="课程类型" required class="stack-field">
      <ElSelect
        v-model="form.scope.courseType"
        placeholder="请选择"
        class="field-control"
        :teleported="true"
        placement="bottom-start"
        popper-class="intelli-sop-template-select-popper"
        @change="onCourseTypeChange"
      >
        <ElOption v-for="c in courseTypeOptions" :key="c" :label="c" :value="c" />
      </ElSelect>
    </ElFormItem>
    <ElFormItem label="适用期型" required class="stack-field">
      <ElSelect
        v-if="isCampCourse"
        v-model="form.scope.termTypes"
        multiple
        collapse-tags
        collapse-tags-tooltip
        placeholder="请选择（可多选）"
        class="field-control"
        :teleported="true"
        placement="bottom-start"
        popper-class="intelli-sop-template-select-popper"
        @change="onTermTypesChange"
      >
        <ElOption v-for="t in termTypeOptions" :key="t" :label="t" :value="t" />
      </ElSelect>
      <ElSelect
        v-else
        v-model="nonCampTermType"
        placeholder="请选择"
        class="field-control"
        :teleported="true"
        placement="bottom-start"
        popper-class="intelli-sop-template-select-popper"
      >
        <ElOption v-for="t in termTypeOptions" :key="t" :label="t" :value="t" />
      </ElSelect>
    </ElFormItem>
    <ElFormItem label="适用期次范围" required class="stack-field">
      <div class="term-scope">
        <ElRadioGroup v-model="form.scope.termScopeMode" @change="onTermScopeModeChange">
          <ElRadio value="all">全部期次</ElRadio>
          <ElRadio value="specified">指定期次</ElRadio>
        </ElRadioGroup>
        <ElSelect
          v-if="form.scope.termScopeMode === 'specified'"
          v-model="form.scope.termIds"
          multiple
          collapse-tags
          collapse-tags-tooltip
          placeholder="请选择期次名称（可多选）"
          class="field-control term-scope__select"
          :teleported="true"
          placement="bottom-start"
          popper-class="intelli-sop-template-select-popper"
          @change="onTermIdsChange"
        >
          <ElOption v-for="t in templateTermOptions" :key="t.id" :label="t.label" :value="t.id" />
        </ElSelect>
      </div>
    </ElFormItem>
    <ElFormItem label="适用部门" required class="stack-field">
      <DeptTreePicker
        v-model="form.scope.deptIds"
        class="field-control"
        :data="intelliSopDeptTree"
        value-field="id"
        placeholder="请选择部门"
        @update:model-value="onDeptIdsChange"
      />
    </ElFormItem>
    <ElFormItem :label="planStartLabel" class="stack-field compact-item plan-start-item" required>
      <div
        class="plan-start gen-inline"
        :class="{ 'plan-start--tag': planStartExecMode === 'tag_trigger' }"
      >
        <ElSelect
          v-model="planStartExecMode"
          fit-input-width
          class="plan-start__select intelli-sop-select-fit-label"
          :style="planStartExecModeSelectStyle"
          :teleported="true"
          popper-class="intelli-sop-template-select-popper intelli-sop-select-fit-popper"
          @change="onPlanStartExecModeChange"
        >
          <ElOption
            v-for="opt in planStartExecModeOptions"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
          />
        </ElSelect>
        <template v-if="planStartExecMode === 'datetime'">
          <ElDatePicker
            v-model="form.planStartDatetime"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            format="YYYY-MM-DD HH:mm:ss"
            placeholder="选择开始日期与时间"
            class="plan-start__datetime"
            @change="syncPlanStartHint"
          />
        </template>
        <template v-else-if="planStartExecMode === 'tag_trigger'">
          <SopTagTriggerGroupsEditor
            v-model="triggerTagGroupsModel"
            @update:model-value="syncPlanStartHint"
          />
        </template>
        <template v-else-if="isRelativePlanStart">
          <ElSelect
            v-model="planStartMode"
            fit-input-width
            class="plan-start__select intelli-sop-select-fit-label"
            :style="planStartModeSelectStyle"
            :teleported="true"
            popper-class="intelli-sop-template-select-popper intelli-sop-select-fit-popper"
            @change="syncPlanStartHint"
          >
            <ElOption :label="planStartModeSameShort" value="same" />
            <ElOption :label="planStartModeAfterShort" value="after" />
          </ElSelect>
          <template v-if="planStartMode === 'after'">
            <ElInputNumber
              v-model="form.planStartOffsetDays"
              :min="1"
              :max="365"
              controls-position="right"
              class="plan-start__days"
              @change="syncPlanStartHint"
            />
            <span class="plan-start__unit">天</span>
            <span class="plan-start__clock">00:00</span>
          </template>
        </template>
      </div>
      <p v-if="termMatchRuleHint" class="plan-start-hint">{{ termMatchRuleHint }}</p>
    </ElFormItem>
    <div class="stack-field task-gen-wrap">
      <SopTaskGenRemindForm v-model:config="form.taskGenRemind" />
    </div>
    <ElFormItem label="提醒角色" required class="stack-field">
      <ElSelect
        v-model="form.taskGenRemind.remindRoles"
        multiple
        collapse-tags
        collapse-tags-tooltip
        placeholder="子任务生成后通知的角色"
        class="field-control"
        :teleported="true"
        placement="bottom-start"
        popper-class="intelli-sop-template-select-popper"
      >
        <ElOption v-for="r in remindRoleOptions" :key="r.value" :label="r.label" :value="r.value" />
      </ElSelect>
    </ElFormItem>

    <slot name="before-audience" />

    <div class="audience-divider">
      <span class="audience-divider__text">客户条件筛选</span>
      <ElTooltip placement="top" :show-after="200">
        <template #content>
          <span class="tooltip-pre">{{ audienceExcludeHelp }}</span>
        </template>
        <ElIcon class="audience-divider__help" :size="15">
          <QuestionFilled />
        </ElIcon>
      </ElTooltip>
    </div>
    <div class="audience-block">
      <p class="audience-block__title">圈选客户条件</p>
      <SopAudienceFilterPanel
        v-model:config="form.audienceConfig"
        @summary-change="form.audienceSummary = $event"
      />
    </div>
  </ElForm>
</template>

<script setup lang="ts">
  import { computed, toRef, watch } from 'vue'
  import { QuestionFilled } from '@element-plus/icons-vue'
  import { INTELLI_SOP_DEPT_TREE } from '@/constants/intelligent-sop-dept-tree'
  import DeptTreePicker from '@/views/mini-program-ops/components/DeptTreePicker.vue'
  import {
    formatTermTypesLabel,
    normalizeTemplateScope,
    SOP_TEMPLATE_COURSE_TYPES,
    SOP_TEMPLATE_TERM_OPTIONS,
    SOP_TEMPLATE_TERM_TYPES_BY_COURSE,
    termOptionMatchesTermTypes
  } from '@/constants/intelligent-sop-template-scope'
  import {
    execModeToBaseAnchor,
    isCampCourseType,
    normalizePlanStartExecMode
  } from '@/constants/intelligent-sop-plan-start'
  import {
    formatAudienceSummary,
    isAudienceConditionConfigured,
    normalizeAudienceConfig,
    SOP_AUDIENCE_EXCLUDE_HELP
  } from '@/constants/sop-audience-filter'
  import {
    normalizeTaskGenRemindConfig,
    SOP_TASK_GEN_REMIND_ROLES
  } from '@/constants/intelligent-sop-task-gen-remind'
  import { normalizeTriggerTagGroups } from '@/constants/intelligent-sop-plan-start'
  import type { IntelliSopTemplate, SopTemplateBasicInfoModel } from '@/types/intelligent-sop'
  import SopTaskGenRemindForm from './SopTaskGenRemindForm.vue'
  import SopAudienceFilterPanel from './SopAudienceFilterPanel.vue'
  import SopTagTriggerGroupsEditor from './SopTagTriggerGroupsEditor.vue'
  import { formatTermMatchRuleHint } from '@/utils/intelligent-sop-term-match'
  import { useSopBasicInfoPlanStart } from './sop-template-basic-info-plan-start'

  defineOptions({ name: 'SopTemplateBasicInfoForm' })

  const props = withDefaults(
    defineProps<{
      planStartLabel?: string
      enableTagTrigger?: boolean
    }>(),
    { planStartLabel: '开始执行时间', enableTagTrigger: false }
  )

  const form = defineModel<SopTemplateBasicInfoModel | IntelliSopTemplate>({ required: true })
  const emit = defineEmits<{ 'scope-change': [] }>()

  const courseTypeOptions = [...SOP_TEMPLATE_COURSE_TYPES]
  const intelliSopDeptTree = INTELLI_SOP_DEPT_TREE
  const remindRoleOptions = SOP_TASK_GEN_REMIND_ROLES
  const audienceExcludeHelp = SOP_AUDIENCE_EXCLUDE_HELP

  const {
    planStartModeSameShort,
    planStartModeAfterShort,
    planStartExecModeOptions,
    planStartExecModeSelectStyle,
    planStartModeSelectStyle,
    planStartExecMode,
    triggerTagGroupsModel,
    isRelativePlanStart,
    planStartMode,
    syncPlanStartHint,
    normalizePlanStart,
    onPlanStartExecModeChange
  } = useSopBasicInfoPlanStart(form, toRef(props, 'enableTagTrigger'))

  const termMatchRuleHint = computed(() => formatTermMatchRuleHint(planStartExecMode.value))

  const termTypeOptions = computed(
    () => SOP_TEMPLATE_TERM_TYPES_BY_COURSE[form.value.scope.courseType] || []
  )
  const isCampCourse = computed(() => isCampCourseType(form.value.scope.courseType))

  const nonCampTermType = computed({
    get: () => form.value.scope.termTypes[0] || form.value.scope.termType || '',
    set: (value: string) => {
      form.value.scope.termTypes = value ? [value] : []
      form.value.scope.termType = formatTermTypesLabel(form.value.scope.termTypes)
      applyScopeNormalize()
      emit('scope-change')
    }
  })

  const templateTermOptions = computed(() => {
    const { courseType, termTypes, termType } = form.value.scope
    const selected = termTypes?.length ? termTypes : termType ? [termType] : []
    return SOP_TEMPLATE_TERM_OPTIONS.filter((t) => {
      const hitCourse = t.label.includes(courseType)
      const hitTerm = termOptionMatchesTermTypes(t.label, selected)
      return hitCourse && hitTerm
    })
  })

  function applyScopeNormalize() {
    Object.assign(form.value.scope, normalizeTemplateScope(form.value.scope))
  }

  function onCourseTypeChange() {
    const allowed = SOP_TEMPLATE_TERM_TYPES_BY_COURSE[form.value.scope.courseType] || []
    form.value.scope.termTypes = form.value.scope.termTypes.filter((t) => allowed.includes(t))
    if (!form.value.scope.termTypes.length && allowed[0]) {
      form.value.scope.termTypes = [allowed[0]]
    }
    if (!isCampCourseType(form.value.scope.courseType)) {
      form.value.scope.termTypes = form.value.scope.termTypes.slice(0, 1)
    }
    form.value.scope.termType = formatTermTypesLabel(form.value.scope.termTypes)
    form.value.planStartExecMode = normalizePlanStartExecMode(
      form.value.planStartExecMode,
      form.value.scope.courseType,
      form.value.planStartBaseAnchor,
      props.enableTagTrigger
    )
    form.value.planStartBaseAnchor = execModeToBaseAnchor(
      form.value.planStartExecMode,
      form.value.scope.courseType,
      props.enableTagTrigger
    )
    const allowedTermIds = new Set(templateTermOptions.value.map((t) => t.id))
    form.value.scope.termIds = form.value.scope.termIds.filter((id) => allowedTermIds.has(id))
    applyScopeNormalize()
    syncPlanStartHint()
    emit('scope-change')
  }

  function onTermTypesChange() {
    form.value.scope.termType = formatTermTypesLabel(form.value.scope.termTypes || [])
    const allowed = new Set(templateTermOptions.value.map((t) => t.id))
    form.value.scope.termIds = form.value.scope.termIds.filter((id) => allowed.has(id))
    applyScopeNormalize()
    emit('scope-change')
  }

  function onTermScopeModeChange() {
    if (form.value.scope.termScopeMode === 'all') form.value.scope.termIds = []
    applyScopeNormalize()
    emit('scope-change')
  }

  function onTermIdsChange() {
    form.value.scope.termIds = form.value.scope.termIds.filter((id) =>
      templateTermOptions.value.some((t) => t.id === id)
    )
    applyScopeNormalize()
    emit('scope-change')
  }

  function onDeptIdsChange() {
    applyScopeNormalize()
    emit('scope-change')
  }

  watch(() => form.value.planStartOffsetDays, syncPlanStartHint)
  watch(() => form.value.planStartBaseAnchor, syncPlanStartHint)

  function prepareForSave(): string | null {
    if (!form.value.name?.trim()) return '请填写 SOP模板名称'
    if (!form.value.scope.courseType) return '请选择课程类型'
    if (!form.value.scope.termTypes?.length) return '请选择适用期型'
    if (!form.value.scope.deptIds.length) return '请选择适用部门'
    if (form.value.scope.termScopeMode === 'specified' && !form.value.scope.termIds.length) {
      return '请选择指定期次'
    }
    if (!form.value.taskGenRemind.remindRoles?.length) return '请选择提醒角色'
    if (planStartExecMode.value === 'datetime' && !form.value.planStartDatetime?.trim()) {
      return '请选择定时执行的开始日期与时间'
    }
    if (planStartExecMode.value === 'tag_trigger') {
      const groups = normalizeTriggerTagGroups(
        form.value.triggerTagGroups,
        form.value.triggerTags
      ).filter((g) => g.length)
      if (!groups.length) return '请至少配置一组触发标签'
    }
    Object.assign(form.value.audienceConfig, normalizeAudienceConfig(form.value.audienceConfig))
    if (!isAudienceConditionConfigured(form.value.audienceConfig)) {
      return '按条件选择须至少配置一条有效客户条件'
    }
    form.value.taskGenRemind = normalizeTaskGenRemindConfig(form.value.taskGenRemind)
    form.value.audienceSummary = formatAudienceSummary(form.value.audienceConfig)
    applyScopeNormalize()
    normalizePlanStart()
    return null
  }

  defineExpose({ prepareForSave, normalizePlanStart, applyScopeNormalize })
</script>

<style lang="scss" scoped>
  @use './sop-template-basic-info-form.scss';
</style>

<style lang="scss">
  .intelli-sop-template-select-popper {
    z-index: 10100 !important;
    pointer-events: auto !important;
  }

  .intelli-sop-select-fit-popper.el-select-dropdown .el-select-dropdown__item {
    overflow: visible;
    text-overflow: clip;
  }

  .intelli-sop-select-fit-label.el-select {
    width: auto !important;
    flex-shrink: 0;
  }

  .intelli-sop-select-fit-label .el-select__wrapper {
    width: 100%;
    min-width: var(--sop-select-min-width, auto);
    box-sizing: border-box;
  }

  .intelli-sop-select-fit-label .el-select__selection-text {
    overflow: visible;
    text-overflow: clip;
  }
</style>
