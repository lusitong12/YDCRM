<template>
  <ElDialog
    :model-value="modelValue"
    title="发送内容"
    width="640px"
    class="task-send-content-dialog"
    destroy-on-close
    @close="emit('update:modelValue', false)"
  >
    <ElTabs v-model="activeTab" class="kind-tabs">
      <ElTabPane v-for="tab in tabs" :key="tab.name" :label="tab.label" :name="tab.name" />
    </ElTabs>

    <div v-if="activeTab === 'text'" class="panel">
      <TextInsertToolbar v-model="draftText" :get-textarea="getDraftTextarea" />
      <ElInput
        ref="draftTextInputRef"
        v-model="draftText"
        type="textarea"
        :rows="8"
        :placeholder="TASK_SEND_TEXT_PLACEHOLDER"
      />
    </div>
    <div v-else class="panel">
      <ElUpload
        class="uploader"
        drag
        action="#"
        :auto-upload="false"
        :show-file-list="false"
        @change="onUploadChange"
      >
        <ElIcon class="upload-icon"><UploadFilled /></ElIcon>
        <p class="upload-title">点击或将文件拖拽到此处添加</p>
        <p class="upload-hint">{{ uploadHint }}</p>
      </ElUpload>
      <div v-if="draftFileName" class="picked-file"> 已选：{{ draftFileName }} </div>
    </div>

    <ElFormItem label="是否审核" class="review-field">
      <ElRadioGroup v-model="needReview">
        <ElRadio :value="true">是</ElRadio>
        <ElRadio :value="false">否</ElRadio>
      </ElRadioGroup>
      <span class="review-hint">选「是」则执行时需审核确认后发送</span>
    </ElFormItem>

    <template #footer>
      <ElButton @click="emit('update:modelValue', false)">取消</ElButton>
      <ElButton type="primary" @click="confirm">确定</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import { ElMessage, type InputInstance } from 'element-plus'
  import { UploadFilled } from '@element-plus/icons-vue'
  import type {
    MaterialKind,
    SopTemplateTaskContent,
    TaskSendContentTab
  } from '@/types/intelligent-sop'
  import {
    TASK_CONTENT_UPLOAD_HINT,
    TASK_SEND_CONTENT_TABS,
    TASK_SEND_TEXT_PLACEHOLDER
  } from '@/constants/intelligent-sop-task-send-content'
  import { taskContentFromCustom } from '@/utils/intelligent-sop-task-content'
  import TextInsertToolbar from './TextInsertToolbar.vue'

  const props = defineProps<{
    modelValue: boolean
  }>()

  const emit = defineEmits<{
    'update:modelValue': [boolean]
    add: [SopTemplateTaskContent]
  }>()

  const tabs = TASK_SEND_CONTENT_TABS
  const activeTab = ref<TaskSendContentTab>('text')
  const draftText = ref('')
  const draftFileName = ref('')
  const draftFileContent = ref('')
  const needReview = ref(true)
  const draftTextInputRef = ref<InputInstance>()

  function getDraftTextarea() {
    return draftTextInputRef.value?.textarea ?? null
  }

  const uploadHint = computed(() => {
    if (activeTab.value === 'text') return ''
    return TASK_CONTENT_UPLOAD_HINT[activeTab.value]
  })

  function tabLabel(tab: TaskSendContentTab) {
    return tabs.find((t) => t.name === tab)?.label ?? ''
  }

  function resetDrafts() {
    draftText.value = ''
    draftFileName.value = ''
    draftFileContent.value = ''
    needReview.value = true
  }

  function onUploadChange(file: { name?: string }) {
    const name = file.name || 'upload.bin'
    draftFileName.value = name
    const kind = activeTab.value as Exclude<MaterialKind, 'text'>
    if (kind === 'image') {
      draftFileContent.value = '/sop-materials/schedule-poster.svg'
    } else {
      draftFileContent.value = `mock://${kind}/${encodeURIComponent(name)}`
    }
    ElMessage.success('已添加文件')
  }

  function confirm() {
    if (activeTab.value === 'text') {
      const text = draftText.value.trim()
      if (!text) {
        ElMessage.warning('请输入要发送的文本')
        return
      }
      emit(
        'add',
        taskContentFromCustom('text', {
          title: '自定义文本',
          content: text,
          needReviewBeforeSend: needReview.value
        })
      )
      emit('update:modelValue', false)
      return
    }
    if (!draftFileContent.value) {
      ElMessage.warning('请上传文件')
      return
    }
    emit(
      'add',
      taskContentFromCustom(activeTab.value, {
        title: draftFileName.value || tabLabel(activeTab.value),
        content: draftFileContent.value,
        needReviewBeforeSend: needReview.value
      })
    )
    emit('update:modelValue', false)
  }

  watch(
    () => props.modelValue,
    (open) => {
      if (!open) return
      activeTab.value = 'text'
      resetDrafts()
    }
  )

  watch(activeTab, () => {
    draftFileName.value = ''
    draftFileContent.value = ''
    if (activeTab.value !== 'text') draftText.value = ''
  })
</script>

<style lang="scss" scoped>
  .kind-tabs {
    margin-bottom: 12px;
  }

  .panel {
    min-height: 200px;
  }

  .uploader {
    width: 100%;

    :deep(.el-upload-dragger) {
      padding: 28px 16px;
    }
  }

  .upload-icon {
    font-size: 42px;
    color: var(--el-color-warning);
  }

  .upload-title {
    margin: 8px 0 4px;
    font-size: 14px;
    color: var(--el-text-color-primary);
  }

  .upload-hint {
    margin: 4px 0 0;
    font-size: 12px;
    line-height: 1.5;
    color: var(--el-text-color-secondary);
    white-space: pre-line;
  }

  .picked-file {
    margin-top: 10px;
    font-size: 13px;
    color: var(--el-color-primary);
  }

  .review-field {
    margin: 16px 0 0;

    :deep(.el-form-item__content) {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }
  }

  .review-hint {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
</style>
