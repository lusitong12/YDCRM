<template>
  <ElDialog
    v-model="visible"
    :title="title"
    width="560px"
    append-to-body
    class="sop-cancel-reason-dialog"
    @closed="onClosed"
  >
    <p class="cancel-intro">
      将对<strong>{{ count }}</strong>位{{ scenario === 'batch' ? '客户' : '客户' }}取消发送。
      取消后发送状态变为「已取消」，后续执行发送时不再触达这些客户。
    </p>

    <ElForm label-position="top" class="cancel-form">
      <ElFormItem label="取消原因" required>
        <ElRadioGroup v-model="reasonType" class="cancel-reasons">
          <ElRadio
            v-for="item in reasonOptions"
            :key="item.value"
            :value="item.value"
            class="cancel-reason-item"
          >
            {{ item.label }}
          </ElRadio>
        </ElRadioGroup>
      </ElFormItem>

      <ElFormItem
        label="原因说明"
        :error="reasonError"
        :required="reasonType === 'other'"
      >
        <ElInput
          v-model="reason"
          type="textarea"
          :rows="3"
          maxlength="200"
          show-word-limit
          :placeholder="
            reasonType === 'other'
              ? '选择「其他原因」时必须填写具体说明'
              : '补充说明（选填）'
          "
          @input="reasonError = ''"
        />
      </ElFormItem>
    </ElForm>

    <p class="cancel-note">
      提示：每批最多取消 200 位客户；已发送成功的客户不支持取消。
    </p>

    <template #footer>
      <ElButton @click="onCancel">返回</ElButton>
      <ElButton type="danger" :loading="submitting" @click="onConfirm">
        确认取消发送
      </ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import type { SopRecipientCancelReason } from '@/types/intelligent-sop'
  import { SOP_RECIPIENT_CANCEL_REASON_LABEL } from '@/types/intelligent-sop'

  defineOptions({ name: 'CancelReasonDialog' })

  const props = withDefaults(
    defineProps<{
      modelValue: boolean
      /** 本次取消的客户数 */
      count?: number
      /** 场景：批量 / 单条 */
      scenario?: 'batch' | 'single'
      /** 标题覆盖 */
      title?: string
      /** 提交中（外部请求挂起时置 true，禁用二次点击） */
      submitting?: boolean
    }>(),
    {
      count: 0,
      scenario: 'batch',
      title: '',
      submitting: false
    }
  )

  const emit = defineEmits<{
    'update:modelValue': [value: boolean]
    confirm: [payload: { reasonType: SopRecipientCancelReason; reason: string }]
    cancel: []
  }>()

  const visible = computed({
    get: () => props.modelValue,
    set: (v: boolean) => emit('update:modelValue', v)
  })

  const reasonOptions = (
    Object.keys(SOP_RECIPIENT_CANCEL_REASON_LABEL) as SopRecipientCancelReason[]
  ).map((value) => ({ value, label: SOP_RECIPIENT_CANCEL_REASON_LABEL[value] }))

  const reasonType = ref<SopRecipientCancelReason>('customer_mistake')
  const reason = ref('')
  const reasonError = ref('')

  const title = computed(
    () =>
      props.title ||
      (props.scenario === 'single' ? '取消发送' : '批量取消发送')
  )

  watch(
    () => props.modelValue,
    (v) => {
      if (v) {
        reasonType.value = 'customer_mistake'
        reason.value = ''
        reasonError.value = ''
      }
    }
  )

  /** 「其他原因」必须填写说明；其余原因说明选填 */
  function validate() {
    if (reasonType.value === 'other' && !reason.value.trim()) {
      reasonError.value = '选择「其他原因」时请填写具体说明'
      return false
    }
    if (!reasonType.value) {
      reasonError.value = '请选择取消原因'
      return false
    }
    reasonError.value = ''
    return true
  }

  function onConfirm() {
    if (!validate()) return
    emit('confirm', {
      reasonType: reasonType.value,
      reason: reason.value.trim()
    })
  }

  function onCancel() {
    visible.value = false
    emit('cancel')
  }

  function onClosed() {
    reasonError.value = ''
  }
</script>

<style scoped lang="scss">
  .cancel-intro {
    margin: 0 0 16px;
    font-size: 13px;
    line-height: 1.7;
    color: var(--el-text-color-regular);
  }

  .cancel-reasons {
    display: flex;
    flex-direction: column;
    gap: 6px;
    align-items: flex-start;
  }

  .cancel-reason-item {
    height: 24px;
    margin-right: 0;
  }

  .cancel-form {
    :deep(.el-form-item) {
      margin-bottom: 16px;
    }

    :deep(.el-form-item__label) {
      font-size: 13px;
    }
  }

  .cancel-note {
    margin: 0;
    font-size: 12px;
    line-height: 1.6;
    color: var(--el-text-color-secondary);
  }
</style>
