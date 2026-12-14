<template>
  <ElDialog
    :model-value="visible"
    title="间隔时长设置"
    width="480px"
    destroy-on-close
    @update:model-value="emit('update:visible', $event)"
  >
    <ElForm ref="formRef" :model="form" :rules="rules" label-width="140px" v-loading="loading">
      <ElFormItem label="最小间隔（秒）" prop="minSeconds">
        <ElInputNumber v-model="form.minSeconds" :min="3" :max="60" :precision="0" />
      </ElFormItem>
      <ElFormItem label="最大间隔（秒）" prop="maxSeconds">
        <ElInputNumber v-model="form.maxSeconds" :min="3" :max="60" :precision="0" />
      </ElFormItem>
      <p class="tip">单业务员推码间隔范围：3～60 秒，且最小值须小于最大值</p>
    </ElForm>
    <template #footer>
      <ElButton @click="emit('update:visible', false)">取消</ElButton>
      <ElButton type="primary" :loading="saving" @click="handleSave">保存</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
  import { reactive, ref, watch } from 'vue'
  import { fetchPushInterval, savePushInterval } from '@/api/wecom-push'

  const props = defineProps<{ visible: boolean }>()
  const emit = defineEmits<{ 'update:visible': [value: boolean] }>()

  const formRef = ref<FormInstance>()
  const loading = ref(false)
  const saving = ref(false)
  const form = reactive({ minSeconds: 25, maxSeconds: 30 })

  const validateRange = (_rule: unknown, _value: unknown, callback: (e?: Error) => void) => {
    if (form.minSeconds < 3 || form.minSeconds > 60) {
      callback(new Error('最小间隔须在 3～60 秒'))
      return
    }
    if (form.maxSeconds < 3 || form.maxSeconds > 60) {
      callback(new Error('最大间隔须在 3～60 秒'))
      return
    }
    if (form.minSeconds >= form.maxSeconds) {
      callback(new Error('最小间隔须小于最大间隔'))
      return
    }
    callback()
  }

  const rules: FormRules = {
    minSeconds: [
      { required: true, message: '请填写最小间隔', trigger: 'change' },
      { validator: validateRange, trigger: 'change' }
    ],
    maxSeconds: [
      { required: true, message: '请填写最大间隔', trigger: 'change' },
      { validator: validateRange, trigger: 'change' }
    ]
  }

  async function loadConfig() {
    loading.value = true
    try {
      const res = await fetchPushInterval()
      form.minSeconds = res.data.minSeconds
      form.maxSeconds = res.data.maxSeconds
    } catch (error: any) {
      ElMessage.error(error.message || '加载失败')
    } finally {
      loading.value = false
    }
  }

  watch(
    () => props.visible,
    (visible) => {
      if (!visible) return
      loadConfig()
    }
  )

  async function handleSave() {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return
    saving.value = true
    try {
      await savePushInterval({
        minSeconds: form.minSeconds,
        maxSeconds: form.maxSeconds
      })
      ElMessage.success('保存成功')
      emit('update:visible', false)
    } catch (error: any) {
      ElMessage.error(error.message || '保存失败')
    } finally {
      saving.value = false
    }
  }
</script>

<style lang="scss" scoped>
  .tip {
    margin: 0 0 0 140px;
    color: var(--el-text-color-secondary);
    font-size: 12px;
    line-height: 1.5;
  }
</style>
