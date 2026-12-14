<template>
  <ElDialog
    :model-value="modelValue"
    :title="form.id ? '编辑组卷' : '新建组卷'"
    width="820px"
    destroy-on-close
    @update:model-value="emit('update:modelValue', $event)"
    @closed="reset"
  >
    <ElForm ref="formRef" :model="form" :rules="rules" label-width="90px">
      <ElFormItem label="问卷名称" prop="name">
        <ElInput v-model="form.name" maxlength="40" show-word-limit placeholder="如：理念课学习测评" />
      </ElFormItem>
      <ElFormItem label="说明" prop="description">
        <ElInput v-model="form.description" type="textarea" :rows="2" maxlength="200" show-word-limit />
      </ElFormItem>
      <ElFormItem label="状态" prop="status">
        <ElRadioGroup v-model="form.status">
          <ElRadio value="enabled">启用</ElRadio>
          <ElRadio value="disabled">停用</ElRadio>
        </ElRadioGroup>
      </ElFormItem>
      <ElFormItem label="题目" prop="questionIds" required>
        <ElTransfer
          v-model="form.questionIds"
          :data="transferData"
          :titles="['题库（启用）', '本卷题目']"
          filterable
          filter-placeholder="搜索题目标题"
          @change="syncScoresFromSelection"
        />
      </ElFormItem>
      <ElFormItem v-if="form.questionIds.length" label="分值设置">
        <ElTable :data="scoreRows" size="small" max-height="280">
          <ElTableColumn prop="title" label="题目" min-width="180" show-overflow-tooltip />
          <ElTableColumn label="题型" width="80">
            <template #default="{ row }">
              <ElTag size="small">{{ row.typeLabel }}</ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn label="分值" width="120">
            <template #default="{ row }">
              <ElInputNumber
                v-if="!row.isFill"
                :model-value="form.questionScores?.[row.id] ?? row.defaultScore"
                :min="1"
                :max="100"
                :controls="false"
                @update:model-value="(v) => setQuestionScore(row.id, v)"
              />
              <span v-else>{{ row.defaultScore }} 分</span>
            </template>
          </ElTableColumn>
        </ElTable>
        <div v-for="row in fillScoreRows" :key="row.id" class="fill-score-block">
          <div class="fill-score-block__title">{{ row.title }} · 按空计分</div>
          <ElTable :data="row.blanks" size="small">
            <ElTableColumn prop="label" label="空位" min-width="120" />
            <ElTableColumn prop="answer" label="参考答案" min-width="140" show-overflow-tooltip />
            <ElTableColumn label="分值" width="100">
              <template #default="{ row: blank }">
                <ElInputNumber
                  :model-value="blankScoreValue(row.id, blank.key, blank.defaultScore)"
                  :min="1"
                  :max="20"
                  :controls="false"
                  @update:model-value="(v) => setBlankScore(row.id, blank.key, v, blank.defaultScore)"
                />
              </template>
            </ElTableColumn>
          </ElTable>
        </div>
        <p class="score-tip">卷面总分：{{ totalScore }} 分</p>
      </ElFormItem>
    </ElForm>
    <template #footer>
      <ElButton @click="emit('update:modelValue', false)">取消</ElButton>
      <ElButton type="primary" :loading="saving" @click="submit">保存</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
  import { computed, reactive, ref, watch } from 'vue'
  import { fetchEnabledQuestions, savePaper } from '@/api/mini-program-ops'
  import type { QuestionItem, TeachingPaper, TeachingPaperForm } from '@/types/mini-program-ops'
  import {
    QUESTION_TYPE_LABEL,
    blankScoreOf,
    computeQuestionDefaultScore,
    resolvePaperQuestionScore
  } from '@/types/mini-program-ops-format'

  const props = defineProps<{
    modelValue: boolean
    editRow?: TeachingPaper | null
  }>()

  const emit = defineEmits<{ 'update:modelValue': [boolean]; saved: [] }>()

  const formRef = ref<FormInstance>()
  const saving = ref(false)
  const enabledQuestions = ref<QuestionItem[]>([])

  const form = reactive<TeachingPaperForm>({
    name: '',
    description: '',
    questionIds: [],
    questionScores: {},
    questionBlankScores: {},
    status: 'enabled'
  })

  const scoreRows = computed(() =>
    form.questionIds
      .map((id) => enabledQuestions.value.find((q) => q.id === id))
      .filter((q): q is QuestionItem => !!q)
      .map((q) => ({
        id: q.id,
        title: q.title,
        typeLabel: QUESTION_TYPE_LABEL[q.type],
        isFill: q.type === 'fill',
        defaultScore: resolvePaperQuestionScore(form, q)
      }))
  )

  const fillScoreRows = computed(() =>
    form.questionIds
      .map((id) => enabledQuestions.value.find((q) => q.id === id))
      .filter((q): q is QuestionItem => !!q && q.type === 'fill')
      .map((q) => ({
        id: q.id,
        title: q.title,
        blanks: (q.fillBlanks?.length ? q.fillBlanks : [{ key: '1', label: '空1', answer: q.answer || '' }]).map(
          (b) => ({
            key: b.key,
            label: b.label || `空${b.key}`,
            answer: b.answer,
            defaultScore: blankScoreOf(b)
          })
        )
      }))
  )

  const totalScore = computed(() =>
    scoreRows.value.reduce((sum, row) => {
      const q = enabledQuestions.value.find((item) => item.id === row.id)
      if (!q) return sum
      return sum + resolvePaperQuestionScore(form, q)
    }, 0)
  )

  function blankScoreValue(qid: number, blankKey: string, fallback: number) {
    return form.questionBlankScores?.[qid]?.[blankKey] ?? fallback
  }

  function setQuestionScore(id: number, val: number | undefined) {
    const score = Number(val)
    if (!form.questionScores) form.questionScores = {}
    if (Number.isFinite(score) && score > 0) form.questionScores[id] = score
    else delete form.questionScores[id]
  }

  function setBlankScore(qid: number, blankKey: string, val: number | undefined, fallback: number) {
    if (!form.questionBlankScores) form.questionBlankScores = {}
    if (!form.questionBlankScores[qid]) form.questionBlankScores[qid] = {}
    const score = Number(val)
    form.questionBlankScores[qid][blankKey] = Number.isFinite(score) && score > 0 ? score : fallback
    const q = enabledQuestions.value.find((item) => item.id === qid)
    if (q) {
      if (!form.questionScores) form.questionScores = {}
      form.questionScores[qid] = resolvePaperQuestionScore(form, q)
    }
  }

  function syncScoresFromSelection() {
    if (!form.questionScores) form.questionScores = {}
    if (!form.questionBlankScores) form.questionBlankScores = {}
    form.questionIds.forEach((id) => {
      const q = enabledQuestions.value.find((item) => item.id === id)
      if (!q) return
      if (q.type === 'fill') {
        const blanks = q.fillBlanks?.length ? q.fillBlanks : [{ key: '1', label: '', answer: q.answer || '' }]
        if (!form.questionBlankScores![id]) {
          form.questionBlankScores![id] = {}
          blanks.forEach((b) => {
            form.questionBlankScores![id][b.key] = blankScoreOf(b)
          })
        }
        const scores = form.questionScores!
        scores[id] = resolvePaperQuestionScore(form, q)
      } else if (!form.questionScores![id]) {
        form.questionScores![id] = computeQuestionDefaultScore(q)
      }
    })
    Object.keys(form.questionScores || {}).forEach((key) => {
      const id = Number(key)
      if (!form.questionIds.includes(id)) delete form.questionScores![id]
    })
    Object.keys(form.questionBlankScores).forEach((key) => {
      const id = Number(key)
      if (!form.questionIds.includes(id)) delete form.questionBlankScores![id]
    })
  }

  const rules: FormRules = {
    name: [{ required: true, message: '请填写问卷名称', trigger: 'blur' }],
    questionIds: [
      {
        validator: (_r, val, cb) => {
          if (!val?.length) cb(new Error('请至少选择 1 道题目'))
          else cb()
        },
        trigger: 'change'
      }
    ]
  }

  const transferData = computed(() =>
    enabledQuestions.value.map((q) => ({
      key: q.id,
      label: `[${QUESTION_TYPE_LABEL[q.type]}] ${q.title}`
    }))
  )

  function reset() {
    form.id = undefined
    form.name = ''
    form.description = ''
    form.questionIds = []
    form.questionScores = {}
    form.questionBlankScores = {}
    form.status = 'enabled'
  }

  watch(
    () => props.modelValue,
    async (open) => {
      if (!open) return
      const res = await fetchEnabledQuestions()
      enabledQuestions.value = res.data
      if (props.editRow) {
        form.id = props.editRow.id
        form.name = props.editRow.name
        form.description = props.editRow.description || ''
        form.questionIds = [...props.editRow.questionIds]
        form.questionScores = { ...(props.editRow.questionScores || {}) }
        form.questionBlankScores = props.editRow.questionBlankScores
          ? JSON.parse(JSON.stringify(props.editRow.questionBlankScores))
          : {}
        form.status = props.editRow.status
        syncScoresFromSelection()
      }
    }
  )

  async function submit() {
    await formRef.value?.validate()
    saving.value = true
    try {
      await savePaper({
        ...form,
        questionIds: [...form.questionIds],
        questionScores: { ...(form.questionScores || {}) },
        questionBlankScores: form.questionBlankScores
          ? JSON.parse(JSON.stringify(form.questionBlankScores))
          : undefined
      })
      ElMessage.success('保存成功')
      emit('saved')
      emit('update:modelValue', false)
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '保存失败')
    } finally {
      saving.value = false
    }
  }
</script>

<style scoped lang="scss">
  .score-tip {
    margin: 8px 0 0;
    font-size: 13px;
    font-weight: 500;
    color: var(--el-text-color-primary);
  }

  .fill-score-block {
    margin-top: 12px;
    padding: 10px 12px;
    background: var(--el-fill-color-light);
    border-radius: 6px;

    &__title {
      margin-bottom: 8px;
      font-size: 12px;
      color: var(--el-text-color-secondary);
    }
  }
</style>
