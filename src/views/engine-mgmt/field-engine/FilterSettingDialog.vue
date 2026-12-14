<template>
  <!-- 单行筛选高级配置 -->
  <ElDialog
    :model-value="visible"
    title="筛选设置"
    width="520px"
    append-to-body
    destroy-on-close
    @update:model-value="emit('update:visible', $event)"
  >
    <ElForm v-if="local" label-width="120px">
      <ElFormItem label="筛选类型">
        <ElSelect v-model="local.filterType" style="width: 100%" :disabled="readonly">
          <ElOption
            v-for="(label, value) in FILTER_TYPE_LABEL"
            :key="value"
            :label="label"
            :value="value"
          />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="筛选字段 key">
        <ElInput
          v-model="local.filterKey"
          maxlength="50"
          placeholder="后端参数 key"
          :disabled="readonly"
        />
      </ElFormItem>
      <ElFormItem label="筛选值调用">
        <ElSwitch v-model="local.filterValueApi" :disabled="readonly" />
        <span class="inline-tip">开=接口取选项；关=用下方静态配置</span>
      </ElFormItem>
      <ElFormItem label="筛选项配置">
        <ElInput
          v-model="local.filterOptions"
          type="textarea"
          :rows="3"
          placeholder="逗号或换行分隔，如：好友,非好友"
          :disabled="readonly || local.filterValueApi"
        />
      </ElFormItem>
      <ElFormItem label="筛选高级设置">
        <ElInput
          v-model="local.filterAdvanced"
          type="textarea"
          :rows="3"
          placeholder="可选：JSON / 说明文案"
          :disabled="readonly"
        />
      </ElFormItem>
    </ElForm>
    <template #footer>
      <ElButton @click="emit('update:visible', false)">{{ readonly ? '关闭' : '取消' }}</ElButton>
      <ElButton v-if="!readonly" type="primary" @click="confirm">确定</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { ElMessage } from 'element-plus'
  import { reactive, watch } from 'vue'
  import type { FieldFilterType, FieldSetting } from '@/types/field-engine'

  const FILTER_TYPE_LABEL: Record<FieldFilterType, string> = {
    none: '无',
    input: '输入框',
    select: '单选下拉',
    multiSelect: '多选下拉',
    date: '日期',
    dateRange: '日期区间'
  }

  const props = defineProps<{
    visible: boolean
    field: FieldSetting | null
    readonly?: boolean
  }>()

  const emit = defineEmits<{
    'update:visible': [boolean]
    confirm: [
      Pick<
        FieldSetting,
        'filterType' | 'filterKey' | 'filterValueApi' | 'filterOptions' | 'filterAdvanced'
      >
    ]
  }>()

  const local = reactive({
    filterType: 'none' as FieldFilterType,
    filterKey: '',
    filterValueApi: false,
    filterOptions: '',
    filterAdvanced: ''
  })

  watch(
    () => [props.visible, props.field] as const,
    ([vis, field]) => {
      if (!vis || !field) return
      local.filterType = field.filterType
      local.filterKey = field.filterKey
      local.filterValueApi = field.filterValueApi
      local.filterOptions = field.filterOptions
      local.filterAdvanced = field.filterAdvanced
    },
    { immediate: true }
  )

  function confirm() {
    if (local.filterType === 'none') {
      ElMessage.warning('请选择有效的筛选类型')
      return
    }
    if (!local.filterKey.trim()) {
      ElMessage.warning('请填写筛选字段 key')
      return
    }
    if (
      !local.filterValueApi &&
      !local.filterOptions.trim() &&
      (local.filterType === 'select' || local.filterType === 'multiSelect')
    ) {
      ElMessage.warning('关闭筛选值调用时，请配置筛选项')
      return
    }
    emit('confirm', {
      filterType: local.filterType,
      filterKey: local.filterKey.trim(),
      filterValueApi: local.filterValueApi,
      filterOptions: local.filterOptions,
      filterAdvanced: local.filterAdvanced
    })
    emit('update:visible', false)
  }
</script>

<style lang="scss" scoped>
  .inline-tip {
    margin-left: 8px;
    color: var(--el-text-color-secondary);
    font-size: 12px;
  }
</style>
