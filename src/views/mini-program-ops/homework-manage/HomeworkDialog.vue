<template>
  <ElDialog
    :model-value="modelValue"
    :title="form.id ? '编辑作业草稿' : '新建作业草稿'"
    width="640px"
    destroy-on-close
    @close="emit('update:modelValue', false)"
    @closed="reset"
  >
    <ElForm ref="formRef" :model="form" :rules="rules" label-width="100px">
      <ElFormItem label="作业标题" prop="title">
        <ElInput v-model="form.title" maxlength="40" show-word-limit placeholder="请输入标题" />
      </ElFormItem>
      <ElFormItem label="作业类型" prop="kind">
        <ElRadioGroup v-model="form.kind" @change="onKindChange">
          <ElRadioButton value="strategy">软件执行型</ElRadioButton>
          <ElRadioButton value="wecom">企微消息互动型</ElRadioButton>
        </ElRadioGroup>
      </ElFormItem>
      <ElFormItem label="布置范围" prop="scope">
        <ElRadioGroup v-model="form.scope">
          <ElRadioButton value="term_lesson">整期次课次</ElRadioButton>
          <ElRadioButton value="students">指定学员</ElRadioButton>
          <ElRadioButton value="my_customers">我的客户</ElRadioButton>
        </ElRadioGroup>
      </ElFormItem>
      <ElFormItem label="期次" prop="termName">
        <ElSelect v-model="form.termName" filterable placeholder="请选择期次" style="width: 100%">
          <ElOption v-for="item in terms" :key="item" :label="item" :value="item" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="课次" prop="lessonName">
        <ElSelect v-model="form.lessonName" placeholder="请选择课次" style="width: 100%">
          <ElOption v-for="item in lessons" :key="item" :label="item" :value="item" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem v-if="form.kind === 'strategy'" label="策略名称" prop="strategyNames" required>
        <ElSelect
          v-model="form.strategyNames"
          multiple
          collapse-tags
          collapse-tags-tooltip
          filterable
          placeholder="请选择回测策略"
          style="width: 100%"
        >
          <ElOption v-for="item in strategies" :key="item" :label="item" :value="item" />
        </ElSelect>
        <div class="field-tip">匹配对应策略的回测埋点数据，支持多选</div>
      </ElFormItem>
      <ElFormItem v-if="form.kind === 'wecom'" label="作业内容" prop="wecomText" required>
        <ElInput
          v-model="form.wecomText"
          type="textarea"
          :rows="3"
          maxlength="200"
          show-word-limit
          placeholder="学员企微可见的作业说明"
        />
      </ElFormItem>
      <ElFormItem
        v-if="form.kind === 'wecom'"
        label="回收关键词"
        prop="collectKeywords"
        required
      >
        <KeywordTagInput
          v-model="form.collectKeywords"
          :max-count="COLLECT_KEYWORD_MAX_COUNT"
          :max-length="COLLECT_KEYWORD_MAX_LENGTH"
          placeholder="输入关键词，如：A、B"
          hint="客户回复任一命中即完成；最多 20 个，单个 20 字以内"
          :empty-message="RULE_MESSAGE.collectKeywordEmpty"
          :too-many-message="RULE_MESSAGE.collectKeywordsTooMany"
          :too-long-message="RULE_MESSAGE.collectKeywordTooLong"
          duplicate-message="该关键词已添加"
        />
      </ElFormItem>
      <ElFormItem v-if="form.scope === 'students'" label="指定学员">
        <ElInput
          v-model="form.studentNames"
          type="textarea"
          :rows="2"
          placeholder="原型示意：多名学员用顿号分隔"
        />
      </ElFormItem>
      <ElFormItem label="截止时间" prop="deadline">
        <ElDatePicker
          v-model="form.deadline"
          type="datetime"
          value-format="YYYY-MM-DD HH:mm:ss"
          placeholder="选择截止时间"
          style="width: 100%"
        />
      </ElFormItem>
      <ElFormItem label="计划归档时间">
        <ElDatePicker
          v-model="form.plannedArchiveTime"
          type="datetime"
          value-format="YYYY-MM-DD HH:mm:ss"
          placeholder="选填；到点自动归档"
          clearable
          style="width: 100%"
        />
      </ElFormItem>
      <ElFormItem v-if="form.kind === 'strategy'" label="说明">
        <ElInput v-model="form.description" type="textarea" :rows="2" placeholder="学员可见说明" />
      </ElFormItem>
    </ElForm>
    <template #footer>
      <ElButton @click="emit('update:modelValue', false)">取消</ElButton>
      <ElButton type="primary" :loading="saving" @click="submit">保存草稿</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import type { FormInstance, FormRules } from 'element-plus'
  import { ElMessage } from 'element-plus'
  import { computed, reactive, ref, watch } from 'vue'
  import { fetchTermLessonOptions, saveHomeworkTask } from '@/api/mini-program-ops'
  import KeywordTagInput from '../components/KeywordTagInput.vue'
  import type { HomeworkTask, HomeworkTaskForm } from '@/types/mini-program-ops'
  import {
    COLLECT_KEYWORD_MAX_COUNT,
    COLLECT_KEYWORD_MAX_LENGTH,
    RULE_MESSAGE
  } from '@/types/mini-program-ops-format'

  const props = defineProps<{
    modelValue: boolean
    editRow: HomeworkTask | null
  }>()

  const emit = defineEmits<{
    'update:modelValue': [boolean]
    saved: []
  }>()

  defineOptions({ name: 'HomeworkManageDialog' })

  const formRef = ref<FormInstance>()
  const saving = ref(false)
  const terms = ref<string[]>([])
  const lessons = ref<string[]>([])
  const strategies = ref<string[]>([])

  const form = reactive<HomeworkTaskForm>({
    title: '',
    kind: 'strategy',
    scope: 'term_lesson',
    termName: '',
    lessonName: '',
    strategyName: '',
    strategyNames: [],
    wecomText: '',
    collectKeywords: [],
    deadline: '',
    plannedArchiveTime: '',
    description: '',
    studentNames: ''
  })

  const rules = computed<FormRules>(() => ({
    title: [{ required: true, message: '请填写标题', trigger: 'blur' }],
    kind: [{ required: true, message: '请选择类型', trigger: 'change' }],
    scope: [{ required: true, message: '请选择范围', trigger: 'change' }],
    termName: [{ required: true, message: '请选择期次', trigger: 'change' }],
    lessonName: [{ required: true, message: '请选择课次', trigger: 'change' }],
    deadline: [{ required: true, message: '请选择截止时间', trigger: 'change' }],
    strategyNames:
      form.kind === 'strategy'
        ? [
            {
              validator: (_rule, value, callback) => {
                const names = ((value || []) as string[])
                  .map((item) => String(item).trim())
                  .filter(Boolean)
                if (!names.length) {
                  callback(new Error(RULE_MESSAGE.strategyNamesRequired))
                  return
                }
                callback()
              },
              trigger: 'change'
            }
          ]
        : [],
    wecomText:
      form.kind === 'wecom' ? [{ required: true, message: '请填写作业内容', trigger: 'blur' }] : [],
    collectKeywords:
      form.kind === 'wecom'
        ? [
            {
              validator: (_rule, value, callback) => {
                const keywords = ((value || []) as string[]).map((item) => String(item).trim())
                if (!keywords.length) {
                  callback(new Error(RULE_MESSAGE.collectKeywordsRequired))
                  return
                }
                if (keywords.length > COLLECT_KEYWORD_MAX_COUNT) {
                  callback(new Error(RULE_MESSAGE.collectKeywordsTooMany))
                  return
                }
                if (keywords.some((item) => !item)) {
                  callback(new Error(RULE_MESSAGE.collectKeywordEmpty))
                  return
                }
                if (keywords.some((item) => item.length > COLLECT_KEYWORD_MAX_LENGTH)) {
                  callback(new Error(RULE_MESSAGE.collectKeywordTooLong))
                  return
                }
                callback()
              },
              trigger: 'change'
            }
          ]
        : []
  }))

  function onKindChange(kind: string | number | boolean | undefined) {
    if (kind !== 'strategy') {
      form.strategyName = ''
      form.strategyNames = []
    }
    if (kind !== 'wecom') {
      form.wecomText = ''
      form.collectKeywords = []
    }
  }

  function reset() {
    form.id = undefined
    form.title = ''
    form.kind = 'strategy'
    form.scope = 'term_lesson'
    form.termName = ''
    form.lessonName = ''
    form.strategyName = ''
    form.strategyNames = []
    form.wecomText = ''
    form.collectKeywords = []
    form.deadline = ''
    form.plannedArchiveTime = ''
    form.description = ''
    form.studentNames = ''
    formRef.value?.clearValidate()
  }

  function fill(row: HomeworkTask) {
    form.id = row.id
    form.title = row.title
    form.kind = row.kind
    form.scope = row.scope
    form.termName = row.termName
    form.lessonName = row.lessonName
    form.strategyNames = row.strategyNames?.length
      ? [...row.strategyNames]
      : row.strategyName
        ? [row.strategyName]
        : []
    form.strategyName = form.strategyNames[0] || ''
    form.wecomText = row.wecomText || row.description || ''
    form.collectKeywords = [...(row.collectKeywords || [])]
    form.deadline = row.deadline
    form.plannedArchiveTime = row.plannedArchiveTime || ''
    form.description = row.description || ''
  }

  async function loadOptions() {
    const termRes = await fetchTermLessonOptions()
    terms.value = termRes.data.terms
    lessons.value = termRes.data.lessons
    strategies.value = termRes.data.strategies || []
  }

  async function submit() {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return
    if (form.kind !== 'strategy' && form.kind !== 'wecom') {
      ElMessage.error('仅支持软件执行型或企微消息互动型')
      return
    }
    saving.value = true
    try {
      const payload: HomeworkTaskForm = { ...form }
      if (payload.kind === 'strategy') {
        payload.strategyNames = (payload.strategyNames || [])
          .map((item) => String(item).trim())
          .filter(Boolean)
        payload.strategyName = payload.strategyNames[0]
      } else {
        payload.strategyName = undefined
        payload.strategyNames = undefined
        payload.description = payload.wecomText
      }
      payload.questionIds = undefined
      payload.maxImages = undefined
      payload.uploadHint = undefined
      await saveHomeworkTask(payload)
      ElMessage.success('草稿已保存')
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
    async (open) => {
      if (!open) return
      await loadOptions()
      if (props.editRow) fill(props.editRow)
      else reset()
    }
  )
</script>
