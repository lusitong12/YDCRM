<template>
  <ElDialog
    v-model="visible"
    :title="readonly ? '查看客户圈选条件设置' : '客户圈选条件设置'"
    width="1080px"
    class="scope-condition-dialog"
    append-to-body
    destroy-on-close
    :close-on-click-modal="false"
  >
    <div class="scope-dialog">
      <!-- ① 期次筛选 -->
      <section class="scope-block">
        <header class="scope-block__head">
          <span class="scope-block__no">1</span>
          <span class="scope-block__title">期次筛选</span>
          <span class="scope-block__desc">限定任务挂在哪些课程、期型、期次的客户上</span>
          <span class="scope-block__logic">块内「且」</span>
        </header>

        <ElAlert
          v-if="scopeLockedTipVisible"
          type="warning"
          :closable="false"
          show-icon
          class="scope-lock-alert"
          title="该模板已产生任务"
          description="课程类型、适用期型、期次状态已锁定，不可修改。"
        />

        <div class="scope-block__body">
          <div class="scope-field">
            <span class="scope-field__label">课程类型<em>*</em></span>
            <div class="scope-field__ctrl">
              <ElTooltip
                :disabled="!scopeLockedTipVisible"
                :content="SCOPE_LOCK_TIP"
                placement="top"
                :show-after="200"
              >
                <ElSelect
                  v-model="draftScope.courseType"
                  placeholder="请选择"
                  class="field-control"
                  :disabled="scopeLocked"
                  :teleported="true"
                  placement="bottom-start"
                  popper-class="intelli-sop-template-select-popper"
                  @change="onCourseTypeChange"
                >
                  <ElOption v-for="c in courseTypeOptions" :key="c" :label="c" :value="c" />
                </ElSelect>
              </ElTooltip>
            </div>
          </div>

          <div class="scope-field">
            <span class="scope-field__label">适用期型<em>*</em></span>
            <div class="scope-field__ctrl">
              <ElSelect
                v-if="isCampCourse"
                v-model="campTermPick"
                placeholder="请选择全部或任一期型"
                class="field-control"
                :disabled="scopeLocked"
                :teleported="true"
                placement="bottom-start"
                popper-class="intelli-sop-template-select-popper"
              >
                <ElOption label="全部" value="全部" />
                <ElOption v-for="t in termTypeOptions" :key="t" :label="t" :value="t" />
              </ElSelect>
              <ElSelect
                v-else
                v-model="nonCampTermType"
                placeholder="请选择"
                class="field-control"
                :disabled="scopeLocked"
                :teleported="true"
                placement="bottom-start"
                popper-class="intelli-sop-template-select-popper"
              >
                <ElOption v-for="t in termTypeOptions" :key="t" :label="t" :value="t" />
              </ElSelect>
            </div>
          </div>

          <div class="scope-field">
            <span class="scope-field__label">期次状态<em>*</em></span>
            <div class="scope-field__ctrl">
              <ElSelect
                v-model="termCompletedStateModel"
                class="field-control field-control--narrow"
                :disabled="scopeLocked"
                :teleported="true"
                placement="bottom-start"
                popper-class="intelli-sop-template-select-popper"
                @change="onTermCompletedStateChange"
              >
                <ElOption
                  v-for="opt in SOP_TERM_COMPLETED_STATE_OPTIONS"
                  :key="opt.value"
                  :label="opt.label"
                  :value="opt.value"
                />
              </ElSelect>
              <span class="scope-field__inline-hint">{{ termCompletedStateHint }}</span>
            </div>
          </div>

          <div class="scope-field">
            <span class="scope-field__label">期次范围<em>*</em></span>
            <div class="scope-field__ctrl scope-field__ctrl--stack">
              <ElRadioGroup
                v-model="draftScope.termScopeMode"
                :disabled="readonly"
                @change="onTermScopeModeChange"
              >
                <ElRadio value="all">全部期次</ElRadio>
                <ElRadio value="specified">指定期次</ElRadio>
              </ElRadioGroup>
              <ElSelect
                v-if="draftScope.termScopeMode === 'specified'"
                v-model="draftScope.termIds"
                multiple
                collapse-tags
                collapse-tags-tooltip
                placeholder="请选择期次名称（可多选）"
                class="field-control"
                :disabled="readonly"
                :teleported="true"
                placement="bottom-start"
                popper-class="intelli-sop-template-select-popper"
                @change="onTermIdsChange"
              >
                <ElOption v-for="t in templateTermOptions" :key="t.id" :label="t.label" :value="t.id" />
              </ElSelect>
            </div>
          </div>
        </div>
      </section>

      <div class="scope-and"><span class="scope-and__text">且</span></div>

      <!-- ② 业务员筛选 -->
      <section class="scope-block">
        <header class="scope-block__head">
          <span class="scope-block__no">2</span>
          <span class="scope-block__title">业务员筛选</span>
          <span class="scope-block__desc">限定由哪些部门、哪种性别的业务员负责的客户</span>
          <span class="scope-block__logic">块内「且」</span>
        </header>

        <div class="scope-block__body">
          <div class="scope-field">
            <span class="scope-field__label">
              适用部门<em>*</em>
              <ElTooltip placement="top" :show-after="200">
                <template #content>
                  <span class="tooltip-pre"
                    >客户范围：适用部门下对应性别的员工负责的客户，并且满足客户条件筛选的客户。所选部门及上级部门领导可在列表中看到本模板。</span
                  >
                </template>
                <ElIcon class="scope-field__help" :size="14"><QuestionFilled /></ElIcon>
              </ElTooltip>
            </span>
            <div class="scope-field__ctrl">
              <DeptTreePicker
                v-model="scopeDeptIdsModel"
                class="field-control"
                :data="intelliSopDeptTree"
                value-field="id"
                coverage-mode
                show-self-node
                :disabled="readonly"
                placeholder="请选择适用部门（选上级含下级，新增下级自动纳入）"
              />
            </div>
          </div>

          <div class="scope-field">
            <span class="scope-field__label">员工性别</span>
            <div class="scope-field__ctrl">
              <ElSelect
                v-model="employeeGenderModel"
                clearable
                placeholder="选填"
                class="field-control field-control--narrow"
                :disabled="readonly"
                :teleported="true"
                placement="bottom-start"
                popper-class="intelli-sop-template-select-popper"
              >
                <ElOption label="男" value="male" />
                <ElOption label="女" value="female" />
              </ElSelect>
            </div>
          </div>
        </div>
      </section>

      <div class="scope-and"><span class="scope-and__text">且</span></div>

      <!-- ③ 客户筛选 -->
      <section class="scope-block">
        <header class="scope-block__head">
          <span class="scope-block__no">3</span>
          <span class="scope-block__title">客户筛选</span>
          <span class="scope-block__desc">在期次与业务员范围内，再按客户条件圈选（选填）</span>
          <ElTooltip placement="top" :show-after="200">
            <template #content>
              <span class="tooltip-pre">{{ audienceExcludeHelp }}</span>
            </template>
            <ElIcon class="scope-block__help" :size="15"><QuestionFilled /></ElIcon>
          </ElTooltip>
        </header>

        <div class="scope-block__body scope-block__body--builder" :class="{ 'is-readonly': readonly }">
          <SopAudienceConditionBuilder
            ref="builderRef"
            :groups="draftAudience.conditionGroups"
            :variant="'include'"
            :require-condition="false"
            max-height="360px"
          />
        </div>
      </section>
    </div>

    <template #footer>
      <ElButton @click="visible = false">{{ readonly ? '关闭' : '取消' }}</ElButton>
      <ElButton v-if="!readonly" type="primary" @click="confirm">确定</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  defineOptions({ name: 'SopScopeConditionDialog' })

  import { computed, ref, watch } from 'vue'
  import { QuestionFilled } from '@element-plus/icons-vue'
  import { INTELLI_SOP_DEPT_TREE } from '@/constants/intelligent-sop-dept-tree'
  import {
    formatTermTypesLabel,
    normalizeTemplateScope,
    SOP_TERM_COMPLETED_STATE_OPTIONS,
    SOP_TEMPLATE_COURSE_TYPES,
    SOP_TEMPLATE_TERM_OPTIONS,
    SOP_TEMPLATE_TERM_TYPES_BY_COURSE,
    termCompletedStateToYesNo,
    termOptionMatchesTermTypes,
    yesNoToTermCompletedState
  } from '@/constants/intelligent-sop-template-scope'
  import { isCampCourseType } from '@/constants/intelligent-sop-plan-start'
  import {
    formatAudienceSummary,
    mockEstimateReach,
    normalizeAudienceConfig,
    SOP_AUDIENCE_EXCLUDE_HELP
  } from '@/constants/sop-audience-filter'
  import type {
    SopAudienceConfig,
    SopTemplateScope,
    SopTermCompletedState
  } from '@/types/intelligent-sop'
  import DeptTreePicker from '@/views/mini-program-ops/components/DeptTreePicker.vue'
  import SopAudienceConditionBuilder from './SopAudienceConditionBuilder.vue'

  const props = withDefaults(
    defineProps<{
      modelValue: boolean
      /** 查看模式：只读 */
      readonly?: boolean
      /** 模板已产生任务 → 锁定「课程类型 / 适用期型 / 期次状态」 */
      lockScopeFields?: boolean
    }>(),
    { readonly: false, lockScopeFields: false }
  )

  const emit = defineEmits<{
    'update:modelValue': [boolean]
    confirm: [summary: string]
  }>()

  const scopeModel = defineModel<SopTemplateScope>('scope', { required: true })
  const audienceModel = defineModel<SopAudienceConfig>('audience', { required: true })

  const visible = computed({
    get: () => props.modelValue,
    set: (v) => emit('update:modelValue', v)
  })

  const builderRef = ref<InstanceType<typeof SopAudienceConditionBuilder> | null>(null)

  const SCOPE_LOCK_TIP = '该模板已产生任务，课程类型、适用期型、期次状态不可修改'
  const scopeLocked = computed(() => props.readonly || props.lockScopeFields)
  const scopeLockedTipVisible = computed(() => !props.readonly && props.lockScopeFields)

  const courseTypeOptions = [...SOP_TEMPLATE_COURSE_TYPES]
  const intelliSopDeptTree = INTELLI_SOP_DEPT_TREE
  const audienceExcludeHelp = SOP_AUDIENCE_EXCLUDE_HELP

  /** 草稿：打开时深拷贝，点「确定」才回写，取消即丢弃 */
  const draftScope = ref<SopTemplateScope>(normalizeTemplateScope(scopeModel.value))
  const draftAudience = ref<SopAudienceConfig>(normalizeAudienceConfig(audienceModel.value))

  watch(
    () => props.modelValue,
    (open) => {
      if (!open) return
      draftScope.value = normalizeTemplateScope(JSON.parse(JSON.stringify(scopeModel.value)))
      draftAudience.value = normalizeAudienceConfig(JSON.parse(JSON.stringify(audienceModel.value)))
    }
  )

  const termTypeOptions = computed(
    () => SOP_TEMPLATE_TERM_TYPES_BY_COURSE[draftScope.value.courseType] || []
  )
  const isCampCourse = computed(() => isCampCourseType(draftScope.value.courseType))

  const termCompletedStateModel = computed<SopTermCompletedState>({
    get: () =>
      draftScope.value.termCompletedState ||
      yesNoToTermCompletedState(draftScope.value.isCompletedTerm),
    set: (value) => {
      draftScope.value.termCompletedState = value
      draftScope.value.isCompletedTerm = termCompletedStateToYesNo(value)
    }
  })

  const termCompletedStateHint = computed(
    () =>
      SOP_TERM_COMPLETED_STATE_OPTIONS.find((o) => o.value === termCompletedStateModel.value)?.hint ||
      ''
  )

  const campTermPick = computed({
    get: () => {
      const allowed = termTypeOptions.value
      const selected = draftScope.value.termTypes || []
      if (!selected.length) return ''
      if (allowed.length && allowed.every((t) => selected.includes(t))) return '全部'
      return selected[0] || ''
    },
    set: (value: string) => {
      const allowed = termTypeOptions.value
      draftScope.value.termTypes = value === '全部' ? [...allowed] : value ? [value] : []
      onTermTypesChange()
    }
  })

  const nonCampTermType = computed({
    get: () => draftScope.value.termTypes[0] || draftScope.value.termType || '',
    set: (value: string) => {
      draftScope.value.termTypes = value ? [value] : []
      draftScope.value.termType = formatTermTypesLabel(draftScope.value.termTypes)
      applyScopeNormalize()
    }
  })

  const scopeDeptIdsModel = computed({
    get: () => draftScope.value.deptIds || [],
    set: (value: string[]) => {
      draftScope.value.deptIds = [...(value || [])]
      draftScope.value.scopeMode = 'department'
      applyScopeNormalize()
    }
  })

  const employeeGenderModel = computed({
    get: () => draftScope.value.employeeGender || '',
    set: (value: '' | 'male' | 'female') => {
      draftScope.value.employeeGender = value || ''
    }
  })

  const templateTermOptions = computed(() => {
    const { courseType, termTypes, termType } = draftScope.value
    const selected = termTypes?.length ? termTypes : termType ? [termType] : []
    return SOP_TEMPLATE_TERM_OPTIONS.filter((t) => {
      const hitCourse = t.label.includes(courseType)
      const hitTerm = termOptionMatchesTermTypes(t.label, selected)
      return hitCourse && hitTerm
    })
  })

  function applyScopeNormalize() {
    Object.assign(draftScope.value, normalizeTemplateScope(draftScope.value))
  }

  function onCourseTypeChange() {
    const allowed = SOP_TEMPLATE_TERM_TYPES_BY_COURSE[draftScope.value.courseType] || []
    draftScope.value.termTypes = draftScope.value.termTypes.filter((t) => allowed.includes(t))
    if (!draftScope.value.termTypes.length && allowed[0]) {
      draftScope.value.termTypes = [allowed[0]]
    }
    if (!isCampCourseType(draftScope.value.courseType)) {
      draftScope.value.termTypes = draftScope.value.termTypes.slice(0, 1)
    }
    draftScope.value.termType = formatTermTypesLabel(draftScope.value.termTypes)
    const allowedTermIds = new Set<string>(templateTermOptions.value.map((t) => t.id))
    draftScope.value.termIds = draftScope.value.termIds.filter((id) => allowedTermIds.has(id))
    applyScopeNormalize()
  }

  function onTermTypesChange() {
    draftScope.value.termType = formatTermTypesLabel(draftScope.value.termTypes || [])
    const allowed = new Set<string>(templateTermOptions.value.map((t) => t.id))
    draftScope.value.termIds = draftScope.value.termIds.filter((id) => allowed.has(id))
    applyScopeNormalize()
  }

  function onTermScopeModeChange() {
    if (draftScope.value.termScopeMode === 'all') draftScope.value.termIds = []
    applyScopeNormalize()
  }

  function onTermIdsChange() {
    draftScope.value.termIds = draftScope.value.termIds.filter((id) =>
      templateTermOptions.value.some((t) => t.id === id)
    )
    applyScopeNormalize()
  }

  function onTermCompletedStateChange() {
    draftScope.value.isCompletedTerm = termCompletedStateToYesNo(termCompletedStateModel.value)
  }

  function confirm() {
    const res = builderRef.value?.validate()
    if (!res?.ok) return
    draftAudience.value.conditionGroups = res.groups ?? []
    draftAudience.value.entity = 'customer'
    draftAudience.value.selectMode = 'condition'
    draftAudience.value.lostReach = 'skip'
    draftAudience.value.estimatedReach = mockEstimateReach(draftAudience.value)

    const normalizedScope = normalizeTemplateScope(draftScope.value)
    Object.assign(scopeModel.value, normalizedScope)
    Object.assign(audienceModel.value, draftAudience.value)

    emit('confirm', formatAudienceSummary(audienceModel.value))
    emit('update:modelValue', false)
  }
</script>

<style lang="scss" scoped>
  .scope-dialog {
    display: flex;
    flex-direction: column;
  }

  .scope-block {
    padding: 14px 16px;
    background: var(--el-fill-color-blank);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 10px;
  }

  .scope-block__head {
    display: flex;
    gap: 8px;
    align-items: center;
    margin-bottom: 12px;
  }

  .scope-block__no {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    font-size: 12px;
    font-weight: 600;
    color: #fff;
    background: var(--el-color-primary);
    border-radius: 50%;
  }

  .scope-block__title {
    font-size: 14px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }

  .scope-block__desc {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .scope-block__logic {
    margin-left: auto;
    padding: 1px 8px;
    font-size: 12px;
    color: var(--el-color-primary);
    background: var(--el-color-primary-light-9);
    border-radius: 10px;
  }

  .scope-block__help {
    color: var(--el-text-color-secondary);
    cursor: help;
  }

  .scope-block__body {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .scope-field {
    display: flex;
    gap: 12px;
    align-items: flex-start;
  }

  .scope-field__label {
    display: inline-flex;
    flex-shrink: 0;
    gap: 4px;
    align-items: center;
    justify-content: flex-end;
    width: 96px;
    padding-top: 6px;
    font-size: 13px;
    line-height: 20px;
    color: var(--el-text-color-regular);
    text-align: right;

    em {
      font-style: normal;
      color: var(--el-color-danger);
    }
  }

  .scope-field__help {
    color: var(--el-text-color-secondary);
    cursor: help;
  }

  .scope-field__ctrl {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    align-items: center;
    flex: 1;
    min-width: 0;
  }

  .scope-field__ctrl--stack {
    flex-direction: column;
    align-items: flex-start;
  }

  .scope-field__inline-hint {
    flex: 1;
    min-width: 0;
    font-size: 12px;
    line-height: 1.5;
    color: var(--el-text-color-secondary);
  }

  .field-control {
    width: 100%;
    max-width: 420px;
  }

  .field-control--narrow {
    max-width: 180px;
  }

  .scope-and {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 6px 0;

    &__text {
      padding: 2px 14px;
      font-size: 13px;
      font-weight: 600;
      color: var(--el-color-primary);
      background: var(--el-color-primary-light-9);
      border-radius: 12px;
    }
  }

  .scope-lock-alert {
    margin: 0 0 12px;
    padding: 6px 12px;

    :deep(.el-alert__title) {
      font-size: 13px;
      font-weight: 600;
    }

    :deep(.el-alert__description) {
      margin-top: 2px;
      font-size: 12px;
    }
  }

  .scope-block__body--builder {
    padding: 12px;
    background: var(--el-fill-color-lighter);
    border-radius: 8px;
  }

  .scope-block__body--builder.is-readonly {
    pointer-events: none;
    opacity: 0.92;
  }

  .tooltip-pre {
    white-space: pre-line;
  }
</style>

<style lang="scss">
  .scope-condition-dialog {
    max-width: 96vw;
  }
</style>
