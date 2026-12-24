<template>
  <ElForm
    :model="form"
    label-width="168px"
    label-position="left"
    class="base-form base-form--stacked scope-card-form"
    :class="{ 'base-form--readonly': readonly }"
  >
    <!-- 期次筛选 / 业务员筛选 / 客户筛选：三块合入「客户圈选条件设置」弹窗，块间为「且」 -->
    <div class="scope-entry stack-field">
      <div class="scope-entry__head">
        <span class="scope-entry__title">客户圈选条件设置</span>
        <ElTooltip placement="top" :show-after="200">
          <template #content>
            <span class="tooltip-pre">{{ scopeEntryHelp }}</span>
          </template>
          <ElIcon class="scope-entry__help" :size="14"><QuestionFilled /></ElIcon>
        </ElTooltip>
        <ElButton
          v-if="!readonly"
          type="primary"
          class="scope-entry__btn"
          @click="scopeDialogOpen = true"
        >
          配置客户圈选条件
        </ElButton>
        <span v-if="scopeLockedTipVisible" class="scope-entry__lock">已产生任务，期次筛选已锁定</span>
      </div>

      <div class="scope-echo">
        <div class="scope-echo__row">
          <span class="scope-echo__label">期次筛选</span>
          <span class="scope-echo__value">{{ scopeTermSummary }}</span>
        </div>
        <div class="scope-echo__row">
          <span class="scope-echo__label">业务员筛选</span>
          <span class="scope-echo__value">{{ scopeStaffSummary }}</span>
        </div>
        <div class="scope-echo__row">
          <span class="scope-echo__label">客户筛选</span>
          <span class="scope-echo__value">{{ scopeAudienceSummary }}</span>
        </div>
        <p class="scope-echo__hint">三块之间为「且」关系：先按期次圈出客户，再按业务员收敛，最后叠加客户条件。</p>
      </div>
    </div>

    <SopScopeConditionDialog
      v-model="scopeDialogOpen"
      v-model:scope="form.scope"
      v-model:audience="form.audienceConfig"
      :readonly="readonly"
      :lock-scope-fields="lockScopeFields"
      @confirm="onScopeDialogConfirm"
    />
  </ElForm>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { QuestionFilled } from '@element-plus/icons-vue'
  import {
    formatTermScopeLabel,
    formatTermTypesLabel,
    normalizeTemplateScope,
    SOP_TERM_COMPLETED_STATE_OPTIONS,
    termCompletedStateToYesNo,
    yesNoToTermCompletedState
  } from '@/constants/intelligent-sop-template-scope'
  import {
    formatAudienceSummary,
    normalizeAudienceConfig,
    SOP_AUDIENCE_EXCLUDE_HELP
  } from '@/constants/sop-audience-filter'
  import type {
    IntelliSopTemplate,
    SopTemplateBasicInfoModel,
    SopTermCompletedState
  } from '@/types/intelligent-sop'
  import SopScopeConditionDialog from './SopScopeConditionDialog.vue'

  defineOptions({ name: 'SopTemplateScopeCard' })

  const props = withDefaults(
    defineProps<{
      /** 与「基本信息」共享同一个模板对象，仅负责渲染「客户圈选条件设置」区块 */
      form: SopTemplateBasicInfoModel | IntelliSopTemplate
      /** 查看预览：只读 */
      readonly?: boolean
      /** 模板已产生任务 → 锁定「课程类型 / 适用期型 / 期次状态」 */
      lockScopeFields?: boolean
    }>(),
    { readonly: false, lockScopeFields: false }
  )

  const emit = defineEmits<{ 'scope-change': [] }>()

  const form = computed(() => props.form)
  const scopeDialogOpen = ref(false)
  const scopeEntryHelp = `客户范围：先在「期次筛选」圈出对应课程、期型、期次的客户，再叠加「业务员筛选」和「客户筛选」，三块之间为「且」关系。\n${SOP_AUDIENCE_EXCLUDE_HELP}`

  /** 「因已产生任务而锁定」的提示文案（查看模式不弹） */
  const scopeLockedTipVisible = computed(() => !props.readonly && props.lockScopeFields)

  /** 期次状态（已完期 / 未完期），用于「期次筛选」摘要回显 */
  const termCompletedStateModel = computed<SopTermCompletedState>({
    get: () =>
      form.value.scope.termCompletedState ||
      yesNoToTermCompletedState(form.value.scope.isCompletedTerm),
    set: (value) => {
      form.value.scope.termCompletedState = value
      form.value.scope.isCompletedTerm = termCompletedStateToYesNo(value)
    }
  })

  /* ---------- 「客户圈选条件设置」摘要回显 ---------- */

  const scopeTermSummary = computed(() => {
    const s = form.value.scope
    const stateLabel =
      SOP_TERM_COMPLETED_STATE_OPTIONS.find((o) => o.value === termCompletedStateModel.value)?.label ||
      ''
    const parts = [
      s.courseType,
      formatTermTypesLabel(s.termTypes || []),
      stateLabel,
      formatTermScopeLabel(s.termScopeMode, s.termIds || [])
    ].filter(Boolean)
    return parts.length ? parts.join(' · ') : '未设置'
  })

  const scopeStaffSummary = computed(() => {
    const s = form.value.scope
    const depts = s.deptNames || (s.deptIds?.length ? '已选部门' : '未选择部门')
    const gender =
      s.employeeGender === 'male' ? '男员工' : s.employeeGender === 'female' ? '女员工' : '不限性别'
    return `${depts} · ${gender}`
  })

  const scopeAudienceSummary = computed(() =>
    form.value.audienceSummary?.trim()
      ? form.value.audienceSummary
      : formatAudienceSummary(form.value.audienceConfig)
  )

  function applyScopeNormalize() {
    Object.assign(form.value.scope, normalizeTemplateScope(form.value.scope))
  }

  function onScopeDialogConfirm() {
    applyScopeNormalize()
    Object.assign(form.value.audienceConfig, normalizeAudienceConfig(form.value.audienceConfig))
    form.value.audienceSummary = formatAudienceSummary(form.value.audienceConfig)
    emit('scope-change')
  }

  defineExpose({ applyScopeNormalize, onScopeDialogConfirm })
</script>

<style lang="scss" scoped>
  @use './sop-template-basic-info-form.scss';

  /* 「客户圈选」独立成卡后，区块作为卡片内唯一内容，去掉多余底部留白 */
  .scope-card-form .scope-entry.stack-field {
    margin-bottom: 0;
  }
</style>
