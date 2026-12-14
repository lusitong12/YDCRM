<template>
  <ElDialog
    v-model="visible"
    title="一键加微"
    width="560px"
    destroy-on-close
    @closed="handleClosed"
  >
    <ElForm ref="formRef" :model="form" :rules="rules" label-width="110px">
      <ElFormItem label="销售" prop="salesId">
        <ElSelect v-model="form.salesId" style="width: 100%" @change="onSalesChange">
          <ElOption
            v-for="item in salesOptions"
            :key="item.id"
            :label="`${item.name}/${item.deptName}`"
            :value="item.id"
          />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="企微账号" prop="accountId">
        <ElSelect
          v-model="form.accountId"
          style="width: 100%"
          placeholder="请选择企微账号"
          :loading="accountsLoading"
        >
          <ElOption
            v-for="item in accounts"
            :key="item.id"
            :label="`${item.label}（今日 ${item.todayCount}/80）`"
            :value="item.id"
            :disabled="!item.loggedIn || item.todayCount >= 80"
          />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="客户手机号" prop="phone">
        <ElRadioGroup v-if="phones.length" v-model="form.phone">
          <ElRadio v-for="phone in phones" :key="phone" :value="phone">{{ phone }}</ElRadio>
        </ElRadioGroup>
        <span v-else class="empty-phones">暂无可用手机号</span>
      </ElFormItem>
      <ElFormItem label="验证消息" prop="verifyMsg">
        <ElInput
          v-model="form.verifyMsg"
          type="textarea"
          :rows="3"
          maxlength="100"
          show-word-limit
          placeholder="请输入验证消息"
        />
      </ElFormItem>
    </ElForm>
    <template #footer>
      <ElButton @click="visible = false">取消</ElButton>
      <ElButton
        type="primary"
        :loading="submitting"
        :disabled="!phones.length"
        @click="handleSubmit"
      >
        发送
      </ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
  import { reactive, ref, watch } from 'vue'
  import { fetchSalesWecomAccounts, sendOneClickAdd } from '@/api/wecom-push'
  import type { SalesWecomAccount } from '@/types/wecom-push'

  defineOptions({ name: 'OneClickAddDialog' })

  const salesOptions = [
    { id: 's1', name: '李销售', deptName: '华东一部' },
    { id: 's2', name: '王销售', deptName: '华东二部' }
  ] as const

  const props = defineProps<{
    modelValue: boolean
    customerId: number
    phones: string[]
  }>()

  const emit = defineEmits<{
    'update:modelValue': [boolean]
    success: []
  }>()

  const visible = ref(false)
  const submitting = ref(false)
  const accountsLoading = ref(false)
  const formRef = ref<FormInstance>()
  const accounts = ref<SalesWecomAccount[]>([])

  const form = reactive({
    salesId: 's1',
    accountId: '',
    phone: '',
    verifyMsg: ''
  })

  const rules: FormRules = {
    salesId: [{ required: true, message: '请选择销售', trigger: 'change' }],
    accountId: [{ required: true, message: '请选择企微账号', trigger: 'change' }],
    phone: [{ required: true, message: '请选择客户手机号', trigger: 'change' }],
    verifyMsg: [
      {
        validator: (_rule, value, callback) => {
          const text = String(value || '').trim()
          if (!text) {
            callback(new Error('请填写验证消息'))
            return
          }
          if (text.length > 100) {
            callback(new Error('验证消息最多100字'))
            return
          }
          callback()
        },
        trigger: 'blur'
      }
    ]
  }

  watch(
    () => props.modelValue,
    async (val) => {
      visible.value = val
      if (val) {
        form.salesId = 's1'
        form.accountId = ''
        form.phone = props.phones[0] || ''
        form.verifyMsg = ''
        await loadAccounts()
      }
    }
  )

  watch(visible, (val) => emit('update:modelValue', val))

  async function loadAccounts() {
    accountsLoading.value = true
    form.accountId = ''
    try {
      const res = await fetchSalesWecomAccounts(form.salesId)
      accounts.value = res.data || []
    } catch (error: any) {
      accounts.value = []
      ElMessage.error(error?.message || '加载企微账号失败')
    } finally {
      accountsLoading.value = false
    }
  }

  async function onSalesChange() {
    await loadAccounts()
  }

  function handleClosed() {
    formRef.value?.resetFields()
    form.salesId = 's1'
    form.accountId = ''
    form.phone = ''
    form.verifyMsg = ''
    accounts.value = []
  }

  async function handleSubmit() {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return
    const sales = salesOptions.find((item) => item.id === form.salesId)
    if (!sales) {
      ElMessage.warning('请选择销售')
      return
    }
    submitting.value = true
    try {
      await sendOneClickAdd({
        customerId: props.customerId,
        salesId: form.salesId,
        salesName: sales.name,
        deptName: sales.deptName,
        accountId: form.accountId,
        phone: form.phone,
        verifyMsg: form.verifyMsg.trim()
      })
      ElMessage.success('发送成功')
      visible.value = false
      emit('success')
    } catch (error: any) {
      ElMessage.error(error?.message || '发送失败')
    } finally {
      submitting.value = false
    }
  }
</script>

<style scoped lang="scss">
  .empty-phones {
    color: var(--el-text-color-secondary);
    font-size: 13px;
  }
</style>
