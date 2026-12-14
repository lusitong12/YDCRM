<!-- 发布内容项列表：文本 / 小程序 / 图片 / 视频；企微互动型可限制仅文本 -->
<template>
  <div class="publish-contents">
    <div v-for="(item, index) in modelValue" :key="item.id" class="content-item">
      <div class="content-item__head">
        <ElSelect
          v-if="!textOnly"
          :model-value="item.type"
          :disabled="disabled"
          class="type-select"
          @update:model-value="(type) => onTypeChange(index, type)"
        >
          <ElOption
            v-for="(label, value) in PUBLISH_CONTENT_TYPE_LABEL"
            :key="value"
            :label="label"
            :value="value"
          />
        </ElSelect>
        <div class="delay-field" :class="{ 'delay-field--full': textOnly }">
          <span class="delay-label">发送时间到达后</span>
          <ElInputNumber
            :model-value="item.delaySeconds"
            :min="0"
            :max="86400"
            :controls="false"
            :disabled="disabled"
            class="delay-input"
            @update:model-value="(val) => onDelayChange(index, val)"
          />
          <span class="delay-label">秒发送</span>
        </div>
        <ElButton
          link
          type="danger"
          :disabled="disabled || modelValue.length <= 1"
          @click="removeItem(index)"
        >
          删除
        </ElButton>
      </div>

      <div v-if="item.type === 'text'" class="text-block">
        <ElInput
          :model-value="item.text"
          type="textarea"
          :rows="4"
          maxlength="500"
          show-word-limit
          :disabled="disabled"
          placeholder="发给学员的文本内容；可插入问卷链接占位符，下发时替换为真实 URL"
          @update:model-value="(val) => patchItem(index, { text: val })"
        />
        <div v-if="surveyPaper && !disabled" class="text-insert-bar">
          <span class="text-insert-bar__label">插入问卷链接（{{ surveyPaper.name }}）</span>
          <ElButton size="small" @click="insertSurveyIntoText(index, 'pc')">PC 链接</ElButton>
          <ElButton size="small" @click="insertSurveyIntoText(index, 'app')">APP 链接</ElButton>
        </div>
        <div
          v-if="surveyPaper && item.text?.includes('{{问卷')"
          class="text-preview"
        >
          <div class="text-preview__label">客户看到（预览）</div>
          <pre class="text-preview__body">{{ previewText(item.text) }}</pre>
        </div>
      </div>

      <div v-else-if="item.type === 'miniprogram'" class="mp-layout">
        <div class="mp-config">
          <ElFormItem label="AppID" required label-width="72px" class="mp-form-item">
            <ElInput
              :model-value="item.mpAppId"
              :disabled="disabled"
              maxlength="32"
              placeholder="如 wx1234567890abcdef"
              @update:model-value="(val) => patchItem(index, { mpAppId: val })"
            />
          </ElFormItem>
          <ElFormItem label="名称" required label-width="72px" class="mp-form-item">
            <ElInput
              :model-value="item.mpTitle"
              :disabled="disabled"
              maxlength="40"
              placeholder="卡片顶部小程序名称，如：策略擎"
              @update:model-value="(val) => patchItem(index, { mpTitle: val })"
            />
          </ElFormItem>
          <ElFormItem label="路径" required label-width="72px" class="mp-form-item">
            <ElInput
              :model-value="item.mpPath"
              :disabled="disabled"
              maxlength="120"
              placeholder="如 /pages/homework/index"
              @update:model-value="(val) => patchItem(index, { mpPath: val })"
            />
          </ElFormItem>
          <ElFormItem label="标题" required label-width="72px" class="mp-form-item">
            <ElInput
              :model-value="item.mpDesc"
              maxlength="40"
              show-word-limit
              :disabled="disabled"
              placeholder="封面图上方加粗标题文案"
              @update:model-value="(val) => patchItem(index, { mpDesc: val })"
            />
          </ElFormItem>
          <ElFormItem label="封面" required label-width="72px" class="mp-form-item">
            <ContentFileUpload
              :model-value="item.mpCover ? [item.mpCover] : []"
              :limit="1"
              :disabled="disabled"
              :kinds="['image']"
              tip="上传 1 张封面图，不超过 5MB"
              @update:model-value="(files) => patchItem(index, { mpCover: files[0] })"
            />
          </ElFormItem>
        </div>
        <MiniProgramCardPreview :item="item" />
      </div>

      <div v-else-if="item.type === 'survey_link_pc' || item.type === 'survey_link_app'" class="survey-link-block">
        <ElInput
          :model-value="item.surveyLinkTitle"
          :disabled="disabled"
          maxlength="40"
          placeholder="链接标题（默认问卷名称）"
          @update:model-value="(val) => patchItem(index, { surveyLinkTitle: val })"
        />
        <SurveyLinkCardPreview
          :variant="item.type === 'survey_link_pc' ? 'pc' : 'app'"
          :title="item.surveyLinkTitle || surveyPaper?.name"
          :url="item.surveyLinkUrl"
        />
      </div>

      <ContentFileUpload
        v-else
        :model-value="item.file ? [item.file] : []"
        :limit="1"
        :disabled="disabled"
        :kinds="item.type === 'video' ? ['video'] : ['image']"
        :tip="item.type === 'video' ? '上传 1 个视频，不超过 20MB' : '上传 1 张图片，不超过 5MB'"
        @update:model-value="(files) => patchItem(index, { file: files[0] })"
      />
    </div>

    <ElButton
      v-if="!disabled && modelValue.length < PUBLISH_CONTENT_MAX_COUNT"
      type="primary"
      link
      @click="addItem"
    >
      添加发布内容
    </ElButton>
  </div>
</template>

<script setup lang="ts">
  import { watch } from 'vue'
  import {
    PUBLISH_CONTENT_MAX_COUNT,
    PUBLISH_CONTENT_TYPE_LABEL,
    type PublishContentItem,
    type PublishContentType
  } from '@/types/mini-program-ops'
  import { insertSurveyTextToken, resolveSurveyTextTokens } from '@/types/mini-program-ops-format'
  import { ElMessage } from 'element-plus'
  import ContentFileUpload from './ContentFileUpload.vue'
  import MiniProgramCardPreview from './MiniProgramCardPreview.vue'
  import SurveyLinkCardPreview from './SurveyLinkCardPreview.vue'

  const props = defineProps<{
    modelValue: PublishContentItem[]
    disabled?: boolean
    /** 企微互动型：仅允许文本发布内容 */
    textOnly?: boolean
    /** CRM 内渠已选组卷（用于插入 PC/APP 链接） */
    surveyPaper?: {
      id: number
      name: string
      pcUrl: string
      appUrl: string
    } | null
  }>()

  const emit = defineEmits<{ 'update:modelValue': [PublishContentItem[]] }>()

  function uid() {
    return `pc-${Date.now()}-${Math.floor(Math.random() * 1000)}`
  }

  function replace(next: PublishContentItem[]) {
    emit('update:modelValue', next)
  }

  function patchItem(index: number, patch: Partial<PublishContentItem>) {
    const next = props.modelValue.map((item, i) => (i === index ? { ...item, ...patch } : item))
    replace(next)
  }

  function normalizeTextOnlyItems(items: PublishContentItem[]): PublishContentItem[] {
    if (!props.textOnly) return items
    return items.map((item) => ({
      id: item.id || uid(),
      type: 'text' as const,
      text: item.type === 'text' ? item.text || '' : '',
      delaySeconds: Math.max(0, Math.floor(Number(item.delaySeconds) || 0))
    }))
  }

  watch(
    () => props.textOnly,
    (textOnly) => {
      if (!textOnly) return
      const normalized = normalizeTextOnlyItems(props.modelValue)
      if (JSON.stringify(normalized) !== JSON.stringify(props.modelValue)) {
        replace(normalized.length ? normalized : [{ id: uid(), type: 'text', text: '', delaySeconds: 0 }])
      }
    },
    { immediate: true }
  )

  function onTypeChange(index: number, type: PublishContentType) {
    const cur = props.modelValue[index]
    const isSurveyLink = type === 'survey_link_pc' || type === 'survey_link_app'
    const paper = props.surveyPaper
    patchItem(index, {
      type,
      text: type === 'text' ? cur.text || '' : undefined,
      mpAppId: type === 'miniprogram' ? cur.mpAppId || '' : undefined,
      mpPath: type === 'miniprogram' ? cur.mpPath || '' : undefined,
      mpTitle: type === 'miniprogram' ? cur.mpTitle || '' : undefined,
      mpDesc: type === 'miniprogram' ? cur.mpDesc || '' : undefined,
      mpCover: type === 'miniprogram' ? cur.mpCover : undefined,
      file: type === 'image' || type === 'video' ? cur.file : undefined,
      surveyPaperId: isSurveyLink ? cur.surveyPaperId || paper?.id : undefined,
      surveyLinkTitle: isSurveyLink ? cur.surveyLinkTitle || paper?.name : undefined,
      surveyLinkUrl: isSurveyLink
        ? cur.surveyLinkUrl ||
          (type === 'survey_link_pc' ? paper?.pcUrl : paper?.appUrl)
        : undefined
    })
  }

  function previewText(text?: string) {
    if (!props.surveyPaper || !text) return ''
    return resolveSurveyTextTokens(text, {
      pcUrl: props.surveyPaper.pcUrl,
      appUrl: props.surveyPaper.appUrl,
      name: props.surveyPaper.name
    })
  }

  function insertSurveyIntoText(index: number, variant: 'pc' | 'app') {
    if (!props.surveyPaper) {
      ElMessage.warning('请先在问卷渠道中选择 CRM 组卷')
      return
    }
    const cur = props.modelValue[index]
    patchItem(index, { text: insertSurveyTextToken(cur.text || '', variant) })
  }

  function insertSurveyLink(type: 'survey_link_pc' | 'survey_link_app') {
    if (!props.surveyPaper) {
      ElMessage.warning('请先在问卷渠道中选择 CRM 组卷')
      return
    }
    if (props.modelValue.length >= PUBLISH_CONTENT_MAX_COUNT) {
      ElMessage.warning('发布内容已达上限')
      return
    }
    const url = type === 'survey_link_pc' ? props.surveyPaper.pcUrl : props.surveyPaper.appUrl
    replace([
      ...props.modelValue,
      {
        id: uid(),
        type,
        delaySeconds: 0,
        surveyPaperId: props.surveyPaper.id,
        surveyLinkTitle: props.surveyPaper.name,
        surveyLinkUrl: url
      }
    ])
  }

  function onDelayChange(index: number, val: number | undefined) {
    patchItem(index, { delaySeconds: Math.max(0, Math.floor(Number(val) || 0)) })
  }

  function addItem() {
    replace([
      ...props.modelValue,
      { id: uid(), type: 'text', text: '', delaySeconds: 0 }
    ])
  }

  function removeItem(index: number) {
    if (props.modelValue.length <= 1) return
    replace(props.modelValue.filter((_, i) => i !== index))
  }
</script>

<style scoped lang="scss">
  .text-block {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .text-insert-bar {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;

    &__label {
      font-size: 12px;
      color: var(--el-text-color-secondary);
    }
  }

  .text-preview {
    padding: 10px 12px;
    background: var(--el-fill-color-light);
    border-radius: 6px;

    &__label {
      margin-bottom: 6px;
      font-size: 12px;
      color: var(--el-text-color-secondary);
    }

    &__body {
      margin: 0;
      white-space: pre-wrap;
      word-break: break-all;
      font-size: 13px;
      line-height: 1.6;
      font-family: inherit;
    }
  }

  .survey-link-block {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .publish-contents {
    display: flex;
    flex-direction: column;
    gap: 12px;
    width: 100%;
  }

  .content-item {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 12px;
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 8px;
    background: var(--el-fill-color-blank);
  }

  .content-item__head {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 12px;
    align-items: center;
    width: 100%;
  }

  .type-select {
    width: 120px;
    flex: 0 0 auto;

    :deep(.el-select) {
      width: 120px;
    }
  }

  .delay-field {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
    flex: 1 1 auto;
    min-width: 0;

    &--full {
      margin-left: 0;
    }
  }

  .delay-label {
    font-size: 13px;
    color: var(--el-text-color-secondary);
    white-space: nowrap;
  }

  .delay-input {
    width: 88px;
    flex: 0 0 auto;

    :deep(.el-input-number) {
      width: 88px;
    }
  }

  .mp-layout {
    display: grid;
    grid-template-columns: 1fr 220px;
    gap: 16px;
    align-items: start;
  }

  .mp-form-item {
    margin-bottom: 12px;
  }

  @media (max-width: 960px) {
    .mp-layout {
      grid-template-columns: 1fr;
    }
  }
</style>
