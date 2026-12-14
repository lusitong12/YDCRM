<template>
  <ElDialog
    :model-value="visible"
    title="捕捉设置"
    width="480px"
    destroy-on-close
    @update:model-value="emit('update:visible', $event)"
  >
    <ElForm ref="formRef" :model="form" :rules="rules" label-width="140px" v-loading="loading">
      <ElFormItem label="区间截取（分钟）" prop="intervalMinutes">
        <ElInputNumber
          v-model="form.intervalMinutes"
          :min="0"
          :max="10000"
          :precision="0"
          controls-position="right"
        />
      </ElFormItem>
      <ElFormItem label="上追（条）" prop="lookbackCount">
        <ElInputNumber
          v-model="form.lookbackCount"
          :min="0"
          :max="1000"
          :precision="0"
          controls-position="right"
        />
      </ElFormItem>
      <ElAlert type="info" :closable="false" show-icon class="help-alert">
        <template #title>规则说明</template>
        <p class="help-line">
          区间截取：同一客户在区间内多次命中同一行为时，仅保留一条记录；默认 30 分钟，0 表示不合并。
        </p>
        <p class="help-line">
          上追条数：语义识别时向历史对话追溯的条数，默认 20 条，用于补足上下文。
        </p>
      </ElAlert>
      <p class="tip">区间截取 ≤ 10000 分钟；上追对话条数 ≤ 1000</p>
    </ElForm>
    <template #footer>
      <ElButton @click="emit('update:visible', false)">取消</ElButton>
      <ElButton type="primary" :loading="saving" @click="handleSave">保存</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
  import { reactive, ref, watch } from 'vue'
  import { fetchCaptureSetting, saveCaptureSetting } from '@/api/ai-behavior'

  const props = defineProps<{ visible: boolean }>()
  const emit = defineEmits<{ 'update:visible': [value: boolean] }>()

  const formRef = ref<FormInstance>()
  const loading = ref(false)
  const saving = ref(false)
  const form = reactive({ intervalMinutes: 30, lookbackCount: 20 })

  const rules: FormRules = {
    intervalMinutes: [
      { required: true, message: '请填写区间截取', trigger: 'change' },
      {
        type: 'number',
        min: 0,
        max: 10000,
        message: '区间截取须在 0～10000',
        trigger: 'change'
      }
    ],
    lookbackCount: [
      { required: true, message: '请填写上追条数', trigger: 'change' },
      {
        type: 'number',
        min: 0,
        max: 1000,
        message: '上追须在 0～1000',
        trigger: 'change'
      }
    ]
  }

  async function loadConfig() {
    loading.value = true
    try {
      const res = await fetchCaptureSetting()
      form.intervalMinutes = res.data.intervalMinutes
      form.lookbackCount = res.data.lookbackCount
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
    try {
      await ElMessageBox.confirm('您确定要调整吗？', '提示', { type: 'warning' })
    } catch {
      return
    }
    saving.value = true
    try {
      await saveCaptureSetting({
        intervalMinutes: form.intervalMinutes,
        lookbackCount: form.lookbackCount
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
  .help-alert {
    margin: 8px 0 16px;
  }

  .help-line {
    margin: 4px 0 0;
    font-size: 12px;
    line-height: 1.55;
  }

  .tip {
    margin: 0 0 0 140px;
    color: var(--el-text-color-secondary);
    font-size: 12px;
    line-height: 1.5;
  }
</style>
