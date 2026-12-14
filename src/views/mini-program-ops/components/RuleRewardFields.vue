<!-- 规则表单 · 达标奖励（按作业类型配置发奖条件） -->
<template>
  <ElCard shadow="never" class="form-card">
    <div class="card-title">达标奖励</div>
    <ElFormItem label="达标奖励">
      <ElSwitch
        :model-value="enabled"
        :disabled="disabled"
        active-text="开启"
        inactive-text="关闭"
        @update:model-value="onToggle"
      />
    </ElFormItem>
    <template v-if="enabled">
      <ElFormItem v-if="variant === 'strategy'" label="发奖条件" prop="rewardThreshold" required>
        <div class="inline-fields">
          <span class="field-hint">策略累计收益 ≥</span>
          <ElInputNumber
            :model-value="threshold"
            :min="0"
            :max="99999"
            :controls="false"
            :disabled="disabled"
            class="threshold-input"
            @update:model-value="emit('update:threshold', $event ?? undefined)"
          />
          <span class="field-hint">% 可发放奖励</span>
        </div>
        <p class="field-hint-block">与「正确标准」独立；仅当累计收益达到此阈值且作业判正确时可发奖</p>
      </ElFormItem>
      <p v-else class="field-tip">企微互动型：作业判正确后可发放以下奖励素材</p>
      <ElFormItem label="奖励说明" prop="rewardDesc">
        <ElInput
          :model-value="desc"
          type="textarea"
          :rows="2"
          maxlength="200"
          show-word-limit
          :disabled="disabled"
          placeholder="选填，如达标学员可领取指引文档"
          @update:model-value="emit('update:desc', $event)"
        />
      </ElFormItem>
      <ElFormItem label="奖励素材" prop="rewardFiles" required>
        <ContentFileUpload
          :model-value="files"
          :limit="3"
          :disabled="disabled"
          tip="图片或文档，最多 3 个（必填）"
          @update:model-value="emit('update:files', $event)"
        />
      </ElFormItem>
    </template>
  </ElCard>
</template>

<script setup lang="ts">
  import type { HomeworkContentFile, HomeworkKind } from '@/types/mini-program-ops'
  import ContentFileUpload from './ContentFileUpload.vue'

  withDefaults(
    defineProps<{
      enabled: boolean
      threshold?: number
      desc?: string
      files: HomeworkContentFile[]
      disabled?: boolean
      variant?: HomeworkKind
    }>(),
    { variant: 'strategy' }
  )

  const emit = defineEmits<{
    'update:enabled': [boolean]
    'update:threshold': [number | undefined]
    'update:desc': [string]
    'update:files': [HomeworkContentFile[]]
    cleared: []
  }>()

  function onToggle(next: string | number | boolean) {
    const enabled = next === true
    emit('update:enabled', enabled)
    if (!enabled) emit('cleared')
  }
</script>

<style scoped lang="scss">
  .form-card {
    border: none !important;
    border-radius: 12px;
    box-shadow: none !important;

    :deep(.el-card__body) {
      padding: 20px;
    }

    .card-title {
      margin-bottom: 16px;
      font-size: 15px;
      font-weight: 600;
      color: #303133;
    }

    :deep(.el-form-item) {
      width: 100%;
      max-width: none;
    }

    :deep(.el-form-item__content) {
      flex: 1;
      min-width: 0;
    }
  }

  .field-tip {
    margin: 0 0 12px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
    line-height: 1.6;
  }

  .field-hint-block {
    width: 100%;
    margin: 8px 0 0;
    font-size: 12px;
    line-height: 1.6;
    color: var(--el-text-color-secondary);
  }

  .inline-fields {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
    width: 100%;

    :deep(.el-input-number) {
      width: 100px;
      flex: 0 0 auto;
    }

    .field-hint {
      font-size: 12px;
      color: var(--el-text-color-secondary);
      white-space: normal;
    }
  }
</style>
