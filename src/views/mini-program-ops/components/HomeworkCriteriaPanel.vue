<!-- 本次作业要求：策略/企微两类展示，供批改详情、查看提交、批改弹窗复用 -->
<template>
  <div class="homework-criteria">
    <div v-if="showTitle" class="homework-criteria__title">本次作业要求</div>
    <ElDescriptions :column="1" border :size="size" class="homework-criteria__body">
      <template v-if="kind === 'strategy'">
        <ElDescriptionsItem label="回测策略">
          {{ strategyLabel }}
        </ElDescriptionsItem>
        <ElDescriptionsItem label="正确标准">
          策略累计收益 {{ formatPercentThreshold(passReturnThreshold) }} 为正确
        </ElDescriptionsItem>
        <ElDescriptionsItem v-if="rewardEnabled" label="发奖条件">
          策略累计收益 {{ formatPercentThreshold(rewardThreshold) }} 可发放奖励
        </ElDescriptionsItem>
        <ElDescriptionsItem label="批改方式">
          {{ formatWecomReviewMode(reviewMode) }}
        </ElDescriptionsItem>
        <ElDescriptionsItem v-if="rewardEnabled" label="奖励发放">
          {{ formatRewardDispatchMode(rewardDispatchMode) }}
        </ElDescriptionsItem>
      </template>
      <template v-else-if="kind === 'survey'">
        <ElDescriptionsItem label="问卷渠道">
          {{ surveyChannelLabel }}
        </ElDescriptionsItem>
        <ElDescriptionsItem v-if="externalSurveyName" label="问卷名称">
          {{ externalSurveyName }}
        </ElDescriptionsItem>
        <ElDescriptionsItem v-if="externalSurveyId" label="外部问卷 ID">
          {{ externalSurveyId }}
        </ElDescriptionsItem>
        <ElDescriptionsItem label="说明">
          外渠问卷无标准答案，回收后由顾问人工判正确/不正确；选项分布见作业分析。
        </ElDescriptionsItem>
        <ElDescriptionsItem label="批改方式">
          {{ formatWecomReviewMode(reviewMode) }}
        </ElDescriptionsItem>
      </template>
      <template v-else-if="kind === 'wecom'">
        <ElDescriptionsItem label="作业内容">
          <div class="multiline-text">{{ wecomContentLabel }}</div>
        </ElDescriptionsItem>
        <ElDescriptionsItem label="预设正确答案">
          {{ formatCorrectAnswersDisplay(correctAnswers) }}
        </ElDescriptionsItem>
        <ElDescriptionsItem label="批改方式">
          {{ formatWecomReviewMode(reviewMode) }}
        </ElDescriptionsItem>
        <ElDescriptionsItem v-if="rewardEnabled" label="奖励发放">
          {{ formatRewardDispatchMode(rewardDispatchMode) }}
        </ElDescriptionsItem>
      </template>
    </ElDescriptions>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import type { HomeworkKind, PublishContentItem, WecomReviewMode, RewardDispatchMode } from '@/types/mini-program-ops'
  import type { SurveyChannel } from '@/types/mini-program-ops'
  import {
    formatCorrectAnswersDisplay,
    formatPercentThreshold,
    formatRewardDispatchMode,
    formatWecomPublishContent,
    formatWecomReviewMode,
    SURVEY_CHANNEL_LABEL
  } from '@/types/mini-program-ops-format'

  const props = withDefaults(
    defineProps<{
      kind?: HomeworkKind
      strategyNames?: string[]
      passReturnThreshold?: number
      rewardEnabled?: boolean
      rewardThreshold?: number
      reviewMode?: WecomReviewMode
      rewardDispatchMode?: RewardDispatchMode
      publishContents?: PublishContentItem[]
      correctAnswers?: string[]
      wecomText?: string
      surveyChannel?: SurveyChannel
      externalSurveyId?: string
      externalSurveyName?: string
      showTitle?: boolean
      size?: 'small' | 'default' | 'large'
    }>(),
    {
      kind: 'strategy',
      showTitle: true,
      size: 'default'
    }
  )

  const strategyLabel = computed(() => {
    if (props.strategyNames?.length) return props.strategyNames.join('、')
    return '—'
  })

  const wecomContentLabel = computed(() =>
    formatWecomPublishContent(props.publishContents, props.wecomText)
  )

  const surveyChannelLabel = computed(() => {
    if (!props.surveyChannel) return '—'
    return SURVEY_CHANNEL_LABEL[props.surveyChannel]
  })
</script>

<style scoped lang="scss">
  .homework-criteria__title {
    margin-bottom: 8px;
    font-size: 14px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }

  .homework-criteria__body {
    width: 100%;
  }

  .multiline-text {
    line-height: 1.6;
    white-space: pre-wrap;
    word-break: break-word;
  }
</style>
