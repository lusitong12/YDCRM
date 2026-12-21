import { computed, type Ref } from 'vue'
import { selectMinWidthByLabels } from '@/utils/el-select-min-width'
import {
  execModeToBaseAnchor,
  isCampCourseType,
  normalizePlanStartExecMode,
  normalizePlanStartOffsetDays,
  normalizeTriggerTagGroups,
  SOP_PLAN_START_INBOUND_OPTIONS,
  syncTemplatePlanStartHint
} from '@/constants/intelligent-sop-plan-start'
import type { SopPlanStartExecMode, SopTemplateBasicInfoModel } from '@/types/intelligent-sop'

const MODE_SAME = '此刻'
const MODE_AFTER = '后'

/** 完期=是时仅允许这三种触发条件 */
const COMPLETED_TERM_MODE_OPTIONS: { value: SopPlanStartExecMode; label: string }[] = [
  { value: 'immediate', label: '立即执行' },
  { value: 'datetime', label: '定时执行' },
  { value: 'tag_trigger', label: '标签触发' }
]
const COMPLETED_TERM_MODE_SET = new Set<string>(COMPLETED_TERM_MODE_OPTIONS.map((o) => o.value))

export function useSopBasicInfoPlanStart(
  form: Ref<SopTemplateBasicInfoModel>,
  enableTagTrigger: Ref<boolean>
) {
  const isCampCourse = computed(() => isCampCourseType(form.value.scope.courseType))
  const isCompletedTerm = computed(() => form.value.scope.isCompletedTerm === 'yes')

  /** 完期=是时把不在白名单里的触发条件收敛为立即执行 */
  function normalizeModeForCompletedTerm(mode: SopPlanStartExecMode): SopPlanStartExecMode {
    if (isCompletedTerm.value && !COMPLETED_TERM_MODE_SET.has(mode)) return 'immediate'
    return mode
  }

  const planStartExecModeOptions = computed(() => {
    if (isCompletedTerm.value) return COMPLETED_TERM_MODE_OPTIONS
    const base: { value: SopPlanStartExecMode; label: string }[] = [
      { value: 'immediate', label: '立即执行' },
      { value: 'datetime', label: '定时执行' }
    ]
    if (enableTagTrigger.value) {
      base.push({ value: 'tag_trigger', label: '标签触发' })
    }
    if (isCampCourse.value) {
      return [...base, ...SOP_PLAN_START_INBOUND_OPTIONS]
    }
    return [...base, { value: 'class_open' as const, label: '开班时间' }]
  })

  const planStartExecModeSelectStyle = computed(() =>
    selectMinWidthByLabels(planStartExecModeOptions.value.map((o) => o.label))
  )
  const planStartModeSelectStyle = computed(() => selectMinWidthByLabels([MODE_SAME, MODE_AFTER]))

  const planStartExecMode = computed({
    get: () =>
      normalizeModeForCompletedTerm(
        normalizePlanStartExecMode(
          form.value.planStartExecMode,
          form.value.scope.courseType,
          form.value.planStartBaseAnchor,
          enableTagTrigger.value
        )
      ),
    set: (mode: SopPlanStartExecMode) => {
      form.value.planStartExecMode = normalizeModeForCompletedTerm(
        normalizePlanStartExecMode(
          mode,
          form.value.scope.courseType,
          form.value.planStartBaseAnchor,
          enableTagTrigger.value
        )
      )
      form.value.planStartBaseAnchor = execModeToBaseAnchor(
        form.value.planStartExecMode,
        form.value.scope.courseType,
        enableTagTrigger.value
      )
      syncPlanStartHint()
    }
  })

  /** 编辑态保留空条件组；完整去空仅在保存归一时做 */
  const triggerTagGroupsModel = computed({
    get: () => {
      const raw = form.value.triggerTagGroups
      if (raw?.length) return raw.map((g) => [...(g || [])])
      const legacy = (form.value.triggerTags || [])
        .map((t) => String(t || '').trim())
        .filter(Boolean)
      return legacy.length ? [legacy] : [[]]
    },
    set: (groups: string[][]) => {
      form.value.triggerTagGroups = groups.map((g) => [...g])
      form.value.triggerTags = undefined
      syncPlanStartHint()
    }
  })

  const isRelativePlanStart = computed(() => {
    const mode = planStartExecMode.value
    return mode === 'inbound_start' || mode === 'inbound_end' || mode === 'class_open'
  })

  const planStartMode = computed<'same' | 'after'>({
    get: () => (form.value.planStartOffsetDays > 0 ? 'after' : 'same'),
    set: (mode) => {
      if (mode === 'same') {
        form.value.planStartOffsetDays = 0
      } else if (form.value.planStartOffsetDays <= 0) {
        form.value.planStartOffsetDays = 1
      }
    }
  })

  function syncPlanStartHint() {
    form.value.plannedStartHint = syncTemplatePlanStartHint(
      form.value.scope.courseType,
      form.value.planStartOffsetDays,
      form.value.planStartBaseAnchor,
      form.value.planStartExecMode,
      form.value.planStartDatetime,
      form.value.triggerTags,
      enableTagTrigger.value,
      form.value.triggerTagGroups
    )
  }

  function normalizePlanStart() {
    form.value.planStartExecMode = normalizeModeForCompletedTerm(
      normalizePlanStartExecMode(
        form.value.planStartExecMode,
        form.value.scope.courseType,
        form.value.planStartBaseAnchor,
        enableTagTrigger.value
      )
    )
    form.value.planStartBaseAnchor = execModeToBaseAnchor(
      form.value.planStartExecMode,
      form.value.scope.courseType,
      enableTagTrigger.value
    )
    if (isRelativePlanStart.value) {
      form.value.planStartOffsetDays = normalizePlanStartOffsetDays(
        form.value.scope.courseType,
        form.value.planStartOffsetDays,
        form.value.plannedStartHint
      )
    } else {
      form.value.planStartOffsetDays = 0
    }
    if (form.value.planStartExecMode !== 'tag_trigger') {
      form.value.triggerTagGroups = []
      form.value.triggerTags = undefined
    } else {
      form.value.triggerTagGroups = normalizeTriggerTagGroups(
        form.value.triggerTagGroups,
        form.value.triggerTags
      )
      form.value.triggerTags = undefined
    }
    syncPlanStartHint()
  }

  function onPlanStartExecModeChange() {
    form.value.planStartBaseAnchor = execModeToBaseAnchor(
      form.value.planStartExecMode || 'inbound_start',
      form.value.scope.courseType,
      enableTagTrigger.value
    )
    if (!isRelativePlanStart.value) {
      form.value.planStartOffsetDays = 0
    } else if (planStartMode.value === 'same') {
      form.value.planStartOffsetDays = 0
    }
    if (planStartExecMode.value !== 'tag_trigger') {
      form.value.triggerTagGroups = []
      form.value.triggerTags = undefined
    } else if (!form.value.triggerTagGroups?.length) {
      form.value.triggerTagGroups = normalizeTriggerTagGroups(
        form.value.triggerTagGroups,
        form.value.triggerTags
      )
    }
    syncPlanStartHint()
  }

  return {
    planStartModeSameShort: MODE_SAME,
    planStartModeAfterShort: MODE_AFTER,
    isCompletedTerm,
    normalizeModeForCompletedTerm,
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
  }
}
