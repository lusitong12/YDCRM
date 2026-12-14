<template>
  <ElDialog
    :model-value="modelValue"
    :title="form.id ? '编辑题目' : '新增题目'"
    width="640px"
    destroy-on-close
    @close="emit('update:modelValue', false)"
    @closed="reset"
  >
    <ElForm ref="formRef" :model="form" :rules="rules" label-width="90px">
      <ElFormItem label="题目标题" prop="title">
        <ElInput
          v-model="form.title"
          maxlength="80"
          show-word-limit
          :placeholder="form.type === 'fill' ? '例：我关注{{1}}板块，理由是{{2}}' : '请输入题目标题'"
        />
        <p v-if="form.type === 'fill'" class="field-hint">{{ FILL_BLANK_PLACEHOLDER_HINT }}</p>
      </ElFormItem>
      <ElFormItem label="题型" prop="type">
        <ElRadioGroup v-model="form.type" @change="onTypeChange">
          <ElRadioButton value="single">单选</ElRadioButton>
          <ElRadioButton value="multiple">多选</ElRadioButton>
          <ElRadioButton value="fill">填空</ElRadioButton>
          <ElRadioButton value="short">简答</ElRadioButton>
        </ElRadioGroup>
      </ElFormItem>
      <ElFormItem v-if="needOptions" label="选项" prop="options" required>
        <div class="options-editor">
          <div v-for="(opt, idx) in form.options" :key="opt.key" class="option-row">
            <ElInput
              v-model="opt.label"
              :placeholder="`选项 ${opt.key.toUpperCase()}`"
              maxlength="40"
            />
            <ElButton
              link
              type="danger"
              :disabled="(form.options?.length || 0) <= 2"
              @click="removeOption(idx)"
            >
              删除
            </ElButton>
          </div>
          <ElButton
            v-if="(form.options?.length || 0) < 8"
            link
            type="primary"
            @click="addOption"
          >
            添加选项
          </ElButton>
        </div>
      </ElFormItem>
      <ElFormItem v-if="form.type === 'fill'" label="填空项" required>
        <div class="blanks-editor">
          <div v-for="(blank, idx) in fillBlanks" :key="blank.key" class="blank-row">
            <span class="blank-key">{{ blank.key }}</span>
            <ElInput v-model="blank.label" placeholder="空位说明" maxlength="40" />
            <ElInput v-model="blank.answer" placeholder="参考答案" maxlength="80" />
            <ElInputNumber
              v-model="blank.score"
              :min="1"
              :max="20"
              :controls="false"
              class="blank-score"
              placeholder="分"
            />
            <ElButton link type="danger" :disabled="fillBlanks.length <= 1" @click="removeBlank(idx)">
              删除
            </ElButton>
          </div>
          <ElButton v-if="fillBlanks.length < 6" link type="primary" @click="addBlank">添加填空</ElButton>
          <p class="fill-total">本题总分：{{ fillTotalScore }} 分（按空计分）</p>
        </div>
      </ElFormItem>
      <ElFormItem v-if="form.type === 'short'" label="参考答案" prop="answer" required>
        <ElInput
          v-model="form.answer"
          type="textarea"
          :rows="2"
          maxlength="200"
          show-word-limit
          placeholder="简答参考答案，供批改对照与统计归类"
        />
      </ElFormItem>
      <ElFormItem v-if="form.type !== 'fill'" label="分值" prop="score">
        <ElInputNumber v-model="form.score" :min="1" :max="100" :controls="false" />
        <span class="score-hint">组卷时可再调整</span>
      </ElFormItem>
      <ElFormItem v-if="form.type === 'single'" label="正确答案">
        <ElSelect v-model="form.answer" clearable placeholder="可选" style="width: 100%">
          <ElOption
            v-for="opt in form.options"
            :key="opt.key"
            :label="`${opt.key.toUpperCase()}. ${opt.label || '未填写'}`"
            :value="opt.key"
          />
        </ElSelect>
      </ElFormItem>
      <ElFormItem v-if="form.type === 'multiple'" label="正确答案">
        <ElSelect
          v-model="multiAnswer"
          multiple
          clearable
          placeholder="可选"
          style="width: 100%"
        >
          <ElOption
            v-for="opt in form.options"
            :key="opt.key"
            :label="`${opt.key.toUpperCase()}. ${opt.label || '未填写'}`"
            :value="opt.key"
          />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="必填">
        <ElSwitch v-model="form.required" />
      </ElFormItem>
      <ElFormItem label="状态" prop="status">
        <ElRadioGroup v-model="form.status">
          <ElRadio value="enabled">启用</ElRadio>
          <ElRadio value="disabled">停用</ElRadio>
        </ElRadioGroup>
      </ElFormItem>
    </ElForm>
    <template #footer>
      <ElButton @click="emit('update:modelValue', false)">取消</ElButton>
      <ElButton type="primary" :loading="saving" @click="submit">保存</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import type { FormInstance, FormRules } from 'element-plus'
  import { ElMessage } from 'element-plus'
  import { computed, reactive, ref, watch } from 'vue'
  import { saveQuestion } from '@/api/mini-program-ops'
  import { FILL_BLANK_PLACEHOLDER_HINT, computeFillQuestionScore } from '@/types/mini-program-ops-format'
  import type {
    QuestionFillBlank,
    QuestionForm,
    QuestionItem,
    QuestionOption,
    QuestionType
  } from '@/types/mini-program-ops'

  const props = defineProps<{
    modelValue: boolean
    editRow: QuestionItem | null
  }>()

  const emit = defineEmits<{
    'update:modelValue': [boolean]
    saved: []
  }>()

  defineOptions({ name: 'QuestionBankDialog' })

  const KEYS = 'abcdefgh'

  const formRef = ref<FormInstance>()
  const saving = ref(false)
  const multiAnswer = ref<string[]>([])

  const fillBlanks = ref<QuestionFillBlank[]>([{ key: '1', label: '', answer: '', score: 1 }])

  const fillTotalScore = computed(() => computeFillQuestionScore(fillBlanks.value))

  const form = reactive<QuestionForm>({
    title: '',
    type: 'single',
    options: defaultOptions(),
    answer: '',
    score: 5,
    required: true,
    status: 'enabled'
  })

  const needOptions = computed(() => form.type === 'single' || form.type === 'multiple')

  const rules = computed<FormRules>(() => ({
    title: [{ required: true, message: '请填写题目标题', trigger: 'blur' }],
    type: [{ required: true, message: '请选择题型', trigger: 'change' }],
    status: [{ required: true, message: '请选择状态', trigger: 'change' }],
    options: needOptions.value
      ? [
          {
            validator: (_r, _v, cb) => {
              const opts = form.options || []
              if (opts.length < 2) {
                cb(new Error('单选/多选至少需要 2 个选项'))
                return
              }
              if (opts.some((o) => !o.label?.trim())) {
                cb(new Error('请填写完整选项文案'))
                return
              }
              cb()
            },
            trigger: 'change'
          }
        ]
      : []
  }))

  function defaultOptions(): QuestionOption[] {
    return [
      { key: 'a', label: '' },
      { key: 'b', label: '' }
    ]
  }

  function onTypeChange(type: QuestionType | string | number | boolean | undefined) {
    const t = String(type) as QuestionType
    if (t === 'single' || t === 'multiple') {
      if (!form.options || form.options.length < 2) form.options = defaultOptions()
    } else if (t === 'fill') {
      form.options = undefined
      form.answer = ''
      multiAnswer.value = []
      if (!fillBlanks.value.length) fillBlanks.value = [{ key: '1', label: '', answer: '', score: 1 }]
    } else {
      form.options = undefined
      multiAnswer.value = []
      if (t === 'short') form.answer = form.answer || ''
    }
  }

  function addBlank() {
    const next = String(fillBlanks.value.length + 1)
    fillBlanks.value = [...fillBlanks.value, { key: next, label: '', answer: '', score: 1 }]
  }

  function removeBlank(idx: number) {
    if (fillBlanks.value.length <= 1) return
    fillBlanks.value = fillBlanks.value
      .filter((_, i) => i !== idx)
      .map((b, i) => ({ ...b, key: String(i + 1) }))
  }

  function addOption() {
    const opts = form.options || []
    const next = KEYS[opts.length]
    if (!next) return
    form.options = [...opts, { key: next, label: '' }]
  }

  function removeOption(idx: number) {
    const opts = form.options || []
    if (opts.length <= 2) return
    const removed = opts[idx]?.key
    form.options = opts
      .filter((_, i) => i !== idx)
      .map((o, i) => ({ ...o, key: KEYS[i] }))
    if (form.type === 'single' && form.answer === removed) form.answer = ''
    if (form.type === 'multiple') {
      multiAnswer.value = multiAnswer.value
        .filter((k) => k !== removed)
        .map((k) => {
          const oldIdx = KEYS.indexOf(k)
          return oldIdx > idx ? KEYS[oldIdx - 1] : k
        })
    }
  }

  function reset() {
    form.id = undefined
    form.title = ''
    form.type = 'single'
    form.options = defaultOptions()
    form.answer = ''
    form.score = 5
    form.required = true
    form.status = 'enabled'
    multiAnswer.value = []
    fillBlanks.value = [{ key: '1', label: '', answer: '', score: 1 }]
    formRef.value?.clearValidate()
  }

  function fill(row: QuestionItem) {
    form.id = row.id
    form.title = row.title
    form.type = row.type
    form.options =
      row.type === 'single' || row.type === 'multiple'
        ? (row.options || []).map((o) => ({ ...o }))
        : undefined
    if ((form.options?.length || 0) < 2 && needOptions.value) {
      form.options = defaultOptions()
    }
    form.answer = row.answer || ''
    form.score = row.score ?? 5
    form.required = row.required
    form.status = row.status
    fillBlanks.value =
      row.type === 'fill' && row.fillBlanks?.length
        ? row.fillBlanks.map((b) => ({ ...b }))
        : [{ key: '1', label: '填空', answer: row.answer || '' }]
    multiAnswer.value =
      row.type === 'multiple' && row.answer ? row.answer.split(',').filter(Boolean) : []
  }

  async function submit() {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return
    if (form.type === 'multiple') {
      form.answer = multiAnswer.value.join(',')
    }
    if (form.type === 'short') {
      form.options = undefined
      if (!form.answer?.trim()) {
        ElMessage.warning('请填写简答参考答案')
        return
      }
    }
    if (form.type === 'fill') {
      form.options = undefined
      const blanks = fillBlanks.value.map((b) => ({
        ...b,
        label: b.label?.trim(),
        answer: b.answer?.trim() || ''
      }))
      if (blanks.some((b) => !b.answer)) {
        ElMessage.warning('请为每个填空填写参考答案')
        return
      }
      form.fillBlanks = blanks.map((b) => ({
        ...b,
        score: Number(b.score) > 0 ? Number(b.score) : 1
      }))
      form.answer = blanks[0]?.answer
      form.score = fillTotalScore.value
    }
    saving.value = true
    try {
      await saveQuestion({ ...form, options: form.options ? [...form.options] : undefined })
      ElMessage.success('保存成功')
      emit('update:modelValue', false)
      emit('saved')
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '保存失败')
    } finally {
      saving.value = false
    }
  }

  watch(
    () => props.modelValue,
    (open) => {
      if (!open) return
      if (props.editRow) fill(props.editRow)
      else reset()
    }
  )
</script>

<style scoped lang="scss">
  .options-editor {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .option-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .blanks-editor {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .field-hint {
    margin: 6px 0 0;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .blank-row {
    display: grid;
    grid-template-columns: 28px 1fr 1fr 72px auto;
    gap: 8px;
    align-items: center;
  }

  .blank-key {
    font-size: 13px;
    color: var(--el-text-color-secondary);
    text-align: center;
  }

  .blank-score {
    width: 72px;
  }

  .fill-total {
    margin: 4px 0 0;
    font-size: 13px;
    font-weight: 500;
    color: var(--el-text-color-primary);
  }

  .score-hint {
    margin-left: 8px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
</style>
