<template>
  <ElDialog
    :model-value="visible"
    :title="readonly ? '查看环节' : '编辑环节'"
    width="560px"
    destroy-on-close
    @update:model-value="emit('update:visible', $event)"
  >
    <ElForm ref="formRef" :model="form" :rules="rules" label-width="100px" :disabled="readonly">
      <ElFormItem label="环节名称" prop="name">
        <ElInput v-model="form.name" maxlength="50" show-word-limit />
      </ElFormItem>
      <ElFormItem label="开始时间" prop="start">
        <LiveDayEditor v-model="form.start" :max-day="maxLiveDay" />
      </ElFormItem>
      <ElFormItem label="结束时间" prop="end">
        <LiveDayEditor v-model="form.end" :max-day="maxLiveDay" />
      </ElFormItem>
      <ElFormItem label="环节描述" prop="description">
        <ElInput v-model="form.description" type="textarea" :rows="3" maxlength="500" show-word-limit />
      </ElFormItem>
    </ElForm>
    <template #footer>
      <ElButton @click="emit('update:visible', false)">{{ readonly ? '关闭' : '取消' }}</ElButton>
      <ElButton v-if="!readonly" type="primary" @click="handleSave">保存</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import type { FormInstance, FormRules } from 'element-plus'
  import { reactive, ref, watch } from 'vue'
  import type { SopFlowTimeRange, SopStageCard } from '@/types/sop-flow'
  import LiveDayEditor from './LiveDayEditor.vue'

  const props = withDefaults(
    defineProps<{
      visible: boolean
      record?: SopStageCard | null
      readonly?: boolean
      maxLiveDay?: number
    }>(),
    { maxLiveDay: 7, readonly: false }
  )

  const emit = defineEmits<{
    'update:visible': [value: boolean]
    save: [value: SopStageCard]
  }>()

  const formRef = ref<FormInstance>()
  const form = reactive({
    id: '',
    name: '',
    description: '',
    start: { liveDay: 1, mode: 'same' as SopFlowTimeRange['mode'], offsetDays: 0 },
    end: { liveDay: 1, mode: 'same' as SopFlowTimeRange['mode'], offsetDays: 0 },
    nodes: [] as SopStageCard['nodes']
  })

  const rules: FormRules = {
    name: [{ required: true, message: '请填写环节名称', trigger: 'blur' }],
    description: [{ required: true, message: '请填写环节描述', trigger: 'blur' }]
  }

  watch(
    () => [props.visible, props.record] as const,
    ([visible, record]) => {
      if (!visible || !record) return
      form.id = record.id
      form.name = record.name
      form.description = record.description
      form.start = { ...record.start }
      form.end = { ...record.end }
      form.nodes = record.nodes
    }
  )

  async function handleSave() {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return
    emit('save', {
      id: form.id,
      name: form.name.trim(),
      description: form.description.trim(),
      start: { ...form.start },
      end: { ...form.end },
      nodes: form.nodes
    })
    emit('update:visible', false)
  }
</script>
