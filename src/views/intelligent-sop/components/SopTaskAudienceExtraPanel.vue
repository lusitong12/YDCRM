<template>
  <div class="task-audience">
    <div class="task-audience__head">
      <ElSwitch
        :model-value="extra.enabled"
        :disabled="readonly"
        inline-prompt
        active-text="追加"
        inactive-text="沿用"
        @update:model-value="setEnabled"
      />
      <span class="title">
        本任务客户条件
        <ElTooltip placement="top" :show-after="200">
          <template #content>
            <span class="tip-text">{{ TASK_AUDIENCE_HELP }}</span>
          </template>
          <ElIcon class="title-help" :size="14"><QuestionFilled /></ElIcon>
        </ElTooltip>
      </span>
    </div>

    <template v-if="extra.enabled">
      <div v-if="!readonly" class="condition-actions">
        <ElButton type="primary" @click="openDialog">配置本任务条件</ElButton>
        <ElButton v-if="summaryText" @click="openDialog">编辑</ElButton>
      </div>
      <div class="condition-echo" :class="{ 'condition-echo--empty': !summaryText }">
        <template v-if="summaryText">
          <p class="echo-label">已设条件</p>
          <p class="echo-text">{{ summaryText }}</p>
        </template>
        <p v-else class="echo-empty">尚未配置条件，请点击「配置本任务条件」</p>
      </div>
    </template>

    <SopAudienceConditionDialog
      v-model="dialogVisible"
      title="本任务客户条件"
      :groups="dialogGroups"
      :forbid-duplicate-baseline="templateBaselineGroups"
      @confirm="onConfirm"
    />
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted, ref, watch } from 'vue'
  import { QuestionFilled } from '@element-plus/icons-vue'

  defineOptions({ name: 'SopTaskAudienceExtraPanel' })

  import {
    ensureConditionGroups,
    formatConditionGroupsSummary
  } from '@/constants/sop-audience-filter'
  import {
    ensureTaskAudienceConditionGroups,
    mockTaskReachAfterExtra,
    normalizeTaskAudienceExtra
  } from '@/constants/sop-audience-task-extra'
  import type { SopAudienceConditionGroup, SopTaskAudienceExtra } from '@/types/intelligent-sop'
  import SopAudienceConditionDialog from './SopAudienceConditionDialog.vue'

  const TASK_AUDIENCE_HELP =
    '在模板「客户条件筛选」结果上再缩小范围；同条件不可配置互斥逻辑，否则无法正常发送。'

  const props = defineProps<{
    templateReach: number
    templateSummary: string
    templateBaselineGroups?: SopAudienceConditionGroup[]
    readonly?: boolean
  }>()

  const extra = defineModel<SopTaskAudienceExtra>('extra', {
    default: () => normalizeTaskAudienceExtra()
  })

  const dialogVisible = ref(false)

  const dialogGroups = computed(() => ensureTaskAudienceConditionGroups(extra.value))

  const summaryText = computed(() => {
    if (!extra.value.enabled) return ''
    return formatConditionGroupsSummary(ensureTaskAudienceConditionGroups(extra.value))
  })

  function patchExtra(patch: Partial<SopTaskAudienceExtra>) {
    extra.value = normalizeTaskAudienceExtra({ ...extra.value, ...patch })
    recalc()
  }

  function setEnabled(val: boolean | string | number) {
    const enabled = Boolean(val)
    const next = normalizeTaskAudienceExtra({
      ...extra.value,
      enabled
    })
    if (enabled && !next.conditionGroups?.length) {
      next.conditionGroups = ensureConditionGroups()
    }
    extra.value = next
    recalc()
  }

  function openDialog() {
    if (!extra.value.conditionGroups?.length) {
      patchExtra({ conditionGroups: ensureConditionGroups() })
    }
    dialogVisible.value = true
  }

  function onConfirm(groups: SopAudienceConditionGroup[]) {
    patchExtra({ conditionGroups: groups, enabled: true })
  }

  function recalc() {
    extra.value.estimatedReach = mockTaskReachAfterExtra(props.templateReach, extra.value)
  }

  watch(
    () => props.templateReach,
    () => recalc()
  )

  watch(
    () => extra.value.conditionGroups,
    () => recalc(),
    { deep: true }
  )

  onMounted(() => {
    extra.value = normalizeTaskAudienceExtra(extra.value)
    recalc()
  })
</script>

<style lang="scss" scoped>
  .task-audience {
    padding: 10px;
    margin-bottom: 10px;
    background: var(--el-fill-color-lighter);
    border-radius: 6px;
  }

  .task-audience__head {
    display: flex;
    align-items: center;
    margin-bottom: 8px;
  }

  .title {
    display: inline-flex;
    gap: 4px;
    align-items: center;
    margin-left: 8px;
    font-size: 12px;
    font-weight: 600;
  }

  .title-help {
    color: var(--el-text-color-secondary);
    cursor: help;
    outline: none;

    &:hover {
      color: var(--el-color-primary);
    }
  }

  .tip-text {
    display: inline-block;
    max-width: 320px;
    line-height: 1.5;
    word-break: break-word;
  }

  .condition-actions {
    margin-bottom: 8px;

    .el-button:not(:first-child) {
      margin-left: 12px;
    }
  }

  .condition-echo {
    padding: 10px 12px;
    background: var(--el-bg-color);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 6px;
  }

  .condition-echo--empty {
    background: var(--el-fill-color-blank);
  }

  .echo-label {
    margin: 0 0 4px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .echo-text {
    margin: 0;
    font-size: 12px;
    line-height: 1.6;
    color: var(--el-text-color-primary);
    word-break: break-word;
  }

  .echo-empty {
    margin: 0;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
</style>
