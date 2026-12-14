<template>
  <ElDialog :model-value="modelValue" :title="title" width="640px" destroy-on-close @update:model-value="emit('update:modelValue', $event)">
    <div v-loading="loading">
      <p v-if="paper?.description" class="paper-desc">{{ paper.description }}</p>
      <ElEmpty v-if="!questions.length && !loading" description="暂无题目" />
      <div v-for="(q, idx) in questions" :key="q.id" class="q-block">
        <div class="q-title">
          <span>Q{{ idx + 1 }} · {{ q.title }}</span>
          <ElTag size="small" type="info">{{ QUESTION_TYPE_LABEL[q.type] }}</ElTag>
          <ElTag v-if="q.required" size="small" type="warning">必填</ElTag>
          <ElTag v-if="questionScore(q.id)" size="small">{{ questionScore(q.id) }} 分</ElTag>
        </div>
        <ul v-if="q.options?.length" class="q-options">
          <li v-for="opt in q.options" :key="opt.key">{{ opt.key.toUpperCase() }} · {{ opt.label }}</li>
        </ul>
        <ul v-else-if="q.fillBlanks?.length" class="q-ref">
          <li v-for="b in q.fillBlanks" :key="b.key">
            空{{ b.key }}（{{ b.score ?? 1 }} 分）· {{ b.label || '—' }}：参考答案 {{ b.answer }}
          </li>
        </ul>
        <p v-else-if="q.type === 'short' && q.answer" class="q-ref-line">参考答案：{{ q.answer }}</p>
      </div>
    </div>
    <template #footer>
      <ElButton @click="emit('update:modelValue', false)">关闭</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { watch, ref } from 'vue'
  import { ElMessage } from 'element-plus'
  import { fetchPaperDetail } from '@/api/mini-program-ops'
  import type { QuestionItem, TeachingPaper } from '@/types/mini-program-ops'
  import { QUESTION_TYPE_LABEL } from '@/types/mini-program-ops'

  const props = defineProps<{
    modelValue: boolean
    paperId?: number
    title?: string
  }>()

  const emit = defineEmits<{ 'update:modelValue': [boolean] }>()

  const loading = ref(false)
  const paper = ref<TeachingPaper | null>(null)
  const questions = ref<QuestionItem[]>([])

  function questionScore(qid: number) {
    return paper.value?.questionScores?.[qid]
  }

  async function load() {
    if (!props.paperId) {
      paper.value = null
      questions.value = []
      return
    }
    loading.value = true
    try {
      const res = await fetchPaperDetail(props.paperId)
      paper.value = res.data.paper
      questions.value = res.data.questions
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '加载失败')
    } finally {
      loading.value = false
    }
  }

  watch(
    () => [props.modelValue, props.paperId] as const,
    ([open]) => {
      if (open) load()
    }
  )
</script>

<style scoped lang="scss">
  .paper-desc {
    margin: 0 0 12px;
    font-size: 13px;
    color: var(--el-text-color-secondary);
  }

  .q-block {
    padding: 12px 0;
    border-bottom: 1px solid var(--el-border-color-lighter);

    &:last-child {
      border-bottom: none;
    }
  }

  .q-title {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
    margin-bottom: 8px;
    font-size: 14px;
    font-weight: 500;
  }

  .q-options,
  .q-ref {
    margin: 0;
    padding-left: 18px;
    font-size: 13px;
    line-height: 1.8;
    color: var(--el-text-color-regular);
  }

  .q-ref-line {
    margin: 0;
    font-size: 13px;
    color: var(--el-text-color-secondary);
  }
</style>
