<template>
  <ElDialog
    :model-value="visible"
    :title="dialogTitle"
    width="680px"
    destroy-on-close
    @update:model-value="emit('update:visible', $event)"
  >
    <ElAlert
      v-if="mode === 'create'"
      type="info"
      :closable="false"
      show-icon
      title="预设行为由系统维护识别规则，仅需配置数据源与适用部门。"
      class="top-alert"
    />
    <ElScrollbar max-height="65vh">
      <ElForm ref="formRef" :model="form" :rules="rules" label-width="108px">
        <ElFormItem label="预设行为" prop="presetCode">
          <ElSelect
            v-model="form.presetCode"
            filterable
            :disabled="readonly"
            style="width: 100%"
            placeholder="请选择预设"
            @change="onPresetChange"
          >
            <ElOption
              v-for="p in AI_BEHAVIOR_PRESETS"
              :key="p.code"
              :label="`${p.action}（${p.category}）`"
              :value="p.code"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem v-if="selectedPreset" label="典型场景">
          <span class="readonly-text">{{ selectedPreset.sceneHint }}</span>
        </ElFormItem>
        <ElFormItem label="行为动作">
          <span class="readonly-text">{{ selectedPreset?.action || '—' }}</span>
        </ElFormItem>
        <ElFormItem label="语义定义">
          <ElInput
            :model-value="selectedPreset?.semanticDef || ''"
            type="textarea"
            :rows="6"
            readonly
            placeholder="选择预设后展示"
          />
        </ElFormItem>
        <ElFormItem label="数据源" prop="dataSources">
          <ElSelect
            v-model="form.dataSources"
            multiple
            collapse-tags
            :disabled="readonly"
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
            :disabled="readonly"
            style="width: 100%"
            placeholder="请选择部门"
          >
            <ElOption v-for="d in deptOptions" :key="d.id" :label="d.name" :value="d.id" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem v-if="mode === 'view' && record" label="状态">
          <ElTag :type="record.status === 'enabled' ? 'success' : 'info'" size="small">
            {{ record.status === 'enabled' ? '启用' : '禁用' }}
          </ElTag>
        </ElFormItem>
      </ElForm>
    </ElScrollbar>
    <template #footer>
      <ElButton @click="emit('update:visible', false)">{{ readonly ? '关闭' : '取消' }}</ElButton>
      <ElButton v-if="!readonly" type="primary" :loading="saving" @click="handleSave">保存</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
  import { computed, reactive, ref, watch } from 'vue'
  import { saveAiBehavior } from '@/api/ai-behavior'
  import { AI_BEHAVIOR_PRESETS, findPresetByCode } from '@/constants/ai-behavior-presets'
  import {
    DATA_SOURCE_LABEL,
    needDept,
    type AiBehaviorItem,
    type BehaviorDataSource
  } from '@/types/ai-behavior'

  const props = defineProps<{
    visible: boolean
    mode: 'create' | 'view'
    record?: AiBehaviorItem | null
    deptOptions: Array<{ id: string; name: string }>
  }>()

  const emit = defineEmits<{
    'update:visible': [value: boolean]
    saved: []
  }>()

  const formRef = ref<FormInstance>()
  const saving = ref(false)
  const form = reactive({
    presetCode: '',
    dataSources: [] as BehaviorDataSource[],
    deptIds: [] as string[]
  })

  const readonly = computed(() => props.mode === 'view')
  const selectedPreset = computed(() => findPresetByCode(form.presetCode))
  const showDept = computed(() => needDept(form.dataSources))
  const dialogTitle = computed(() =>
    props.mode === 'create' ? '新增预设行为' : '查看预设行为'
  )

  const validateDept = (_r: unknown, _v: unknown, cb: (e?: Error) => void) => {
    if (showDept.value && !form.deptIds.length) {
      cb(new Error('请选择适用部门'))
      return
    }
    cb()
  }

  const rules: FormRules = {
    presetCode: [{ required: true, message: '请选择预设行为', trigger: 'change' }],
    dataSources: [
      { required: true, type: 'array', min: 1, message: '请选择数据源', trigger: 'change' }
    ],
    deptIds: [{ validator: validateDept, trigger: 'change' }]
  }

  function onPresetChange() {
    formRef.value?.clearValidate('presetCode')
  }

  function onSourcesChange() {
    if (!showDept.value) form.deptIds = []
  }

  function resetForm() {
    form.presetCode = ''
    form.dataSources = []
    form.deptIds = []
  }

  function fillFromRecord(record: AiBehaviorItem) {
    form.presetCode = record.presetCode || ''
    form.dataSources = [...record.dataSources]
    form.deptIds = [...record.deptIds]
  }

  watch(
    () => props.visible,
    (visible) => {
      if (!visible) return
      resetForm()
      if (props.record) fillFromRecord(props.record)
      formRef.value?.clearValidate()
    }
  )

  async function handleSave() {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid || !selectedPreset.value) return
    saving.value = true
    try {
      await saveAiBehavior({
        action: selectedPreset.value.action,
        dataSources: [...form.dataSources],
        deptIds: showDept.value ? [...form.deptIds] : [],
        captureType: 'semantic',
        behaviorOrigin: 'preset',
        presetCode: selectedPreset.value.code,
        semanticDef: selectedPreset.value.semanticDef,
        keywords: [],
        status: 'enabled'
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

  .readonly-text {
    color: var(--el-text-color-regular);
    line-height: 1.6;
  }
</style>