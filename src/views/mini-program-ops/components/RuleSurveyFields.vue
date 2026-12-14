<!-- 规则表单 · 问卷型（内渠 / 外渠） -->
<template>
  <div class="rule-survey-fields">
    <ElFormItem label="问卷渠道" prop="lesson.surveyChannel" required>
      <ElRadioGroup v-model="surveyChannel">
        <ElRadio value="volcano">火山问卷</ElRadio>
        <ElRadio value="admin">管理后台问卷</ElRadio>
        <ElRadio value="crm">系统内（CRM）</ElRadio>
      </ElRadioGroup>
      <p class="field-hint-block">
        火山/管理后台仅回收、无标答；系统内请先在「组卷管理」选题组卷，再在此关联并预览。
      </p>
    </ElFormItem>

    <template v-if="isExternal">
      <ElFormItem label="外部问卷 ID" prop="lesson.externalSurveyId" required>
        <ElInput v-model="externalSurveyId" maxlength="64" placeholder="如：V20260701-理念课测评" />
      </ElFormItem>
      <ElFormItem label="问卷名称" prop="lesson.externalSurveyName" required>
        <ElInput
          v-model="externalSurveyName"
          maxlength="60"
          show-word-limit
          placeholder="下发时快照，便于批改台识别"
        />
      </ElFormItem>
    </template>

    <template v-else>
      <ElFormItem label="关联组卷" prop="lesson.paperId" required>
        <div class="paper-picker">
          <ElInput
            :model-value="paperName || ''"
            readonly
            placeholder="请点击选择组卷"
            class="paper-picker__input"
          />
          <ElButton @click="pickOpen = true">选择组卷</ElButton>
          <ElButton :disabled="!paperId" @click="previewOpen = true">预览</ElButton>
        </div>
        <p class="field-hint-block">
          无合适问卷？请前往
          <ElButton link type="primary" @click="goCompose">组卷管理</ElButton>
          新建。
        </p>
      </ElFormItem>
      <PaperPreviewDialog v-model="previewOpen" :paper-id="paperId" title="问卷预览" />
      <PaperPickDialog v-model="pickOpen" @picked="onPaperPicked" />
    </template>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import type { SurveyChannel, TeachingPaper } from '@/types/mini-program-ops'
  import PaperPickDialog from './PaperPickDialog.vue'
  import PaperPreviewDialog from './PaperPreviewDialog.vue'

  const router = useRouter()
  const surveyChannel = defineModel<SurveyChannel | undefined>('surveyChannel', { required: true })
  const externalSurveyId = defineModel<string>('externalSurveyId')
  const externalSurveyName = defineModel<string>('externalSurveyName')
  const paperId = defineModel<number | undefined>('paperId')
  const paperName = defineModel<string>('paperName')

  const pickOpen = ref(false)
  const previewOpen = ref(false)

  const isExternal = computed(() => surveyChannel.value === 'volcano' || surveyChannel.value === 'admin')

  function onPaperPicked(paper: TeachingPaper) {
    paperId.value = paper.id
    paperName.value = paper.name
  }

  function goCompose() {
    router.push('/teaching-ops/paper-compose/list')
  }
</script>

<style scoped lang="scss">
  .field-hint-block {
    margin: 6px 0 0;
    font-size: 12px;
    line-height: 1.5;
    color: var(--el-text-color-secondary);
  }

  .paper-picker {
    display: flex;
    gap: 8px;
    width: 100%;
    align-items: center;

    &__input {
      flex: 1;
    }
  }
</style>
