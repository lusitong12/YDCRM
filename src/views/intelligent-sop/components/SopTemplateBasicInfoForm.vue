<template>
  <ElForm
    :model="form"
    label-width="168px"
    label-position="left"
    class="base-form base-form--stacked"
    :class="{ 'base-form--readonly': readonly }"
  >
    <ElFormItem label="SOP模板名称" required class="stack-field">
      <ElInput v-model="form.name" maxlength="20" show-word-limit class="field-control" />
    </ElFormItem>

    <ElFormItem class="stack-field compact-item plan-start-item" required>
      <template #label>
        <span class="plan-start-label">
          {{ planStartLabel }}
          <ElTooltip placement="top" :show-after="200" popper-class="plan-start-help-popper">
            <template #content>
              <span class="tooltip-pre">
                {{ planStartModeHelpText }}
                <template v-if="termMatchRuleHint">{{ termMatchRuleHint }}</template>
              </span>
            </template>
            <ElIcon class="plan-start-label__help" :size="14">
              <QuestionFilled />
            </ElIcon>
          </ElTooltip>
        </span>
      </template>
      <div
        class="plan-start gen-inline"
        :class="{ 'plan-start--tag': planStartExecMode === 'tag_trigger' }"
      >
        <ElSelect
          v-model="planStartExecMode"
          fit-input-width
          class="plan-start__select intelli-sop-select-fit-label"
          :style="planStartExecModeSelectStyle"
          :disabled="scopeLocked"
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
    </ElFormItem>
    <div class="stack-field task-gen-wrap">
      <SopTaskGenRemindForm v-model:config="form.taskGenRemind" />
    </div>
    <ElFormItem required class="stack-field">
      <template #label>
        <span class="field-label-with-tip">
          提醒角色
          <ElTooltip placement="top" :show-after="200">
            <template #content>
              <span class="tooltip-pre"
                >组主管始终是默认审核人；勾选业务经理或业务总监表示该级别也可代审并同时收到提醒，谁先审谁生效。</span
              >
            </template>
            <ElIcon class="field-label-tip" :size="14"><QuestionFilled /></ElIcon>
          </ElTooltip>
        </span>
      </template>
      <ElSelect
        v-model="form.taskGenRemind.remindRoles"
        multiple
        collapse-tags
        collapse-tags-tooltip
        placeholder="子任务生成后通知的角色（可多选）"
        class="field-control"
        :disabled="readonly"
        :teleported="true"
        placement="bottom-start"
        popper-class="intelli-sop-template-select-popper"
      >
        <ElOption v-for="r in remindRoleOptions" :key="r.value" :label="r.label" :value="r.value" />
      </ElSelect>
    </ElFormItem>

    <slot name="before-audience" />
  </ElForm>
</template>

<script setup lang="ts">
  import { computed, toRef, watch } from 'vue'
  import { QuestionFilled } from '@element-plus/icons-vue'
  import { normalizeTemplateScope } from '@/constants/intelligent-sop-template-scope'
  import { planStartModeHelp } from '@/constants/intelligent-sop-plan-start'
  import {
    formatAudienceSummary,
    normalizeAudienceConfig
  } from '@/constants/sop-audience-filter'
  import {
    normalizeTaskGenRemindConfig,
    SOP_TASK_GEN_REMIND_ROLES
  } from '@/constants/intelligent-sop-task-gen-remind'
  import { normalizeTriggerTagGroups } from '@/constants/intelligent-sop-plan-start'
  import type {
    IntelliSopTemplate,
    SopTemplateBasicInfoModel
  } from '@/types/intelligent-sop'
  import SopTaskGenRemindForm from './SopTaskGenRemindForm.vue'
  import SopTagTriggerGroupsEditor from './SopTagTriggerGroupsEditor.vue'
  import { formatTermMatchRuleHint } from '@/utils/intelligent-sop-term-match'
  import { useSopBasicInfoPlanStart } from './sop-template-basic-info-plan-start'

  defineOptions({ name: 'SopTemplateBasicInfoForm' })

  const props = withDefaults(
    defineProps<{
      planStartLabel?: string
      enableTagTrigger?: boolean
      /** 查看预览：表单只读 */
      readonly?: boolean
      /**
       * 模板已产生任务 → 锁定「课程类型 / 适用期型 / 期次状态 / 触发条件」。
       * 这四项决定已生成任务挂在哪个期次、按什么口径触发，改了就与历史任务对不上。
       */
      lockScopeFields?: boolean
    }>(),
    { planStartLabel: '开始执行时间', enableTagTrigger: false, readonly: false, lockScopeFields: false }
  )

  const scopeLocked = computed(() => props.readonly || props.lockScopeFields)

  const form = defineModel<SopTemplateBasicInfoModel | IntelliSopTemplate>({ required: true })

  const remindRoleOptions = SOP_TASK_GEN_REMIND_ROLES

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
  /** 「?」气泡：当前所选触发方式的执行逻辑 + 期次范围 */
  const planStartModeHelpText = computed(() => planStartModeHelp(planStartExecMode.value))

  const isServiceTerm = computed(() => (form.value.scope.termTypes || []).includes('服务期'))

  /** 兼容旧调用（「客户圈选」已拆为独立卡片，此处仅做 scope 归一，供编辑器保存前调用） */
  function applyScopeNormalize() {
    Object.assign(form.value.scope, normalizeTemplateScope(form.value.scope))
    Object.assign(form.value.audienceConfig, normalizeAudienceConfig(form.value.audienceConfig))
    form.value.audienceSummary = formatAudienceSummary(form.value.audienceConfig)
  }

  watch(() => form.value.planStartOffsetDays, syncPlanStartHint)
  watch(() => form.value.planStartBaseAnchor, syncPlanStartHint)
  watch([isServiceTerm, () => form.value.scope.isCompletedTerm], () => normalizePlanStart())

  function prepareForSave(): string | null {
    if (!form.value.name?.trim()) return '请填写 SOP模板名称'
    if (!form.value.scope.courseType) return '请选择课程类型'
    if (!form.value.scope.termTypes?.length) return '请选择适用期型'
    if (!form.value.scope.deptIds?.length) return '请选择适用部门'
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
    applyScopeNormalize()
    form.value.taskGenRemind = normalizeTaskGenRemindConfig(form.value.taskGenRemind)
    normalizePlanStart()
    return null
  }

  defineExpose({
    prepareForSave,
    normalizePlanStart,
    applyScopeNormalize
  })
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

  .field-label-with-tip {
    display: inline-flex;
    gap: 4px;
    align-items: center;
  }

  .field-label-tip {
    color: var(--el-text-color-secondary);
    cursor: help;
  }
</style>
