<template>
  <div class="condition-builder">
    <aside class="metric-pane">
      <ElScrollbar :max-height="maxHeight">
        <div v-for="group in catalog" :key="group.category" class="metric-group">
          <p class="metric-group__title">{{ group.label }}</p>
          <div v-for="m in group.metrics" :key="m.field" class="metric-item">
            <button type="button" class="metric-item__add" @click="addMetric(m.field)">
              <span class="metric-item__label">{{ m.label }}</span>
              <span class="metric-item__plus">+</span>
            </button>
            <ElTooltip placement="right" :show-after="200">
              <template #content>
                <span class="metric-tip">{{ m.description }}</span>
              </template>
              <button type="button" class="metric-item__help" aria-label="指标说明" @click.stop>
                <ElIcon :size="14"><QuestionFilled /></ElIcon>
              </button>
            </ElTooltip>
          </div>
        </div>
      </ElScrollbar>
    </aside>

    <section class="builder-pane">
      <ElScrollbar :max-height="maxHeight">
        <div
          v-for="(group, gi) in draft"
          :key="group.id"
          class="cond-group"
          :class="{ 'cond-group--active': gi === activeGroupIndex }"
          @click="activeGroupIndex = gi"
        >
          <div class="cond-group__head">
            <span class="cond-group__title">条件组{{ gi + 1 }}</span>
            <ElButton link type="danger" :disabled="draft.length <= 1" @click="removeGroup(gi)">
              删除
            </ElButton>
          </div>

          <template v-for="(row, ci) in group.conditions" :key="row.id">
            <button
              v-if="ci > 0"
              type="button"
              class="logic-chip"
              :class="rowLogicClass(group.conditions[ci - 1])"
              @click="toggleLogic(group.conditions[ci - 1])"
            >
              {{ rowLogicLabel(group.conditions[ci - 1]) }}
            </button>

            <div class="cond-card">
              <div class="cond-card__head">
                <span class="cond-card__name">
                  {{ audienceFieldLabel(row.field) }}
                  <ElTooltip v-if="metricDescription(row.field)" placement="top" :show-after="200">
                    <template #content>
                      <span class="metric-tip">{{ metricDescription(row.field) }}</span>
                    </template>
                    <ElIcon class="cond-card__help" :size="14"><QuestionFilled /></ElIcon>
                  </ElTooltip>
                </span>
                <ElButton link type="primary" @click="removeRow(gi, ci)">移除</ElButton>
              </div>

              <div class="cond-card__body">
                <SopAudienceConditionRowExtras :row="row" />
              </div>
            </div>
          </template>

          <p v-if="!group.conditions.length" class="empty-hint">从左侧点击指标添加条件</p>
        </div>

        <ElButton class="add-group" @click="addGroup">+ 条件组</ElButton>
      </ElScrollbar>
    </section>
  </div>
</template>

<script setup lang="ts">
  defineOptions({ name: 'SopAudienceConditionBuilder' })

  import { computed, ref, watch } from 'vue'
  import { ElMessage } from 'element-plus'
  import { QuestionFilled } from '@element-plus/icons-vue'
  import {
    audienceFieldLabel,
    createAudienceRowByField,
    ensureConditionGroups,
    ensureMultiValueKeywords,
    findTaskAudienceBaselineDuplicate,
    formatConditionLabel,
    isAudienceRowFilled,
    normalizeYesNoAudienceValue
  } from '@/constants/sop-audience-filter'
  import {
    audienceMetricDescription,
    defaultYesNoAudienceValue,
    isClassroomReplyField,
    isDateCompareField,
    isDmReplyField,
    isMultiValueAudienceField,
    isRecentWindowField,
    isStageLessonField,
    isYesNoAudienceField,
    isUnpaidCategoryField,
    metricsByCategory,
    normalizeAudienceField,
    SOP_AUDIENCE_METRICS
  } from '@/constants/sop-audience-metrics'
  import { isUnpaidCategoryLeaf } from '@/constants/sop-audience-unpaid-category'
  import { defaultRecentWindow, isRecentWindowFilled } from '@/constants/sop-audience-window'
  import type { SopAudienceConditionGroup, SopAudienceFilterRow } from '@/types/intelligent-sop'
  import SopAudienceConditionRowExtras from './SopAudienceConditionRowExtras.vue'

  const props = withDefaults(
    defineProps<{
      /** 初始条件组（打开时深拷贝为内部草稿） */
      groups?: SopAudienceConditionGroup[]
      /** 本任务追加时禁止与模板客群重复的条件 */
      forbidDuplicateBaseline?: SopAudienceConditionGroup[]
      /** include=圈选；exclude=排除（指标库不同） */
      variant?: 'include' | 'exclude'
      /** 是否强制至少一条完整客户条件；圈选条件设置里客户筛选为选填，传 false */
      requireCondition?: boolean
      /** 左右两栏滚动区最大高度 */
      maxHeight?: string
    }>(),
    {
      variant: 'include',
      requireCondition: true,
      maxHeight: '520px'
    }
  )

  const catalog = computed(() => metricsByCategory(SOP_AUDIENCE_METRICS))
  const draft = ref<SopAudienceConditionGroup[]>([])
  const activeGroupIndex = ref(0)
  const metricDescription = audienceMetricDescription

  function prepareRow(row: SopAudienceFilterRow) {
    row.field = normalizeAudienceField(row.field)
    if (!row.keywords) row.keywords = []
    if (isStageLessonField(row.field)) {
      row.stage = row.stage || '种草期'
      row.lessonNo = row.lessonNo || 1
    }
    if (isRecentWindowField(row.field) && !row.recentWindow) {
      row.recentWindow = defaultRecentWindow()
    }
    if (row.field === 'ai_behavior_capture' && !row.aiAction) {
      row.aiAction = '同意看回放'
    }
    if (row.field === 'call_duration' && !row.callDurationMode) {
      row.callDurationMode = 'compare'
      row.durationMinutes = row.durationMinutes || 5
      row.value = String(row.durationMinutes)
      row.operator = row.operator || 'gte'
    }
    if (isYesNoAudienceField(row.field)) {
      row.operator = 'eq'
      row.value = normalizeYesNoAudienceValue(row.field, row.value) || defaultYesNoAudienceValue(row.field)
    }
    if (row.field === 'tags' && row.operator !== 'contains' && row.operator !== 'not_contains') {
      row.operator = 'contains'
    }
    if (isDateCompareField(row.field)) {
      if (row.operator === 'between') {
        row.dateRange = row.dateRange?.length === 2 ? row.dateRange : ['', '']
        row.value = `${row.dateRange[0]}~${row.dateRange[1]}`
      } else {
        row.dateValue = row.dateValue ?? ''
        row.value = row.dateValue
      }
    }
    if (isMultiValueAudienceField(row.field)) {
      ensureMultiValueKeywords(row)
    }
  }

  function initDraft() {
    const source = props.groups?.length ? props.groups : ensureConditionGroups()
    draft.value = ensureConditionGroups({ conditionGroups: source })
    draft.value.forEach((g) => g.conditions.forEach(prepareRow))
    activeGroupIndex.value = 0
  }

  watch(() => props.groups, initDraft, { immediate: true })

  function rowLogicLabel(prev: SopAudienceFilterRow) {
    return prev.logicAfter === 'and' ? '且' : '或'
  }

  function rowLogicClass(prev: SopAudienceFilterRow) {
    return prev.logicAfter === 'and' ? 'logic-chip--and' : 'logic-chip--or'
  }

  function toggleLogic(prev: SopAudienceFilterRow) {
    prev.logicAfter = prev.logicAfter === 'and' ? 'or' : 'and'
  }

  function addMetric(field: string) {
    if (!draft.value.length) {
      draft.value = [{ id: `g-${Date.now()}`, conditions: [] }]
    }
    let gi = activeGroupIndex.value
    if (gi < 0 || gi >= draft.value.length) gi = draft.value.length - 1
    activeGroupIndex.value = gi
    const row = createAudienceRowByField(field)
    draft.value[gi].conditions.push(row)
  }

  function removeRow(gi: number, ci: number) {
    draft.value[gi].conditions.splice(ci, 1)
  }

  function removeGroup(gi: number) {
    if (draft.value.length <= 1) return
    draft.value.splice(gi, 1)
    if (activeGroupIndex.value >= draft.value.length) {
      activeGroupIndex.value = draft.value.length - 1
    }
  }

  function addGroup() {
    draft.value.push({ id: `g-${Date.now()}`, conditions: [] })
    activeGroupIndex.value = draft.value.length - 1
  }

  /**
   * 校验并返回归一化后的条件组。
   * ok=false 表示校验未通过（已给出提示），调用方应保持弹窗打开。
   */
  function validate(): { ok: boolean; groups?: SopAudienceConditionGroup[] } {
    const hasFilled = draft.value.some((g) => g.conditions.some(isAudienceRowFilled))
    if (!hasFilled) {
      if (!props.requireCondition) {
        return { ok: true, groups: ensureConditionGroups({ conditionGroups: [] }) }
      }
      ElMessage.warning('请至少配置一条完整客户条件')
      return { ok: false }
    }
    for (const g of draft.value) {
      for (const row of g.conditions) {
        if (!row.field) continue
        prepareRow(row)
        const label = audienceFieldLabel(row.field)
        if (isClassroomReplyField(row.field)) {
          if (!row.stage || !row.lessonNo) {
            ElMessage.warning(`${label}请选择阶段与节课`)
            return { ok: false }
          }
          if (row.value === '已回复' && !(row.keywords?.length ?? 0)) {
            ElMessage.warning(`${label}已回复时请至少添加一个关键字`)
            return { ok: false }
          }
        }
        if (isDmReplyField(row.field)) {
          if (!(row.keywords?.length ?? 0)) {
            ElMessage.warning(`${label}请至少添加一个关键字`)
            return { ok: false }
          }
          if (!isRecentWindowFilled(row.recentWindow)) {
            ElMessage.warning(`${label}请配置最近时间范围`)
            return { ok: false }
          }
        }
        if (row.field === 'ai_behavior_capture') {
          if (!row.aiAction) {
            ElMessage.warning('AI行为捕捉请选择行为动作')
            return { ok: false }
          }
          if (!isRecentWindowFilled(row.recentWindow)) {
            ElMessage.warning('AI行为捕捉请配置最近时间范围')
            return { ok: false }
          }
        }
        if (row.field === 'homework_status') {
          if (!row.stage || !row.lessonNo) {
            ElMessage.warning('作业情况请选择阶段与节课')
            return { ok: false }
          }
          if (row.value === '做作业' && !row.homeworkCorrect) {
            ElMessage.warning('作业情况请选择正确或不正确')
            return { ok: false }
          }
        }
        if (
          (row.field === 'booking_status' || row.field === 'watch_status') &&
          (!row.stage || !row.lessonNo)
        ) {
          ElMessage.warning(`${label}请选择课程阶段与节课`)
          return { ok: false }
        }
        if (row.field === 'call_duration') {
          if (!isRecentWindowFilled(row.recentWindow)) {
            ElMessage.warning('通话时长请配置抓取时间范围')
            return { ok: false }
          }
          if (row.operator === 'between' || row.callDurationMode === 'range') {
            const min = row.durationMin ?? 0
            const max = row.durationMax ?? 0
            if (min <= 0 || max < min) {
              ElMessage.warning('通话时长区间请填写有效的最小～最大分钟')
              return { ok: false }
            }
          } else if (!(row.durationMinutes && row.durationMinutes > 0)) {
            ElMessage.warning('通话时长请填写分钟数')
            return { ok: false }
          }
        }
        if (isUnpaidCategoryField(row.field)) {
          const leaves = row.keywords ?? []
          if (!leaves.length || leaves.some((v) => !isUnpaidCategoryLeaf(v))) {
            ElMessage.warning('未付款类别请选择末级选项')
            return { ok: false }
          }
        }
        if (isDateCompareField(row.field)) {
          if (row.operator === 'between') {
            const [start, end] = row.dateRange ?? []
            if (!start || !end) {
              ElMessage.warning(`${label}请选择开始和结束日期`)
              return { ok: false }
            }
            if (start > end) {
              ElMessage.warning(`${label}的开始日期不能晚于结束日期`)
              return { ok: false }
            }
          } else if (!(row.dateValue ?? '').trim()) {
            ElMessage.warning(`${label}请选择日期`)
            return { ok: false }
          }
        }
        if (
          isMultiValueAudienceField(row.field) &&
          !isUnpaidCategoryField(row.field) &&
          !(row.keywords?.length ?? 0)
        ) {
          ElMessage.warning(`${label}请至少选择一个取值`)
          return { ok: false }
        }
      }
    }
    const cleaned = draft.value
      .map((g) => ({
        id: g.id,
        conditions: g.conditions.filter(isAudienceRowFilled)
      }))
      .filter((g) => g.conditions.length)
    if (!cleaned.length) {
      if (!props.requireCondition) {
        return { ok: true, groups: ensureConditionGroups({ conditionGroups: [] }) }
      }
      ElMessage.warning('请至少保留一个条件组')
      return { ok: false }
    }
    if (props.forbidDuplicateBaseline?.length) {
      const dup = findTaskAudienceBaselineDuplicate(cleaned, props.forbidDuplicateBaseline)
      if (dup) {
        ElMessage.warning(`不可与模板客群重复：${formatConditionLabel(dup)}`)
        return { ok: false }
      }
    }
    return { ok: true, groups: ensureConditionGroups({ conditionGroups: cleaned }) }
  }

  defineExpose({ validate })
</script>

<style lang="scss" scoped>
  .condition-builder {
    display: grid;
    grid-template-columns: 240px 1fr;
    gap: 12px;
    min-height: 480px;
  }

  .metric-pane {
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 8px;
    background: var(--el-fill-color-blank);
  }

  .metric-group {
    padding: 10px 8px 4px;
  }

  .metric-group__title {
    margin: 0 8px 6px;
    font-size: 13px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }

  .metric-item {
    display: flex;
    gap: 2px;
    align-items: center;
    width: 100%;
    margin-bottom: 4px;
  }

  .metric-item__add {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: space-between;
    min-width: 0;
    padding: 8px 6px 8px 10px;
    font-size: 13px;
    color: var(--el-text-color-regular);
    text-align: left;
    cursor: pointer;
    background: transparent;
    border: none;
    border-radius: 6px;

    &:hover {
      color: var(--el-color-primary);
      background: var(--el-color-primary-light-9);
    }
  }

  .metric-item__label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .metric-item__plus {
    flex-shrink: 0;
    margin-left: 6px;
    font-size: 16px;
    color: var(--el-color-primary);
  }

  .metric-item__help {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    padding: 0;
    color: var(--el-text-color-secondary);
    cursor: help;
    background: transparent;
    border: none;
    border-radius: 4px;

    &:hover {
      color: var(--el-color-primary);
      background: var(--el-fill-color-light);
    }
  }

  .metric-tip {
    display: inline-block;
    max-width: 280px;
    line-height: 1.5;
    word-break: break-word;
  }

  .builder-pane {
    padding: 0 4px;
  }

  .cond-group {
    margin-bottom: 14px;
    padding: 12px;
    cursor: pointer;
    border: 1px solid var(--el-color-primary-light-5);
    border-radius: 8px;
    background: var(--el-bg-color);
  }

  .cond-group--active {
    box-shadow: 0 0 0 1px var(--el-color-primary-light-3);
  }

  .cond-group__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
  }

  .cond-group__title {
    font-weight: 600;
  }

  .logic-chip {
    display: block;
    margin: 8px auto;
    padding: 2px 14px;
    font-size: 13px;
    cursor: pointer;
    border: none;
    border-radius: 4px;
  }

  .logic-chip--or {
    color: #8a5a00;
    background: #f7d27c;
  }

  .logic-chip--and {
    color: #0b5;
    background: #c6f0d8;
  }

  .cond-card {
    padding: 10px 12px;
    background: var(--el-fill-color-blank);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 8px;
  }

  .cond-card__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
  }

  .cond-card__name {
    display: inline-flex;
    gap: 4px;
    align-items: center;
    font-weight: 600;
  }

  .cond-card__help {
    color: var(--el-text-color-secondary);
    cursor: help;
    outline: none;

    &:hover {
      color: var(--el-color-primary);
    }
  }

  .cond-card__body {
    min-width: 0;
  }

  .empty-hint {
    margin: 8px 0 0;
    font-size: 13px;
    color: var(--el-text-color-secondary);
  }

  .add-group {
    width: 100%;
    margin-top: 4px;
    border-style: dashed;
  }
</style>
