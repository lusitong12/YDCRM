<template>
  <ElDialog
    :model-value="visible"
    :title="mode === 'create' ? '新增自定义行为' : '编辑自定义行为'"
    width="680px"
    destroy-on-close
    @update:model-value="emit('update:visible', $event)"
  >
    <ElAlert
      type="warning"
      :closable="false"
      show-icon
      title="自定义语义将经模型识别，描述请尽量清晰；可先润色再保存。"
      class="top-alert"
    />
    <ElScrollbar max-height="65vh">
      <ElForm ref="formRef" :model="form" :rules="rules" label-width="108px">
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
        <ElFormItem label="行为描述" prop="semanticDef">
          <div class="desc-toolbar">
            <ElButton size="small" :loading="polishing" @click="handlePolish">AI 润色</ElButton>
          </div>
          <ElInput
            v-model="form.semanticDef"
            type="textarea"
            :rows="8"
            maxlength="5000"
            show-word-limit
            placeholder="描述希望捕捉的客户话术或意图，保存前建议先润色"
          />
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
  import { polishAiBehaviorDescription, saveAiBehavior } from '@/api/ai-behavior'
  import {
    DATA_SOURCE_LABEL,
    needDept,
    type AiBehaviorItem,
    type BehaviorDataSource,
    type BehaviorStatus
  } from '@/types/ai-behavior'

  const props = defineProps<{
    visible: boolean
    mode: 'create' | 'edit'
    record?: AiBehaviorItem | null
    deptOptions: Array<{ id: string; name: string }>
  }>()

  const emit = defineEmits<{
    'update:visible': [value: boolean]
    saved: []
  }>()

  const formRef = ref<FormInstance>()
  const saving = ref(false)
  const polishing = ref(false)
  const form = reactive({
    id: 0,
    action: '',
    dataSources: [] as BehaviorDataSource[],
    deptIds: [] as string[],
    semanticDef: '',
    status: 'enabled' as BehaviorStatus
  })

  const showDept = computed(() => needDept(form.dataSources))

  const validateDept = (_r: unknown, _v: unknown, cb: (e?: Error) => void) => {
    if (showDept.value && !form.deptIds.length) {
      cb(new Error('请选择适用部门'))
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
    semanticDef: [
      { required: true, message: '请填写行为描述', trigger: 'blur' },
      { max: 5000, message: '行为描述最多5000字', trigger: 'blur' }
    ]
  }

  function resetForm() {
    form.id = 0
    form.action = ''
    form.dataSources = []
    form.deptIds = []
    form.semanticDef = ''
    form.status = 'enabled'
  }

  function fillForm(record: AiBehaviorItem) {
    form.id = record.id
    form.action = record.action
    form.dataSources = [...record.dataSources]
    form.deptIds = [...record.deptIds]
    form.semanticDef = record.semanticDef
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

  async function handlePolish() {
    const raw = form.semanticDef.trim()
    if (!raw) {
      ElMessage.warning('请先填写行为描述')
      return
    }
    polishing.value = true
    try {
      const res = await polishAiBehaviorDescription(raw)
      form.semanticDef = res.data.text
      ElMessage.success('润色完成，请确认后保存')
    } catch (error: any) {
      ElMessage.error(error.message || '润色失败')
    } finally {
      polishing.value = false
    }
  }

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
        captureType: 'semantic',
        behaviorOrigin: 'custom',
        semanticDef: form.semanticDef.trim(),
        keywords: [],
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
  .top-alert {
    margin-bottom: 16px;
  }

  .desc-toolbar {
    margin-bottom: 8px;
  }
</style>