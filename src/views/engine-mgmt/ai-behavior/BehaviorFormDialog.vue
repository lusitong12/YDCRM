<template>
  <ElDialog
    :model-value="visible"
    :title="mode === 'create' ? '新增关键词行为' : '编辑关键词行为'"
    width="640px"
    destroy-on-close
    @update:model-value="emit('update:visible', $event)"
    @closed="emit('closed')"
  >
    <ElScrollbar max-height="65vh">
      <ElForm ref="formRef" :model="form" :rules="rules" label-width="100px">
        <ElFormItem label="行为动作" prop="action">
          <ElInput v-model="form.action" maxlength="10" show-word-limit placeholder="最多10个字" />
        </ElFormItem>
        <ElFormItem label="数据源" prop="dataSources">
          <ElSelect
            v-model="form.dataSources"
            multiple
            collapse-tags
            style="width: 100%"
            placeholder="请选择"
            @change="onSourcesChange"
          >
            <ElOption
              v-for="(label, value) in DATA_SOURCE_LABEL"
              :key="value"
              :label="label"
              :value="value"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem v-if="showDept" label="适用部门" prop="deptIds">
          <ElSelect
            v-model="form.deptIds"
            multiple
            filterable
            collapse-tags
            style="width: 100%"
            placeholder="请选择部门"
          >
            <ElOption v-for="d in deptOptions" :key="d.id" :label="d.name" :value="d.id" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="关键词" prop="keywordText">
          <ElInput
            v-model="form.keywordText"
            type="textarea"
            :rows="4"
            placeholder="多个关键词用 | 或换行分隔，最多50个"
          />
          <p class="field-tip">当前 {{ keywordCount }} / 50 个，列表展示用 | 分隔</p>
        </ElFormItem>
        <ElFormItem v-if="mode === 'edit'" label="状态" prop="status">
          <ElRadioGroup v-model="form.status">
            <ElRadio value="enabled">启用</ElRadio>
            <ElRadio value="disabled">禁用</ElRadio>
          </ElRadioGroup>
        </ElFormItem>
      </ElForm>
    </ElScrollbar>
    <template #footer>
      <ElButton @click="emit('update:visible', false)">取消</ElButton>
      <ElButton type="primary" :loading="saving" @click="handleSave">保存</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
  import { computed, reactive, ref, watch } from 'vue'
  import { saveAiBehavior } from '@/api/ai-behavior'
  import {
    DATA_SOURCE_LABEL,
    needDept,
    type AiBehaviorItem,
    type BehaviorDataSource,
    type BehaviorStatus,
    type CaptureType
  } from '@/types/ai-behavior'

  const props = defineProps<{
    visible: boolean
    mode: 'create' | 'edit'
    record?: AiBehaviorItem | null
    deptOptions: Array<{ id: string; name: string }>
  }>()

  const emit = defineEmits<{
    'update:visible': [value: boolean]
    closed: []
    saved: []
  }>()

  const formRef = ref<FormInstance>()
  const saving = ref(false)
  const form = reactive({
    id: 0,
    action: '',
    dataSources: [] as BehaviorDataSource[],
    deptIds: [] as string[],
    captureType: 'keyword' as CaptureType,
    semanticDef: '',
    keywordText: '',
    status: 'enabled' as BehaviorStatus
  })

  const showDept = computed(() => needDept(form.dataSources))
  const keywordCount = computed(() => parseKeywords(form.keywordText).length)

  function parseKeywords(text: string) {
    return text
      .split(/[|\n]/)
      .map((k) => k.trim())
      .filter(Boolean)
  }

  const validateDept = (_r: unknown, _v: unknown, cb: (e?: Error) => void) => {
    if (showDept.value && !form.deptIds.length) {
      cb(new Error('请选择适用部门'))
      return
    }
    cb()
  }

  const validateKeyword = (_r: unknown, _v: unknown, cb: (e?: Error) => void) => {
    if (form.captureType !== 'keyword') {
      cb()
      return
    }
    const kws = parseKeywords(form.keywordText)
    if (!kws.length) {
      cb(new Error('请填写关键词'))
      return
    }
    if (kws.length > 50) {
      cb(new Error('关键词最多50个'))
      return
    }
    if (kws.some((k) => k.length > 50)) {
      cb(new Error('单个关键词最多50字'))
      return
    }
    cb()
  }

  const rules: FormRules = {
    action: [
      { required: true, message: '请填写行为动作', trigger: 'blur' },
      { max: 10, message: '行为动作最多10个字', trigger: 'blur' }
    ],
    dataSources: [
      { required: true, type: 'array', min: 1, message: '请选择数据源', trigger: 'change' }
    ],
    deptIds: [{ validator: validateDept, trigger: 'change' }],
    keywordText: [{ validator: validateKeyword, trigger: 'blur' }]
  }

  function resetForm() {
    form.id = 0
    form.action = ''
    form.dataSources = []
    form.deptIds = []
    form.captureType = 'keyword'
    form.semanticDef = ''
    form.keywordText = ''
    form.status = 'enabled'
  }

  function fillForm(record: AiBehaviorItem) {
    form.id = record.id
    form.action = record.action
    form.dataSources = [...record.dataSources]
    form.deptIds = [...record.deptIds]
    form.captureType = record.captureType
    form.semanticDef = record.semanticDef
    form.keywordText = record.keywords.join('|')
    form.status = record.status
  }

  function onSourcesChange() {
    if (!showDept.value) form.deptIds = []
  }

  watch(
    () => props.visible,
    (visible) => {
      if (!visible) return
      resetForm()
      if (props.mode === 'edit' && props.record) fillForm(props.record)
      formRef.value?.clearValidate()
    }
  )

  async function handleSave() {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return
    saving.value = true
    try {
      await saveAiBehavior({
        id: form.id || undefined,
        action: form.action.trim(),
        dataSources: [...form.dataSources],
        deptIds: showDept.value ? [...form.deptIds] : [],
        captureType: 'keyword',
        behaviorOrigin: 'keyword',
        semanticDef: '',
        keywords: parseKeywords(form.keywordText),
        status: props.mode === 'edit' ? form.status : 'enabled'
      })
      ElMessage.success('保存成功')
      emit('update:visible', false)
      emit('saved')
    } catch (error: any) {
      ElMessage.error(error.message || '保存失败')
    } finally {
      saving.value = false
    }
  }
</script>

<style lang="scss" scoped>
  .field-tip {
    margin: 6px 0 0;
    color: var(--el-text-color-secondary);
    font-size: 12px;
    line-height: 1.5;
  }
</style>
