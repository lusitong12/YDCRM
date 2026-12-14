<template>
  <ElDialog
    :model-value="visible"
    :title="readonly ? '查看节点' : '编辑节点'"
    width="520px"
    destroy-on-close
    @update:model-value="emit('update:visible', $event)"
  >
    <ElForm ref="formRef" :model="form" :rules="rules" label-width="100px" :disabled="readonly">
      <ElFormItem label="节点名称" prop="name">
        <ElInput v-model="form.name" maxlength="50" show-word-limit />
      </ElFormItem>
      <ElFormItem label="开始时间" prop="startTime">
        <ElTimePicker v-model="form.startTime" value-format="HH:mm" format="HH:mm" />
      </ElFormItem>
      <ElFormItem label="结束时间" prop="endTime">
        <ElTimePicker v-model="form.endTime" value-format="HH:mm" format="HH:mm" />
      </ElFormItem>
      <ElFormItem label="节点描述" prop="description">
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
  import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
  import { reactive, ref, watch } from 'vue'
  import type { SopNodeCard } from '@/types/sop-flow'

  const props = defineProps<{
    visible: boolean
    record?: SopNodeCard | null
    readonly?: boolean
  }>()

  const emit = defineEmits<{
    'update:visible': [value: boolean]
    save: [value: SopNodeCard]
  }>()

  const formRef = ref<FormInstance>()
  const form = reactive({
    id: '',
    name: '',
    description: '',
    startTime: '09:00',
    endTime: '18:00',
    subFlow: undefined as SopNodeCard['subFlow']
  })

  const rules: FormRules = {
    name: [{ required: true, message: '请填写节点名称', trigger: 'blur' }],
    description: [{ required: true, message: '请填写节点描述', trigger: 'blur' }],
    startTime: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
    endTime: [{ required: true, message: '请选择结束时间', trigger: 'change' }]
  }

  watch(
    () => [props.visible, props.record] as const,
    ([visible, record]) => {
      if (!visible || !record) return
      form.id = record.id
      form.name = record.name
      form.description = record.description
      form.startTime = record.startTime
      form.endTime = record.endTime
      form.subFlow = record.subFlow
    }
  )

  async function handleSave() {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return
    if (form.endTime <= form.startTime) {
      ElMessage.warning('结束时间须大于开始时间')
      return
    }
    emit('save', {
      id: form.id,
      name: form.name.trim(),
      description: form.description.trim(),
      startTime: form.startTime,
      endTime: form.endTime,
      subFlow: form.subFlow
    })
    emit('update:visible', false)
  }
</script>
