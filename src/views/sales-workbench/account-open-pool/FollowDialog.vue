<template>
  <ElDialog
    :model-value="modelValue"
    title="开户跟进"
    width="560px"
    destroy-on-close
    @close="handleClose"
  >
    <ElForm ref="formRef" :model="form" :rules="rules" label-width="110px">
      <ElFormItem label="客户">
        <ElInput :model-value="customerLabel" disabled />
      </ElFormItem>
      <ElFormItem label="山证开户阶段" prop="stage">
        <ElSelect
          v-model="form.stage"
          placeholder="请选择"
          style="width: 100%"
          @change="onStageChange"
        >
          <ElOption
            v-for="opt in stageOptions"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
          />
        </ElSelect>
      </ElFormItem>
      <ElFormItem v-if="needReason" label="阶段原因" prop="stageReason">
        <ElSelect v-model="form.stageReason" placeholder="请选择" style="width: 100%">
          <ElOption v-for="r in reasonOptions" :key="r" :label="r" :value="r" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="说明" prop="remark">
        <ElInput
          v-model="form.remark"
          type="textarea"
          :rows="4"
          maxlength="500"
          show-word-limit
          placeholder="请填写跟进说明"
        />
      </ElFormItem>
    </ElForm>
    <template #footer>
      <ElButton @click="handleClose">取消</ElButton>
      <ElButton type="primary" :loading="saving" @click="handleSubmit">保存</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
  import { computed, reactive, ref, watch } from 'vue'
  import { saveAccountOpenFollow } from '@/api/sop-task'
  import {
    ACCOUNT_STAGE_LABEL,
    DEPOSIT_REASONS,
    NOT_OPENED_REASONS,
    type AccountOpenCustomer,
    type AccountOpenStage
  } from '@/types/sop-task'

  const props = defineProps<{
    modelValue: boolean
    customer: AccountOpenCustomer | null
  }>()

  const emit = defineEmits<{
    'update:modelValue': [boolean]
    success: []
  }>()

  const formRef = ref<FormInstance>()
  const saving = ref(false)
  const form = reactive({
    stage: '' as AccountOpenStage | '',
    stageReason: '',
    remark: ''
  })

  const followStages: AccountOpenStage[] = [
    'not_opened',
    'opening',
    'opened',
    'deposit',
    'closing',
    'closed'
  ]

  const stageOptions = followStages.map((value) => ({
    value,
    label: ACCOUNT_STAGE_LABEL[value]
  }))

  const customerLabel = computed(() => {
    if (!props.customer) return ''
    return `${props.customer.customerName}（${props.customer.customerNickname}）`
  })

  const needReason = computed(() => form.stage === 'not_opened' || form.stage === 'deposit')

  const reasonOptions = computed(() => {
    if (form.stage === 'not_opened') return NOT_OPENED_REASONS
    if (form.stage === 'deposit') return DEPOSIT_REASONS
    return []
  })

  const rules = computed<FormRules>(() => ({
    stage: [{ required: true, message: '请选择山证开户阶段', trigger: 'change' }],
    stageReason: needReason.value
      ? [{ required: true, message: '请选择阶段原因', trigger: 'change' }]
      : [],
    remark: [
      { required: true, message: '请填写说明', trigger: 'blur' },
      { max: 500, message: '说明不超过500字', trigger: 'blur' }
    ]
  }))

  function resetForm() {
    form.stage = ''
    form.stageReason = ''
    form.remark = ''
    formRef.value?.clearValidate()
  }

  function onStageChange() {
    form.stageReason = ''
  }

  function handleClose() {
    emit('update:modelValue', false)
    resetForm()
  }

  async function handleSubmit() {
    if (!props.customer) return
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return
    saving.value = true
    try {
      await saveAccountOpenFollow({
        customerId: props.customer.customerId,
        stage: form.stage as AccountOpenStage,
        stageReason: needReason.value ? form.stageReason : undefined,
        remark: form.remark.trim()
      })
      ElMessage.success('开户跟进已保存')
      emit('success')
      handleClose()
    } catch (error: any) {
      ElMessage.error(error?.message || '保存失败')
    } finally {
      saving.value = false
    }
  }

  watch(
    () => props.modelValue,
    (visible) => {
      if (visible) resetForm()
    }
  )
</script>
