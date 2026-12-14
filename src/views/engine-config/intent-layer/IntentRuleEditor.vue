<template>
  <div class="rule-block">
    <div class="rule-card">
      <div class="rule-card__title">{{ metricLabel(rule.metricKey) }}</div>

      <div v-if="needsStageLessonRef(rule.metricKey)" class="rule-assoc">
        <span class="assoc-label">一级阶段</span>
        <ElSelect
          :model-value="rule.stageLessonRef"
          filterable
          placeholder="如：种草期第1天课"
          class="assoc-select"
          @update:model-value="emitPatch({ stageLessonRef: $event || undefined })"
        >
          <ElOption
            v-for="opt in PRIMARY_STAGE_LESSON_OPTIONS"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
          />
        </ElSelect>
      </div>

      <template v-if="isVolcanoMetric(rule.metricKey)">
        <div class="rule-assoc volcano-row">
          <span class="assoc-label">火山问卷</span>
          <ElSelect
            :model-value="rule.volcanoQuestionnaireId"
            filterable
            placeholder="问卷"
            class="assoc-select"
            @update:model-value="onVolcanoQuestionnaire"
          >
            <ElOption
              v-for="q in VOLCANO_QUESTIONNAIRES"
              :key="q.id"
              :label="q.name"
              :value="q.id"
            />
          </ElSelect>
          <ElSelect
            :model-value="rule.volcanoQuestionId"
            filterable
            placeholder="题目"
            class="assoc-select"
            :disabled="!rule.volcanoQuestionnaireId"
            @update:model-value="onVolcanoQuestion"
          >
            <ElOption
              v-for="q in volcanoQuestions"
              :key="q.id"
              :label="q.title"
              :value="q.id"
            />
          </ElSelect>
          <ElSelect
            :model-value="rule.volcanoOptionId"
            filterable
            placeholder="选项"
            class="assoc-select"
            :disabled="!rule.volcanoQuestionId"
            @update:model-value="onVolcanoOption"
          >
            <ElOption
              v-for="o in volcanoOptions"
              :key="o.id"
              :label="o.label"
              :value="o.id"
            />
          </ElSelect>
        </div>
      </template>

      <div v-if="!isVolcanoMetric(rule.metricKey)" class="rule-row">
        <ElSelect v-model="rule.operator" style="width: 100px">
          <ElOption
            v-for="op in operatorsForMetric(rule.metricKey)"
            :key="op.value"
            :label="op.label"
            :value="op.value"
          />
        </ElSelect>

        <template v-if="rule.metricKey === 'aiCapture'">
          <ElSelect
            v-model="rule.value"
            multiple
            filterable
            collapse-tags
            collapse-tags-tooltip
            placeholder="选择行为"
            style="flex: 1"
          >
            <ElOption v-for="a in aiActions" :key="a" :label="a" :value="a" />
          </ElSelect>
        </template>
        <ElSelect
          v-else-if="rule.metricKey === 'bookingDays'"
          v-model="rule.value"
          multiple
          collapse-tags
          style="flex: 1"
        >
          <ElOption v-for="d in BOOKING_DAY_OPTIONS" :key="d" :label="`第${d}天`" :value="d" />
        </ElSelect>
        <ElSelect
          v-else-if="rule.metricKey === 'bookingStatus'"
          v-model="rule.value"
          style="flex: 1"
        >
          <ElOption v-for="a in BOOKING_STATUS_ACTIONS" :key="a" :label="a" :value="a" />
        </ElSelect>
        <ElSelect
          v-else-if="rule.metricKey === 'unpaidCategory'"
          v-model="rule.value"
          style="flex: 1"
        >
          <ElOption v-for="a in UNPAID_CATEGORY_OPTIONS" :key="a" :label="a" :value="a" />
        </ElSelect>
        <ElSelect
          v-else-if="rule.metricKey === 'fundAmount'"
          v-model="rule.value"
          style="width: 140px"
        >
          <ElOption v-for="lv in FUND_AMOUNT_LEVELS" :key="lv" :label="lv" :value="lv" />
        </ElSelect>
        <ElSelect v-else-if="isYesNoMetric(rule.metricKey)" v-model="rule.value" style="width: 120px">
          <ElOption label="是" value="yes" />
          <ElOption label="否" value="no" />
        </ElSelect>
        <ElInputNumber
          v-else
          :model-value="ruleNumberValue(rule)"
          :min="0"
          :controls="false"
          style="width: 120px"
          @update:model-value="(v) => setRuleNumberValue(rule, v)"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import type { IntentRuleRow } from '@/types/sales-intent'
  import {
    BOOKING_DAY_OPTIONS,
    BOOKING_STATUS_ACTIONS,
    FUND_AMOUNT_LEVELS,
    UNPAID_CATEGORY_OPTIONS,
    isVolcanoMetric,
    isYesNoMetric,
    metricLabel,
    needsStageLessonRef,
    operatorsForMetric,
    ruleNumberValue,
    setRuleNumberValue
  } from './intent-layer-metrics'
  import { PRIMARY_STAGE_LESSON_OPTIONS } from './intent-layer-stage-lesson'
  import { VOLCANO_QUESTIONNAIRES } from './intent-layer-volcano-mock'

  const rule = defineModel<IntentRuleRow>('rule', { required: true })

  defineProps<{
    aiActions: string[]
  }>()

  const emit = defineEmits<{
    patch: [partial: Partial<IntentRuleRow>]
  }>()

  function emitPatch(partial: Partial<IntentRuleRow>) {
    Object.assign(rule.value, partial)
    emit('patch', partial)
  }

  const volcanoQuestions = computed(() => {
    const id = rule.value.volcanoQuestionnaireId
    return VOLCANO_QUESTIONNAIRES.find((q) => q.id === id)?.questions ?? []
  })

  const volcanoOptions = computed(() => {
    const qid = rule.value.volcanoQuestionId
    return volcanoQuestions.value.find((q) => q.id === qid)?.options ?? []
  })

  function onVolcanoQuestionnaire(id: string) {
    emitPatch({
      volcanoQuestionnaireId: id,
      volcanoQuestionId: '',
      volcanoOptionId: '',
      value: ''
    })
  }

  function onVolcanoQuestion(id: string) {
    emitPatch({
      volcanoQuestionId: id,
      volcanoOptionId: '',
      value: ''
    })
  }

  function onVolcanoOption(id: string) {
    emitPatch({
      volcanoOptionId: id,
      value: id
    })
  }
</script>

<style scoped lang="scss">
  .rule-block {
    margin-bottom: 4px;
  }

  .rule-card {
    padding: 10px 12px;
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 8px;
    background: var(--el-fill-color-blank);
  }

  .rule-card__title {
    margin-bottom: 8px;
    font-size: 13px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }

  .rule-assoc {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
    margin-bottom: 8px;
  }

  .volcano-row {
    display: grid;
    grid-template-columns: 72px repeat(3, minmax(0, 1fr));
    gap: 8px;
    align-items: center;
  }

  .assoc-label {
    flex-shrink: 0;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .assoc-select {
    flex: 1;
    min-width: 140px;
  }

  .rule-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }
</style>
