<!-- eslint-disable vue/no-mutating-props -- 与父级 draft 条件行为同一对象引用 -->
<template>
  <div class="row-editor">
    <!-- 取值时间范围（先于指标取值） -->
    <div v-if="isRecentWindowField(row.field) && row.recentWindow" class="row-line">
      <span class="line-label">取值时间</span>
      <SopAudienceRecentWindowInline v-model="row.recentWindow" :disabled="disabled" />
    </div>

    <!-- 下单/开通/安装/禁用/好友/直播间/资源类型：直接点选（单选按钮） -->
    <div v-if="isRadioChoiceField" class="row-line">
      <span class="line-label">{{ currentRadioPromptLabel }}</span>
      <ElRadioGroup v-model="row.value" :disabled="disabled">
        <ElRadio v-for="o in radioChoiceOptions" :key="o.value" :value="o.value">
          {{ o.label }}
        </ElRadio>
      </ElRadioGroup>
    </div>

    <!-- 指标一行：阶段/节课 + 动作 / 运算符 / 枚举值 / 通话时长 -->
    <div v-else class="row-line row-line--main">
      <template v-if="isStageLessonField(row.field)">
        <ElSelect v-model="row.stage" placeholder="课程阶段" class="ctrl" :disabled="disabled">
          <ElOption v-for="s in phaseOptions" :key="s" :label="s" :value="s" />
        </ElSelect>
        <ElSelect v-model="row.lessonNo" placeholder="节课" class="ctrl" :disabled="disabled">
          <ElOption v-for="n in lessonOptions" :key="n" :label="`第${n}节课`" :value="n" />
        </ElSelect>
      </template>

      <ElSelect
        v-if="row.field === 'ai_behavior_capture'"
        v-model="row.aiAction"
        filterable
        placeholder="搜索行为动作"
        class="ctrl ctrl--wide"
        :disabled="disabled"
      >
        <ElOption v-for="a in aiActions" :key="a" :label="a" :value="a" />
      </ElSelect>

      <ElSelect
        v-if="showOperator"
        v-model="row.operator"
        class="ctrl ctrl--op"
        placeholder="请选择"
        :disabled="disabled"
        @change="onOperatorChange"
      >
        <ElOption v-for="(label, op) in operators" :key="op" :label="label" :value="op" />
      </ElSelect>

      <ElDatePicker
        v-if="isDateField && row.operator !== 'between'"
        v-model="dateValueModel"
        type="date"
        value-format="YYYY-MM-DD"
        format="YYYY-MM-DD"
        placeholder="选择日期"
        class="ctrl ctrl--date"
        :disabled="disabled"
        @change="syncDateValue"
      />
      <ElDatePicker
        v-if="isDateField && row.operator === 'between'"
        v-model="dateRangeModel"
        type="daterange"
        value-format="YYYY-MM-DD"
        format="YYYY-MM-DD"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        class="ctrl ctrl--daterange"
        :disabled="disabled"
        @change="syncDateValue"
      />

      <ElCascader
        v-if="isUnpaidCategoryField(row.field)"
        v-model="row.keywords"
        :options="unpaidCategoryOptions"
        :props="unpaidCascaderProps"
        clearable
        filterable
        collapse-tags
        collapse-tags-tooltip
        class="ctrl ctrl--cascader ctrl--tags"
        placeholder="请选择未付款类别（或）"
        :disabled="disabled"
      />
      <ElSelect
        v-else-if="isTagsField"
        v-model="row.keywords"
        multiple
        filterable
        collapse-tags
        collapse-tags-tooltip
        class="ctrl ctrl--tags"
        placeholder="搜索并多选标签（或）"
        :disabled="disabled"
      >
        <ElOption v-for="t in tagOptions" :key="t" :label="t" :value="t" />
      </ElSelect>
      <ElSelect
        v-else-if="isMultiEnumField"
        v-model="row.keywords"
        multiple
        filterable
        collapse-tags
        collapse-tags-tooltip
        class="ctrl ctrl--tags"
        :placeholder="multiEnumPlaceholder"
        :disabled="disabled"
      >
        <ElOption v-for="o in valueOptions" :key="o.value" :label="o.label" :value="o.value" />
      </ElSelect>
      <ElSelect
        v-else-if="showValueSelect"
        v-model="row.value"
        class="ctrl"
        :placeholder="valueSelectPlaceholder"
        :disabled="disabled"
        @change="onEnumValue"
      >
        <ElOption v-for="o in valueOptions" :key="o.value" :label="o.label" :value="o.value" />
      </ElSelect>
      <ElInput
        v-else-if="showTextValue"
        v-model="row.value"
        class="ctrl ctrl--input"
        :placeholder="row.field === 'remark_name' ? '输入关键字' : '指标取值'"
        clearable
        :disabled="disabled"
      />

      <ElSelect
        v-if="row.field === 'homework_status' && row.value === '做作业'"
        v-model="row.homeworkCorrect"
        class="ctrl"
        placeholder="对错"
        :disabled="disabled"
      >
        <ElOption
          v-for="o in homeworkCorrectOptions"
          :key="o.value"
          :label="o.label"
          :value="o.value"
        />
      </ElSelect>

      <template v-if="isNumericCompareField(row.field)">
        <template v-if="row.operator === 'between'">
          <ElInputNumber
            v-model="row.durationMin"
            :min="1"
            :max="9999"
            size="small"
            controls-position="right"
            class="num"
            :disabled="disabled"
            @change="syncDurationValue"
          />
          <span class="unit-text">~</span>
          <ElInputNumber
            v-model="row.durationMax"
            :min="1"
            :max="9999"
            size="small"
            controls-position="right"
            class="num"
            :disabled="disabled"
            @change="syncDurationValue"
          />
          <span class="unit-text">分钟</span>
        </template>
        <template v-else>
          <ElInputNumber
            v-model="row.durationMinutes"
            :min="1"
            :max="9999"
            size="small"
            controls-position="right"
            class="num"
            :disabled="disabled"
            @change="syncDurationValue"
          />
          <span class="unit-text">分钟</span>
        </template>
      </template>
    </div>

    <!-- 4. 回复关键字（依赖取值，放最后） -->
    <div v-if="needsKeywords(row)" class="code-block">
      <span class="code-label">回复内容关键字（多项为或）</span>
      <ElSelect
        v-model="row.keywords"
        multiple
        filterable
        allow-create
        default-first-option
        collapse-tags
        collapse-tags-tooltip
        placeholder="输入关键字回车添加"
        class="code-select"
        :disabled="disabled"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import {
    audienceEnumOptions,
    operatorsForAudienceField,
    isAudienceEnumField,
    SOP_HOMEWORK_CORRECT_OPTIONS
  } from '@/constants/sop-audience-filter'
  import {
    SOP_AI_BEHAVIOR_ACTIONS,
    SOP_AUDIENCE_TAG_OPTIONS,
    SOP_COURSE_PHASE_OPTIONS,
    SOP_LESSON_NO_OPTIONS,
    isClassroomReplyField,
    isDateCompareField,
    isDmReplyField,
    isMultiValueAudienceField,
    isNumericCompareField,
    isRecentWindowField,
    isRadioChoiceAudienceField,
    isStageLessonField,
    isUnpaidCategoryField,
    isYesNoAudienceField,
    normalizeAudienceField,
    radioEnumPromptLabel,
    yesNoPromptLabel
  } from '@/constants/sop-audience-metrics'
  import {
    SOP_UNPAID_CATEGORY_CASCADER_PROPS,
    SOP_UNPAID_CATEGORY_OPTIONS
  } from '@/constants/sop-audience-unpaid-category'
  import type { SopAudienceFilterRow } from '@/types/intelligent-sop'
  import SopAudienceRecentWindowInline from './SopAudienceRecentWindowInline.vue'

  defineOptions({ name: 'SopAudienceConditionRowExtras' })

  const props = defineProps<{
    row: SopAudienceFilterRow
    disabled?: boolean
  }>()

  const phaseOptions = SOP_COURSE_PHASE_OPTIONS
  const lessonOptions = SOP_LESSON_NO_OPTIONS
  const aiActions = SOP_AI_BEHAVIOR_ACTIONS
  const tagOptions = SOP_AUDIENCE_TAG_OPTIONS
  const homeworkCorrectOptions = SOP_HOMEWORK_CORRECT_OPTIONS
  const unpaidCategoryOptions = SOP_UNPAID_CATEGORY_OPTIONS
  const unpaidCascaderProps = SOP_UNPAID_CATEGORY_CASCADER_PROPS

  const operators = computed(() => operatorsForAudienceField(props.row.field))

  const fieldKey = computed(() => normalizeAudienceField(props.row.field))

  const isTagsField = computed(() => fieldKey.value === 'tags')

  const isDateField = computed(() => isDateCompareField(fieldKey.value))

  const isMultiEnumField = computed(
    () => isMultiValueAudienceField(fieldKey.value) && !isUnpaidCategoryField(fieldKey.value)
  )

  const isYesNoPromptField = computed(() => isYesNoAudienceField(props.row.field))

  /** 以单选按钮直接点选的指标（是/否类 + 单选枚举类，如资源类型） */
  const isRadioChoiceField = computed(() => isRadioChoiceAudienceField(props.row.field))

  const currentYesNoPromptLabel = computed(() => yesNoPromptLabel(props.row.field))

  const currentRadioPromptLabel = computed(() =>
    isYesNoPromptField.value ? yesNoPromptLabel(props.row.field) : radioEnumPromptLabel(props.row.field)
  )

  /** 单选项：是/否类为「是/否」，其余取字段枚举选项 */
  const radioChoiceOptions = computed(() => {
    if (isYesNoPromptField.value) {
      return [
        { label: '是', value: '是' },
        { label: '否', value: '否' }
      ]
    }
    return audienceEnumOptions(fieldKey.value)
  })

  /** 是/否类字段用单选行，其余含标签均展示运算符（标签为包含/不包含） */
  const showOperator = computed(() => !isRadioChoiceField.value)

  const showValueSelect = computed(() => {
    if (isRadioChoiceField.value) return false
    if (isNumericCompareField(props.row.field)) return false
    if (isDateField.value) return false
    if (isUnpaidCategoryField(props.row.field)) return false
    if (isTagsField.value || isMultiEnumField.value) return false
    return isAudienceEnumField(fieldKey.value)
  })

  const showTextValue = computed(() => {
    if (isRadioChoiceField.value) return false
    if (isNumericCompareField(props.row.field)) return false
    if (isDateField.value) return false
    if (isUnpaidCategoryField(props.row.field)) return false
    if (isTagsField.value || isMultiEnumField.value) return false
    return !showValueSelect.value
  })

  const valueSelectPlaceholder = computed(() => '请选择')

  const multiEnumPlaceholder = computed(() => {
    if (fieldKey.value === 'customer_level') return '请选择客户分级（或）'
    if (fieldKey.value === 'kick_order_status') return '请选择踢单情况（或）'
    if (fieldKey.value === 'payment_status') return '请选择付款情况（或）'
    return '请选择（或）'
  })

  const valueOptions = computed(() => audienceEnumOptions(fieldKey.value))

  function needsKeywords(row: SopAudienceFilterRow) {
    if (isDmReplyField(row.field)) return true
    if (isClassroomReplyField(row.field) && row.value === '已回复') return true
    return false
  }

  function onEnumValue() {
    const row = props.row
    if (row.field === 'homework_status' && row.value !== '做作业') {
      row.homeworkCorrect = ''
    }
    if (row.field === 'homework_status' && row.value === '做作业' && !row.homeworkCorrect) {
      row.homeworkCorrect = 'correct'
    }
  }

  function syncDurationValue() {
    const row = props.row
    if (row.operator === 'between') {
      row.value = `${row.durationMin ?? 0}~${row.durationMax ?? 0}`
      row.callDurationMode = 'range'
      return
    }
    row.value = String(row.durationMinutes ?? 0)
    row.callDurationMode = 'compare'
  }

  const dateValueModel = computed<string>({
    get: () => props.row.dateValue ?? '',
    set: (v) => {
      props.row.dateValue = v ?? ''
    }
  })
  const dateRangeModel = computed<string[]>({
    get: () => props.row.dateRange ?? ['', ''],
    set: (v) => {
      props.row.dateRange = v ?? ['', '']
    }
  })

  /** 日期值同步到 value，供摘要 / 去重 / 校验统一读取 */
  function syncDateValue() {
    const row = props.row
    if (row.operator === 'between') {
      const [start, end] = row.dateRange ?? []
      row.value = `${start ?? ''}~${end ?? ''}`
    } else {
      row.value = row.dateValue ?? ''
    }
  }

  function onOperatorChange() {
    const row = props.row
    if (isDateCompareField(row.field)) {
      if (row.operator === 'between') {
        row.dateRange = row.dateRange?.length === 2 ? row.dateRange : ['', '']
      } else {
        row.dateValue = row.dateValue ?? ''
      }
      syncDateValue()
      return
    }
    if (!isNumericCompareField(row.field)) return
    if (row.operator === 'between') {
      row.durationMin = row.durationMin ?? 1
      row.durationMax = row.durationMax ?? Math.max(row.durationMin, row.durationMinutes ?? 30)
      row.durationMinutes = undefined
      row.callDurationMode = 'range'
    } else {
      row.durationMinutes = row.durationMinutes ?? row.durationMin ?? 5
      row.durationMin = undefined
      row.durationMax = undefined
      row.callDurationMode = 'compare'
    }
    syncDurationValue()
  }
</script>

<style lang="scss" scoped>
  .row-editor {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .row-line {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }

  .row-line--main {
    flex-wrap: wrap;
  }

  .line-label {
    font-size: 13px;
    color: var(--el-text-color-regular);
    white-space: nowrap;
  }

  .ctrl {
    width: 140px;
  }

  .ctrl--wide {
    width: 240px;
  }

  .ctrl--op {
    width: 100px;
  }

  .ctrl--input {
    width: 180px;
  }

  .ctrl--date {
    width: 180px;
  }

  .ctrl--daterange {
    width: 260px;
  }

  .ctrl--tags {
    min-width: 220px;
    flex: 1;
  }

  .ctrl--cascader {
    width: 280px;
  }

  .num {
    width: 110px;
  }

  .unit-text {
    font-size: 13px;
    color: var(--el-text-color-regular);
  }

  .code-block {
    width: 100%;
  }

  .code-label {
    display: block;
    margin-bottom: 6px;
    font-size: 13px;
  }

  .code-select {
    width: 100%;
  }
</style>
