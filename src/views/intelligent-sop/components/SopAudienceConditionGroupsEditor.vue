<template>
  <div class="groups-editor">
    <div v-for="(group, gi) in groups" :key="group.id" class="group-card">
      <div class="group-head">
        <span class="group-title">条件组 {{ gi + 1 }}</span>
        <ElButton
          v-if="!readonly"
          link
          type="danger"
          size="small"
          :disabled="groups.length <= 1"
          @click="removeGroup(gi)"
        >
          删除组
        </ElButton>
      </div>
      <div
        v-for="(row, ci) in group.conditions"
        :key="row.id"
        class="cond-row"
        :class="{ 'cond-row--dup': isRowDuplicate(row) }"
      >
        <span v-if="ci > 0" class="or-tag">或</span>
        <ElSelect
          v-model="row.field"
          fit-input-width
          class="cond-control intelli-sop-select-fit-label"
          :style="fieldSelectStyle"
          :disabled="readonly"
          :teleported="true"
          popper-class="intelli-sop-template-select-popper intelli-sop-select-fit-popper"
          @change="onFieldChange(row)"
        >
          <ElOption v-for="f in fieldOptions" :key="f.value" :label="f.label" :value="f.value" />
        </ElSelect>
        <ElSelect
          v-model="row.operator"
          fit-input-width
          class="cond-control intelli-sop-select-fit-label"
          :style="operatorSelectStyle"
          :disabled="readonly"
          :teleported="true"
          popper-class="intelli-sop-template-select-popper intelli-sop-select-fit-popper"
          @change="onRowValueChange(row)"
        >
          <ElOption
            v-for="(label, op) in operatorsForRow(row)"
            :key="op"
            :label="label"
            :value="op"
          />
        </ElSelect>
        <ElSelect
          v-if="row.field === 'user_layer'"
          v-model="row.value"
          fit-input-width
          placeholder="分层"
          class="cond-control intelli-sop-select-fit-label"
          :style="layerSelectStyle"
          :disabled="readonly"
          :teleported="true"
          popper-class="intelli-sop-template-select-popper intelli-sop-select-fit-popper"
          @change="onRowValueChange(row)"
        >
          <ElOption
            v-for="l in layerOptions"
            :key="l"
            :label="l"
            :value="l"
            :disabled="isBaselineDuplicate(row, l)"
          />
        </ElSelect>
        <ElSelect
          v-else-if="isEnumField(row.field)"
          v-model="row.value"
          fit-input-width
          placeholder="请选择"
          class="cond-control intelli-sop-select-fit-label"
          :style="enumSelectStyle(row.field)"
          :disabled="readonly"
          :teleported="true"
          popper-class="intelli-sop-template-select-popper intelli-sop-select-fit-popper"
          @change="onRowValueChange(row)"
        >
          <ElOption
            v-for="o in enumOptions(row.field)"
            :key="o.value"
            :label="o.label"
            :value="o.value"
            :disabled="isBaselineDuplicate(row, o.value)"
          />
        </ElSelect>
        <ElInput
          v-else
          v-model="row.value"
          class="cond-value-input"
          placeholder="指标取值"
          clearable
          :disabled="readonly"
          @change="onRowValueChange(row)"
        />
        <p v-if="isRowDuplicate(row)" class="dup-tip">不可与基本信息中已选条件相同</p>
        <ElButton
          v-if="!readonly"
          link
          type="danger"
          size="small"
          :disabled="group.conditions.length <= 1"
          @click="removeCondition(gi, ci)"
        >
          删除
        </ElButton>
      </div>
      <ElButton v-if="!readonly" type="primary" link size="small" @click="addCondition(gi)">
        + 组内添加指标（或）
      </ElButton>
      <div v-if="gi < groups.length - 1" class="and-divider">且</div>
    </div>
    <ElButton v-if="!readonly" type="primary" plain size="small" @click="addGroup"
      >+ 添加条件组（且）</ElButton
    >
  </div>
</template>

<script setup lang="ts">
  defineOptions({ name: 'SopAudienceConditionGroupsEditor' })

  import { ElMessage } from 'element-plus'
  import {
    audienceEnumOptions,
    defaultAudienceConditionGroup,
    defaultAudienceFilterRow,
    isAudienceEnumField,
    isAudienceRowDuplicateOfBaseline,
    operatorsForAudienceField,
    resetAudienceRowOnFieldChange,
    SOP_AUDIENCE_FIELDS,
    SOP_FILTER_OPERATOR_LABEL,
    SOP_USER_LAYER_OPTIONS
  } from '@/constants/sop-audience-filter'
  import type { SopAudienceConditionGroup, SopAudienceFilterRow } from '@/types/intelligent-sop'
  import { selectMinWidthByLabels } from '@/utils/el-select-min-width'

  const props = defineProps<{
    readonly?: boolean
    /** 子任务编辑时传入：禁止与模板基本信息相同的条件行 */
    forbidDuplicateBaseline?: SopAudienceConditionGroup[]
  }>()

  const groups = defineModel<SopAudienceConditionGroup[]>('groups', { required: true })

  const fieldOptions = SOP_AUDIENCE_FIELDS
  const layerOptions = SOP_USER_LAYER_OPTIONS

  const fieldSelectStyle = selectMinWidthByLabels(fieldOptions.map((f) => f.label))
  const operatorSelectStyle = selectMinWidthByLabels(
    Object.values(SOP_FILTER_OPERATOR_LABEL) as string[]
  )
  const layerSelectStyle = selectMinWidthByLabels([...layerOptions])

  function enumSelectStyle(field: string) {
    const opts = audienceEnumOptions(field).map((o) => o.label)
    if (!opts.length) return selectMinWidthByLabels(['请选择'])
    return selectMinWidthByLabels(opts)
  }

  function operatorsForRow(row: SopAudienceFilterRow) {
    return operatorsForAudienceField(row.field)
  }

  function isEnumField(field: string) {
    return isAudienceEnumField(field)
  }

  function enumOptions(field: string) {
    return audienceEnumOptions(field)
  }

  function isBaselineDuplicate(row: SopAudienceFilterRow, value: string) {
    if (!props.forbidDuplicateBaseline?.length) return false
    return isAudienceRowDuplicateOfBaseline({ ...row, value }, props.forbidDuplicateBaseline)
  }

  function isRowDuplicate(row: SopAudienceFilterRow) {
    return isBaselineDuplicate(row, row.value)
  }

  function onFieldChange(row: SopAudienceFilterRow) {
    resetAudienceRowOnFieldChange(row)
    onRowValueChange(row)
  }

  function onRowValueChange(row: SopAudienceFilterRow) {
    if (!isRowDuplicate(row)) return
    row.value = ''
    ElMessage.warning('不可选择与基本信息中相同的条件')
  }

  function addGroup() {
    groups.value.push(defaultAudienceConditionGroup())
  }

  function removeGroup(index: number) {
    groups.value.splice(index, 1)
  }

  function addCondition(groupIndex: number) {
    groups.value[groupIndex].conditions.push(defaultAudienceFilterRow())
  }

  function removeCondition(groupIndex: number, condIndex: number) {
    groups.value[groupIndex].conditions.splice(condIndex, 1)
  }
</script>

<style lang="scss" scoped>
  .groups-editor {
    padding: 12px;
    background: var(--el-fill-color-lighter);
    border-radius: 8px;
  }

  .group-card {
    position: relative;
    padding: 10px 12px;
    margin-bottom: 8px;
    background: var(--el-fill-color-blank);
    border: 1px dashed var(--el-border-color);
    border-radius: 8px;
  }

  .group-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
  }

  .group-title {
    font-size: 13px;
    font-weight: 600;
  }

  .cond-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
    min-height: var(--el-component-size);
    margin-bottom: 8px;

    &--dup {
      padding-bottom: 2px;
    }
  }

  .dup-tip {
    flex: 1 0 100%;
    margin: 0;
    font-size: 12px;
    line-height: 1.4;
    color: var(--el-color-danger);
  }

  .cond-control {
    flex-shrink: 0;
  }

  .cond-value-input {
    flex-shrink: 0;
    width: 200px;
  }

  .or-tag {
    padding: 0 4px;
    font-size: 12px;
    line-height: var(--el-component-size);
    color: var(--el-color-warning);
  }

  .and-divider {
    margin: 12px 0 4px;
    font-size: 12px;
    font-weight: 600;
    color: var(--el-color-primary);
    text-align: center;
  }
</style>

<style lang="scss">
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
