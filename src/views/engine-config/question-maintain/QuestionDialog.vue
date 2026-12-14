<template>
  <ElDialog
    :model-value="modelValue"
    :title="title"
    width="720px"
    destroy-on-close
    @close="emit('update:modelValue', false)"
  >
    <ElScrollbar max-height="520px">
      <ElForm :model="form" label-width="96px" :disabled="readonly">
        <ElFormItem label="问题标题" required>
          <ElInput
            v-model="form.title"
            maxlength="100"
            show-word-limit
            placeholder="请填写问题标题"
          />
        </ElFormItem>
        <ElFormItem label="题型" required>
          <ElRadioGroup v-model="form.kind">
            <ElRadio value="single">单选</ElRadio>
            <ElRadio value="multiple">多选</ElRadio>
            <ElRadio value="fill">填空</ElRadio>
          </ElRadioGroup>
        </ElFormItem>
        <ElFormItem label="状态">
          <ElRadioGroup v-model="form.status">
            <ElRadio value="enabled">启用</ElRadio>
            <ElRadio value="disabled">禁用</ElRadio>
          </ElRadioGroup>
        </ElFormItem>
        <ElFormItem v-if="form.kind !== 'fill'" label="选项" required>
          <div class="option-list">
            <div v-for="(option, index) in form.options" :key="index" class="option-row">
              <ElRadio
                v-if="form.kind === 'single'"
                :model-value="singleCorrect"
                :value="index"
                @change="markSingle(index)"
              >
                正确
              </ElRadio>
              <ElCheckbox v-else v-model="option.correct">正确</ElCheckbox>
              <ElInput v-model="option.text" maxlength="50" placeholder="选项内容" />
              <ElButton
                link
                type="danger"
                :disabled="readonly || form.options.length <= 2"
                @click="removeOption(index)"
              >
                删除
              </ElButton>
            </div>
            <ElButton :disabled="readonly || form.options.length >= 10" @click="addOption"
              >添加选项</ElButton
            >
            <div class="field-tip"
              >单选只能有一个正确答案；多选至少一个。最少 2 个，最多 10 个。</div
            >
          </div>
        </ElFormItem>
        <template v-else>
          <ElFormItem label="填空方式" required>
            <ElRadioGroup v-model="form.fillMode">
              <ElRadio value="number">数值</ElRadio>
              <ElRadio value="keyword">关键字</ElRadio>
            </ElRadioGroup>
          </ElFormItem>
          <ElFormItem v-if="form.fillMode === 'number'" label="数值答案" required>
            <ElInput
              v-model="form.numberAnswer"
              placeholder="如 300 或 98.5"
              style="width: 220px"
            />
            <div class="field-tip">填写标准数值，支持整数和小数。</div>
          </ElFormItem>
          <ElFormItem v-else label="关键字" required>
            <div class="keyword-box">
              <div class="keyword-add">
                <ElInput
                  v-model="keywordDraft"
                  maxlength="20"
                  placeholder="输入关键字后确认"
                  style="width: 240px"
                  @keyup.enter="addKeyword"
                />
                <ElButton :disabled="readonly" @click="addKeyword">确认</ElButton>
              </div>
              <div class="keyword-tags">
                <ElTag
                  v-for="word in form.keywords"
                  :key="word"
                  :closable="!readonly"
                  @close="removeKeyword(word)"
                >
                  {{ word }}
                </ElTag>
              </div>
              <div class="field-tip">命中任一关键字即正确。最多 20 个，单个 20 字以内。</div>
            </div>
          </ElFormItem>
        </template>
        <ElFormItem label="备注">
          <ElInput
            v-model="form.remark"
            type="textarea"
            maxlength="200"
            show-word-limit
            :rows="3"
          />
        </ElFormItem>
      </ElForm>
    </ElScrollbar>
    <template #footer>
      <ElButton @click="emit('update:modelValue', false)">{{
        readonly ? '关闭' : '取消'
      }}</ElButton>
      <ElButton v-if="!readonly" type="primary" :loading="saving" @click="handleSave"
        >保存</ElButton
      >
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  /** 问题维护新增、编辑、查看弹窗 */
  import { ElMessage } from 'element-plus'
  import { computed, reactive, ref, watch } from 'vue'
  import { saveQuestionMaintain } from '@/api/question-maintain'
  import type {
    QuestionKind,
    QuestionMaintainItem,
    QuestionStatus
  } from '@/types/question-maintain'
  import { validateKeyword, validateQuestionForm } from './rules'

  const props = defineProps<{
    modelValue: boolean
    mode: 'create' | 'edit' | 'view'
    row: QuestionMaintainItem | null
  }>()

  const emit = defineEmits<{
    'update:modelValue': [value: boolean]
    saved: []
  }>()

  const saving = ref(false)
  const keywordDraft = ref('')
  const readonly = computed(() => props.mode === 'view')
  const title = computed(() => {
    if (props.mode === 'view') return '查看问题'
    return props.mode === 'edit' ? '编辑问题' : '新增问题'
  })

  const form = reactive({
    id: '',
    title: '',
    kind: 'single' as QuestionKind,
    status: 'enabled' as QuestionStatus,
    remark: '',
    options: [
      { text: '', correct: true },
      { text: '', correct: false }
    ],
    fillMode: 'number' as 'number' | 'keyword',
    numberAnswer: '',
    keywords: [] as string[]
  })

  const singleCorrect = computed(() => form.options.findIndex((item) => item.correct))

  function resetForm() {
    const row = props.row
    form.id = row?.id || ''
    form.title = row?.title || ''
    form.kind = row?.kind || 'single'
    form.status = row?.status || 'enabled'
    form.remark = row?.remark || ''
    form.options = row?.options.length
      ? row.options.map((item) => ({ ...item }))
      : [
          { text: '', correct: true },
          { text: '', correct: false }
        ]
    form.fillMode = row?.fillMode || 'number'
    form.numberAnswer = row?.numberAnswer || ''
    form.keywords = row?.keywords ? [...row.keywords] : []
    keywordDraft.value = ''
  }

  watch(
    () => props.modelValue,
    (open) => {
      if (open) resetForm()
    }
  )

  /** 单选只保留一个正确答案 */
  function markSingle(index: number) {
    form.options.forEach((item, current) => {
      item.correct = current === index
    })
  }

  watch(
    () => form.kind,
    (kind) => {
      if (kind === 'fill') return
      if (form.options.length < 2) {
        form.options = [
          { text: '', correct: true },
          { text: '', correct: false }
        ]
        return
      }
      if (kind === 'single') markSingle(Math.max(singleCorrect.value, 0))
    }
  )

  function addOption() {
    if (form.options.length >= 10) return
    form.options.push({ text: '', correct: false })
  }

  function removeOption(index: number) {
    if (form.options.length <= 2) return
    form.options.splice(index, 1)
    if (form.kind === 'single' && !form.options.some((item) => item.correct)) {
      form.options[0].correct = true
    }
  }

  function addKeyword() {
    const message = validateKeyword(keywordDraft.value, form.keywords)
    if (message) {
      ElMessage.warning(message)
      return
    }
    form.keywords.push(keywordDraft.value.trim())
    keywordDraft.value = ''
  }

  function removeKeyword(word: string) {
    form.keywords = form.keywords.filter((item) => item !== word)
  }

  async function handleSave() {
    const message = validateQuestionForm(form)
    if (message) {
      ElMessage.warning(message)
      return
    }
    saving.value = true
    try {
      await saveQuestionMaintain({
        id: form.id || undefined,
        title: form.title,
        kind: form.kind,
        status: form.status,
        remark: form.remark,
        options: form.options,
        fillMode: form.kind === 'fill' ? form.fillMode : '',
        numberAnswer: form.numberAnswer,
        keywords: form.keywords
      })
      ElMessage.success('保存成功')
      emit('update:modelValue', false)
      emit('saved')
    } catch (error) {
      ElMessage.error(error instanceof Error ? error.message : '保存失败')
    } finally {
      saving.value = false
    }
  }
</script>

<style lang="scss" scoped>
  .option-list,
  .keyword-box {
    width: 100%;
  }

  .option-row,
  .keyword-add {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;
  }

  .option-row :deep(.el-input) {
    flex: 1;
  }

  .keyword-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 8px;
  }

  .field-tip {
    color: var(--el-text-color-secondary);
    font-size: 12px;
    line-height: 1.5;
  }
</style>
