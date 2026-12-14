<template>
  <ElDialog
    v-model="visible"
    title="手动分配"
    width="560px"
    destroy-on-close
    @closed="handleClosed"
  >
    <ElForm ref="formRef" :model="form" :rules="rules" label-width="120px">
      <ElFormItem label="接收人姓名" prop="receiverName">
        <ElInput
          v-model="form.receiverName"
          clearable
          placeholder="请输入接收人姓名"
          maxlength="50"
        />
      </ElFormItem>
      <ElFormItem label="企微好友关系" prop="syncFriend">
        <ElCheckbox v-model="form.syncFriend">同步变更企微好友关系</ElCheckbox>
      </ElFormItem>
      <ElFormItem v-if="!form.syncFriend" label="发送企微二维码" prop="sendQr">
        <div class="send-qr-field">
          <div class="send-qr-label">是否给客户发送接收人企微二维码</div>
          <ElRadioGroup v-model="form.sendQr">
            <ElRadio value="yes">发送</ElRadio>
            <ElRadio value="no">不发送</ElRadio>
          </ElRadioGroup>
          <div v-if="form.sendQr === 'yes'" class="assign-tip">
            系统将使用与客户有好友关系且登录句子平台的业务老师的企微账号给客户发送接收人企微二维码
          </div>
        </div>
      </ElFormItem>
    </ElForm>
    <template #footer>
      <ElButton @click="visible = false">取消</ElButton>
      <ElButton type="primary" :loading="submitting" @click="handleSubmit">确定</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
  import { reactive, ref, watch } from 'vue'
  import { submitManualAssign } from '@/api/wecom-push'

  defineOptions({ name: 'ManualAssignDialog' })

  const props = defineProps<{
    modelValue: boolean
    customerId: number
  }>()

  const emit = defineEmits<{
    'update:modelValue': [boolean]
    success: []
  }>()

  const visible = ref(false)
  const submitting = ref(false)
  const formRef = ref<FormInstance>()

  const form = reactive<{
    receiverName: string
    syncFriend: boolean
    sendQr: '' | 'yes' | 'no'
  }>({
    receiverName: '',
    syncFriend: false,
    sendQr: ''
  })

  const rules: FormRules = {
    receiverName: [{ required: true, message: '请输入接收人姓名', trigger: 'blur' }],
    sendQr: [
      {
        validator: (_rule, value, callback) => {
          if (!form.syncFriend && !value) {
            callback(new Error('请选择是否给客户发送接收人企微二维码'))
            return
          }
          callback()
        },
        trigger: 'change'
      }
    ]
  }

  watch(
    () => props.modelValue,
    (val) => {
      visible.value = val
      if (val) {
        form.receiverName = ''
        form.syncFriend = false
        form.sendQr = ''
      }
    }
  )

  watch(visible, (val) => emit('update:modelValue', val))

  watch(
    () => form.syncFriend,
    (val) => {
      if (val) form.sendQr = ''
    }
  )

  function handleClosed() {
    formRef.value?.resetFields()
    form.receiverName = ''
    form.syncFriend = false
    form.sendQr = ''
  }

  async function handleSubmit() {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return
    submitting.value = true
    try {
      await submitManualAssign({
        customerId: props.customerId,
        receiverName: form.receiverName.trim(),
        syncFriend: form.syncFriend,
        sendQr: form.syncFriend ? undefined : (form.sendQr as 'yes' | 'no')
      })
      ElMessage.success('分配成功')
      visible.value = false
      emit('success')
    } catch (error: any) {
      ElMessage.error(error?.message || '分配失败')
    } finally {
      submitting.value = false
    }
  }
</script>

<style scoped lang="scss">
  .send-qr-field {
    width: 100%;
  }

  .send-qr-label {
    margin-bottom: 8px;
    color: var(--el-text-color-regular);
    font-size: 13px;
    line-height: 1.4;
  }

  .assign-tip {
    margin-top: 10px;
    padding: 10px 12px;
    color: var(--el-color-warning);
    font-size: 13px;
    line-height: 1.5;
    background: var(--el-color-warning-light-9);
    border-radius: 8px;
  }
</style>
