<!-- 批改弹窗：按作业类型展示下发快照；执行型看策略/收益；企微型看发布内容与标答 -->
<template>
  <ElDialog
    :model-value="modelValue"
    :title="ids.length > 1 ? '批量批改' : '批改'"
    width="600px"
    destroy-on-close
    @update:model-value="emit('update:modelValue', $event)"
    @closed="resetForm"
  >
    <div
      v-if="
        (isStrategyTask && strategyPreviewRows.length) ||
        wecomPreviewRows.length ||
        surveyPreviewRows.length
      "
      class="review-preview"
    >
      <div
        class="review-preview__submissions"
        :class="{ 'review-preview__submissions--scroll': ids.length > 1 }"
      >
        <template v-if="isStrategyTask">
          <div
            v-for="row in strategyPreviewRows"
            :key="row.id"
            class="review-preview__block"
          >
            <div class="review-preview__title">{{ formatCollectCustomerName(row) }} · 提交情况</div>
            <ElDescriptions :column="1" border size="small">
              <ElDescriptionsItem label="客户回测策略">{{ row.strategyName || '—' }}</ElDescriptionsItem>
              <ElDescriptionsItem label="所选策略因子">
                {{ row.strategyFactors || '—' }}
              </ElDescriptionsItem>
              <ElDescriptionsItem label="策略累计收益">
                {{ row.totalReturn || '—' }}
              </ElDescriptionsItem>
              <ElDescriptionsItem v-if="rewardEnabled" label="奖励达标">
                <ElTag size="small" :type="reachTagType(row)">
                  {{ formatCollectRewardReachStatus(row, effectiveRewardThreshold) }}
                </ElTag>
              </ElDescriptionsItem>
            </ElDescriptions>
          </div>
        </template>
        <template v-else-if="isSurveyTask">
          <div v-for="row in surveyPreviewRows" :key="row.id" class="review-preview__block">
            <SurveyAnswerPreview
              :title="`${formatCollectCustomerName(row)} · 问卷回收`"
              :meta="surveyPreviewMeta(row)"
              :answers="row.surveyAnswers"
            />
          </div>
        </template>
        <template v-else>
          <div v-for="row in wecomPreviewRows" :key="row.id" class="review-preview__block">
            <div class="review-preview__title">{{ formatCollectCustomerName(row) }} · 提交情况</div>
            <ElDescriptions :column="1" border size="small">
              <ElDescriptionsItem label="客户回答">
                {{ row.customerAnswer || '—' }}
              </ElDescriptionsItem>
              <ElDescriptionsItem label="答题匹配">
                <ElTag size="small" :type="answerMatchTagType(row)">
                  {{ formatCollectAnswerMatch(row) }}
                </ElTag>
              </ElDescriptionsItem>
              <ElDescriptionsItem label="企微原文">{{ row.wecomReply || '—' }}</ElDescriptionsItem>
            </ElDescriptions>
          </div>
        </template>
      </div>
    </div>

    <ElForm ref="formRef" :model="form" :rules="rules" label-width="110px" class="review-form">
      <ElFormItem label="批改结果" prop="pass" required>
        <ElRadioGroup v-model="form.pass">
          <ElRadio :value="true">正确</ElRadio>
          <ElRadio :value="false">不正确</ElRadio>
        </ElRadioGroup>
      </ElFormItem>
      <ElFormItem label="发给客户消息" prop="message" :required="!form.pass">
        <ElInput
          v-model="form.message"
          type="textarea"
          :rows="3"
          maxlength="200"
          show-word-limit
          :placeholder="messagePlaceholder"
        />
      </ElFormItem>
      <ElFormItem v-if="form.pass && strategyRewardManual" label="奖励内容" required>
        <div class="reward-source">
          <ElRadioGroup v-model="form.rewardSource" @change="onRewardSourceChange">
            <ElRadio value="rule">规则中的素材</ElRadio>
            <ElRadio value="custom">自定义素材</ElRadio>
          </ElRadioGroup>
          <ul v-if="form.rewardSource === 'rule'" class="rule-files">
            <li v-for="file in ruleFiles" :key="file.name">{{ file.name }}</li>
            <li v-if="!ruleFiles.length" class="empty-tip">规则未配置奖励素材，请改选自定义素材并上传</li>
          </ul>
          <ContentFileUpload
            v-else
            v-model="customFiles"
            :limit="3"
            tip="上传奖励内容，最多 3 个"
          />
        </div>
      </ElFormItem>
      <ElFormItem v-else-if="form.pass && wecomRewardManual" label="奖励内容" required>
        <div class="reward-source">
          <ElRadioGroup v-model="form.rewardSource" @change="onRewardSourceChange">
            <ElRadio value="rule">规则中的素材</ElRadio>
            <ElRadio value="custom">自定义素材</ElRadio>
          </ElRadioGroup>
          <ul v-if="form.rewardSource === 'rule'" class="rule-files">
            <li v-for="file in ruleFiles" :key="file.name">{{ file.name }}</li>
            <li v-if="!ruleFiles.length" class="empty-tip">规则未配置奖励素材，请改选自定义素材并上传</li>
          </ul>
          <ContentFileUpload
            v-else
            v-model="customFiles"
            :limit="3"
            tip="上传奖励内容，最多 3 个"
          />
        </div>
      </ElFormItem>
      <ElFormItem
        v-else-if="
          form.pass &&
          isStrategyTask &&
          strategyPreviewRows.length &&
          rewardEnabled &&
          !hasReachedPreview
        "
        label="奖励内容"
      >
        <span class="empty-tip">累计收益未达发奖条件，无需发放奖励</span>
      </ElFormItem>
      <ElFormItem
        v-else-if="form.pass && isStrategyTask && rewardEnabled && hasReachedPreview && !strategyRewardManual"
        label="奖励内容"
      >
        <span class="empty-tip">已配置自动发放，无需手动填写</span>
      </ElFormItem>
      <ElFormItem v-else-if="form.pass && isWecomTask && rewardEnabled && !wecomRewardManual" label="奖励内容">
        <span class="empty-tip">已配置自动发放，无需手动填写</span>
      </ElFormItem>
      <ElFormItem v-if="!form.pass" label="重新发布">
        <ElCheckbox v-model="form.republish">
          {{ republishHint }}
        </ElCheckbox>
      </ElFormItem>
    </ElForm>
    <template #footer>
      <ElButton @click="emit('update:modelValue', false)">取消</ElButton>
      <ElButton type="primary" :loading="saving" @click="handleSubmit">提交批改</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
  import { computed, reactive, ref, watch } from 'vue'
  import type { CollectRow, HomeworkContentFile, HomeworkKind } from '@/types/mini-program-ops'
  import {
    formatCollectAnswerMatch,
    formatCollectCustomerName,
    formatCollectRewardReachStatus,
    getCollectCorrectAnswers,
    hasCollectSubmission,
    isCollectAnswerMatched,
    isCollectReturnReached
  } from '@/types/mini-program-ops-format'

  import ContentFileUpload from './ContentFileUpload.vue'
  import SurveyAnswerPreview from './SurveyAnswerPreview.vue'
  import { SURVEY_CHANNEL_LABEL } from '@/types/mini-program-ops-format'

  const props = defineProps<{
    modelValue: boolean
    ids: number[]
    previewRows?: CollectRow[]
    taskKind?: HomeworkKind
    rewardEnabled?: boolean
    rewardDispatchMode?: 'auto' | 'manual'
    reviewMode?: 'auto' | 'manual'
    passReturnThreshold?: number
    rewardThreshold?: number
    ruleRewardFiles: HomeworkContentFile[]
    saving?: boolean
  }>()

  const emit = defineEmits<{
    'update:modelValue': [boolean]
    submit: [
      payload: {
        pass: boolean
        message?: string
        rewardFiles?: HomeworkContentFile[]
        republish?: boolean
      }
    ]
  }>()

  const formRef = ref<FormInstance>()
  const customFiles = ref<HomeworkContentFile[]>([])
  const form = reactive({
    pass: true,
    message: '',
    rewardSource: 'rule' as 'rule' | 'custom',
    republish: false
  })

  const isStrategyTask = computed(() => props.taskKind === 'strategy')
  const isWecomTask = computed(() => props.taskKind === 'wecom')
  const isSurveyTask = computed(() => props.taskKind === 'survey')

  const strategyPreviewRows = computed(() =>
    isStrategyTask.value ? (props.previewRows || []).filter((row) => row.kind === 'strategy') : []
  )
  const wecomPreviewRows = computed(() =>
    isWecomTask.value ? (props.previewRows || []).filter((row) => row.kind === 'wecom') : []
  )
  const surveyPreviewRows = computed(() =>
    isSurveyTask.value ? (props.previewRows || []).filter((row) => row.kind === 'survey') : []
  )

  function surveyPreviewMeta(row: CollectRow) {
    const channel = row.surveyChannel ? SURVEY_CHANNEL_LABEL[row.surveyChannel] : '问卷'
    const parts = [channel]
    if (row.externalResponseId) parts.push(`答卷 ${row.externalResponseId}`)
    if (row.submitTime) parts.push(`交卷 ${row.submitTime}`)
    return parts.join(' · ')
  }
  const effectiveRewardThreshold = computed(
    () => strategyPreviewRows.value[0]?.snapshotRewardThreshold ?? props.rewardThreshold
  )
  const hasReachedPreview = computed(() =>
    strategyPreviewRows.value.some(
      (row) =>
        hasCollectSubmission(row) &&
        isCollectReturnReached(row.totalReturn, effectiveRewardThreshold.value) === true
    )
  )
  const rewardEnabled = computed(() => !!props.rewardEnabled)
  const strategyRewardManual = computed(
    () =>
      isStrategyTask.value &&
      rewardEnabled.value &&
      hasReachedPreview.value &&
      (props.rewardDispatchMode ?? 'manual') === 'manual'
  )
  const wecomRewardManual = computed(
    () =>
      isWecomTask.value &&
      rewardEnabled.value &&
      (props.rewardDispatchMode ?? 'manual') === 'manual'
  )
  const ruleFiles = computed(() => props.ruleRewardFiles.filter((file) => !!file.name))
  const messagePlaceholder = computed(() =>
    form.pass ? '选填，如回测节奏清楚、鼓励继续练习' : '请填写发给客户的消息（必填）'
  )
  const republishHint = computed(() => {
    if (isWecomTask.value) {
      return '不正确后重新发布作业（客户操作状态回归已发送，需重新回复）'
    }
    if (isSurveyTask.value) {
      return '不正确后重新发布作业（客户操作状态回归已发送，需重新填写问卷）'
    }
    return '不正确后重新发布作业（客户操作状态回归已发送，需重新回测）'
  })
  const rules = computed<FormRules>(() => ({
    message: form.pass
      ? []
      : [{ required: true, message: '请填写发给客户的消息', trigger: 'blur' }]
  }))

  watch(
    () => form.pass,
    (pass) => {
      if (!pass) {
        customFiles.value = []
      } else {
        form.republish = false
      }
    }
  )

  function reachTagType(row: CollectRow) {
    const reached = isCollectReturnReached(row.totalReturn, effectiveRewardThreshold.value)
    if (reached === true) return 'success'
    if (reached === false) return 'info'
    return 'info'
  }

  function answerMatchTagType(row: CollectRow) {
    const matched = isCollectAnswerMatched(
      row.customerAnswer,
      getCollectCorrectAnswers(row)
    )
    if (matched === true) return 'success'
    if (matched === false) return 'danger'
    return 'info'
  }

  function onRewardSourceChange(source: string | number | boolean | undefined) {
    if (source === 'custom') customFiles.value = []
  }

  function resetForm() {
    form.pass = true
    form.message = ''
    form.rewardSource = 'rule'
    form.republish = false
    customFiles.value = []
    formRef.value?.resetFields()
  }

  async function handleSubmit() {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return

    let rewardFiles: HomeworkContentFile[] | undefined
    const needStrategyReward = form.pass && strategyRewardManual.value
    const needWecomReward = form.pass && wecomRewardManual.value
    if (needStrategyReward || needWecomReward) {
      const selected =
        form.rewardSource === 'rule'
          ? ruleFiles.value.map((file) => ({ ...file }))
          : [...customFiles.value]
      if (!selected.length) {
        ElMessage.warning(
          form.rewardSource === 'rule'
            ? '须填写奖励内容，请改选自定义素材并上传'
            : '请上传奖励内容'
        )
        return
      }
      rewardFiles = selected
    }

    emit('submit', {
      pass: form.pass,
      message: form.message.trim() || undefined,
      rewardFiles,
      republish: form.pass ? undefined : form.republish
    })
  }
</script>

<style scoped lang="scss">
  .review-preview {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-bottom: 16px;
  }

  .review-preview__submissions {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .review-preview__submissions--scroll {
    max-height: 260px;
    padding-right: 4px;
    overflow-y: auto;
  }

  .review-preview__title {
    margin: 8px 0 6px;
    font-size: 13px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }

  .review-form {
    margin-top: 4px;
  }

  .reward-source {
    display: flex;
    flex-direction: column;
    gap: 10px;
    width: 100%;
  }

  .rule-files {
    margin: 0;
    padding-left: 18px;
    color: var(--el-text-color-regular);
    line-height: 1.7;

    .empty-tip {
      margin-left: -18px;
      list-style: none;
      color: var(--el-text-color-secondary);
    }
  }

  .empty-tip {
    font-size: 13px;
    color: var(--el-text-color-secondary);
  }
</style>
