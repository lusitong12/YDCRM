<template>
  <ElDialog v-model="visible" title="处理" width="520px" destroy-on-close @closed="handleClosed">
    <ElForm ref="formRef" :model="form" :rules="rules" label-width="90px">
      <ElFormItem label="处理状态" prop="handleStatus">
        <ElSelect v-model="form.handleStatus" style="width: 100%">
          <ElOption label="无需回复" value="noNeed" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="处理时间" prop="handleTime">
        <ElDatePicker
          v-model="form.handleTime"
          type="datetime"
          value-format="YYYY-MM-DD HH:mm:ss"
          style="width: 100%"
        />
      </ElFormItem>
      <ElFormItem label="处理说明" prop="handleRemark">
        <ElInput
          v-model="form.handleRemark"
          type="textarea"
          :rows="4"
          maxlength="100"
          show-word-limit
          placeholder="请输入处理说明"
        />
      </ElFormItem>
    </ElForm>
    <template #footer>
      <ElButton @click="visible = false">取消</ElButton>
      <ElButton type="primary" :loading="submitting" @click="handleSubmit">保存</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
  import { reactive, ref, watch } from 'vue'
  import { submitHandlePending } from '@/api/kexiang-report'

  defineOptions({ name: 'KexiangHandleDialog' })

  function nowText() {
    const d = new Date()
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
  }

  const props = defineProps<{ modelValue: boolean; ids: number[] }>()
  const emit = defineEmits<{ 'update:modelValue': [boolean]; success: [] }>()

  const visible = ref(false)
  const submitting = ref(false)
  const formRef = ref<FormInstance>()
  const form = reactive({
    handleStatus: 'noNeed' as const,
    handleTime: nowText(),
    handleRemark: ''
  })

  const rules: FormRules = {
    handleStatus: [{ required: true, message: '请选择处理状态', trigger: 'change' }],
    handleTime: [{ required: true, message: '请选择处理时间', trigger: 'change' }],
    handleRemark: [
      { required: true, message: '请填写处理说明', trigger: 'blur' },
      { max: 100, message: '最多100字', trigger: 'blur' }
    ]
  }

  watch(
    () => props.modelValue,
    (val) => {
      visible.value = val
      if (val) {
        form.handleStatus = 'noNeed'
        form.handleTime = nowText()
        form.handleRemark = ''
      }
    }
  )

  watch(visible, (val) => emit('update:modelValue', val))

  function handleClosed() {
    formRef.value?.resetFields()
  }

  async function handleSubmit() {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return
    submitting.value = true
    try {
      await submitHandlePending({
        ids: props.ids,
        handleStatus: form.handleStatus,
        handleTime: form.handleTime,
        handleRemark: form.handleRemark.trim()
      })
      ElMessage.success('处理成功')
      visible.value = false
      emit('success')
    } catch (error: any) {
      ElMessage.error(error.message || '处理失败')
    } finally {
      submitting.value = false
    }
  }
</script>
