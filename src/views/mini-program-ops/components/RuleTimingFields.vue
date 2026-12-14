<!-- 作业策略：发布时机 + 截止时间 -->
<template>
  <ElFormItem label="发布时机" prop="lesson.timing.mode" required>
    <ElRadioGroup v-model="timing.mode">
      <ElRadio value="schedule">到达时间就发送</ElRadio>
      <ElRadio value="keyword">触发暗号后发送</ElRadio>
    </ElRadioGroup>
  </ElFormItem>

  <template v-if="timing.mode === 'schedule'">
    <ElFormItem label="发送时间" prop="lesson.timing.offset" required>
      <div class="inline-fields">
        <ElSelect v-model="timing.anchor" class="timing-anchor">
          <ElOption label="课前" value="before_lesson" />
          <ElOption label="课后" value="after_lesson" />
          <ElOption label="课程开始" value="lesson_start" />
        </ElSelect>
        <ElInputNumber
          v-model="timing.offset"
          :min="0"
          :max="365"
          :controls="false"
          class="timing-offset"
        />
        <ElSelect v-model="timing.unit" class="timing-unit">
          <ElOption label="分钟" value="minute" />
          <ElOption label="小时" value="hour" />
          <ElOption label="天" value="day" />
        </ElSelect>
        <ElTimePicker
          v-if="timing.unit === 'day'"
          v-model="timing.atTime"
          format="HH:mm"
          value-format="HH:mm"
          placeholder="时刻（选填）"
          class="timing-time"
        />
        <span class="field-hint field-hint--block">相对课节时间推算，如「课后5分钟」</span>
      </div>
    </ElFormItem>
  </template>

  <template v-else>
    <ElFormItem label="触发暗号" prop="lesson.timing.keywords" required>
      <KeywordTagInput
        v-model="timing.keywords"
        :max-count="KEYWORD_MAX_COUNT"
        :max-length="KEYWORD_MAX_LENGTH"
        placeholder="输入暗号，如：开始回测"
        hint="任一命中即触发；最多 20 个，单个 20 字以内"
        :empty-message="RULE_MESSAGE.keywordEmpty"
        :too-many-message="RULE_MESSAGE.keywordsTooMany"
        :too-long-message="RULE_MESSAGE.keywordTooLong"
        duplicate-message="该暗号已添加"
      />
    </ElFormItem>
    <ElFormItem label="触发次数" prop="lesson.timing.replyLimit" required>
      <ElRadioGroup v-model="timing.replyLimit">
        <ElRadio value="once">仅一次</ElRadio>
        <ElRadio value="unlimited">无限制</ElRadio>
      </ElRadioGroup>
    </ElFormItem>
    <ElFormItem label="有效期" prop="lesson.timing.validTo" required>
      <div class="inline-fields">
        <ElSelect v-model="timing.validAnchor" class="timing-anchor">
          <ElOption label="课前" value="before_lesson" />
          <ElOption label="课程开始" value="lesson_start" />
          <ElOption label="课后" value="after_lesson" />
        </ElSelect>
        <ElInputNumber
          v-model="timing.validFrom"
          :min="0"
          :max="365"
          :controls="false"
          class="timing-offset"
        />
        <span class="range-sep">~</span>
        <ElInputNumber
          v-model="timing.validTo"
          :min="0"
          :max="365"
          :controls="false"
          class="timing-offset"
        />
        <ElSelect v-model="timing.validUnit" class="timing-unit">
          <ElOption label="小时" value="hour" />
          <ElOption label="天" value="day" />
        </ElSelect>
        <span class="field-hint field-hint--block">内发送暗号才自动发布作业</span>
      </div>
    </ElFormItem>
  </template>

  <ElFormItem label="截止时间" prop="lesson.deadlineDays" required>
    <div class="inline-fields">
      <ElSelect v-model="deadlineMode" class="deadline-mode">
        <ElOption label="发送后" value="after_publish" />
        <ElOption label="课后" value="after_lesson" />
      </ElSelect>
      <ElInputNumber
        v-model="deadlineDays"
        :min="1"
        :max="60"
        :controls="false"
        class="deadline-days"
      />
      <span class="field-hint">天内提交</span>
    </div>
  </ElFormItem>
</template>

<script setup lang="ts">
  import KeywordTagInput from './KeywordTagInput.vue'
  import type { DeadlineMode, LessonTiming } from '@/types/mini-program-ops'
  import {
    KEYWORD_MAX_COUNT,
    KEYWORD_MAX_LENGTH,
    RULE_MESSAGE
  } from '@/types/mini-program-ops-format'

  const timing = defineModel<LessonTiming>('timing', { required: true })
  const deadlineMode = defineModel<DeadlineMode>('deadlineMode', { required: true })
  const deadlineDays = defineModel<number>('deadlineDays', { required: true })
</script>

<style scoped lang="scss">
  .inline-fields {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
    width: 100%;
  }

  .range-sep {
    font-size: 13px;
    color: var(--el-text-color-secondary);
  }

  .field-hint {
    font-size: 12px;
    color: var(--el-text-color-secondary);
    white-space: normal;
  }

  .field-hint--block {
    flex: 1 1 100%;
    line-height: 1.5;
  }
</style>
