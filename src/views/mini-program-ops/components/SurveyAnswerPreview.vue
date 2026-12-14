<!-- 外渠/内渠问卷回收：逐题只读展示（无答题匹配） -->
<template>
  <div class="survey-preview">
    <div v-if="title" class="survey-preview__title">{{ title }}</div>
    <p v-if="meta" class="survey-preview__meta">{{ meta }}</p>
    <ElEmpty v-if="!answers?.length" description="暂无回收答卷" />
    <div v-for="item in answers" :key="item.questionNo" class="survey-preview__item">
      <div class="survey-preview__q">
        <span class="survey-preview__no">Q{{ item.questionNo }}</span>
        {{ item.title }}
      </div>
      <div class="survey-preview__a">{{ item.answerDisplay || '—' }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import type { SurveyAnswerItem } from '@/types/mini-program-ops'

  defineProps<{
    title?: string
    meta?: string
    answers?: SurveyAnswerItem[]
  }>()
</script>

<style scoped lang="scss">
  .survey-preview__title {
    margin-bottom: 4px;
    font-size: 14px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }

  .survey-preview__meta {
    margin: 0 0 12px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .survey-preview__item {
    padding: 10px 0;
    border-bottom: 1px solid var(--el-border-color-lighter);

    &:last-child {
      border-bottom: none;
    }
  }

  .survey-preview__q {
    margin-bottom: 6px;
    font-size: 13px;
    line-height: 1.5;
    color: var(--el-text-color-primary);
  }

  .survey-preview__no {
    margin-right: 6px;
    font-weight: 600;
    color: var(--el-color-primary);
  }

  .survey-preview__a {
    padding: 8px 10px;
    font-size: 13px;
    line-height: 1.5;
    color: var(--el-text-color-regular);
    background: var(--el-fill-color-light);
    border-radius: 4px;
  }
</style>
