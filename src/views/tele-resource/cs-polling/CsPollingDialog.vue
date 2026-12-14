<template>
  <ElDialog
    :model-value="visible"
    :title="record ? '编辑客服轮询方案' : '新增客服轮询方案'"
    width="560px"
    destroy-on-close
    @update:model-value="emit('update:visible', $event)"
    @closed="resetForm"
  >
    <ElForm ref="formRef" :model="form" :rules="rules" label-width="140px">
      <ElFormItem label="产品名称" prop="productName">
        <ElSelect
          v-model="form.productName"
          filterable
          placeholder="请选择产品名称"
          style="width: 100%"
        >
          <ElOption
            v-for="o in meta.productOptions"
            :key="String(o.value)"
            :label="o.label"
            :value="String(o.value)"
          />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="版本名称" prop="versionName">
        <ElSelect
          v-model="form.versionName"
          clearable
          filterable
          placeholder="请选择版本名称"
          style="width: 100%"
        >
          <ElOption
            v-for="o in meta.versionOptions"
            :key="String(o.value)"
            :label="o.label"
            :value="String(o.value)"
          />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="服务期" prop="servicePeriod">
        <div class="period-field">
          <ElSelect
            v-model="form.servicePeriod"
            clearable
            filterable
            placeholder="请选择服务期"
            style="width: 100%"
          >
            <ElOption
              v-for="o in meta.servicePeriodOptions"
              :key="String(o.value)"
              :label="o.label"
              :value="String(o.value)"
            />
          </ElSelect>
          <ElButton link type="primary" @click="selectAllFilteredPeriods">
            选中本次筛选出来的全部服务期
          </ElButton>
        </div>
      </ElFormItem>
      <ElFormItem label="轮询表" prop="pollingTableName">
        <div class="period-field">
          <ElSelect
            v-model="form.pollingTableName"
            filterable
            placeholder="请选择轮询表"
            style="width: 100%"
          >
            <ElOption
              v-for="o in meta.pollingTableOptions"
              :key="String(o.value)"
              :label="o.label"
              :value="String(o.value)"
            />
          </ElSelect>
          <ElButton link type="primary" @click="viewPollingTable">查看轮询表</ElButton>
        </div>
      </ElFormItem>
      <ElFormItem label="约课客服" prop="coordinatorCs">
        <ElSelect
          v-model="form.coordinatorCs"
          clearable
          filterable
          placeholder="请选择约课客服"
          style="width: 100%"
        >
          <ElOption
            v-for="o in meta.coordinatorOptions"
            :key="String(o.value)"
            :label="o.label"
            :value="String(o.value)"
          />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="企微引导加微策略" prop="wecomStrategyId">
        <ElSelect
          v-model="form.wecomStrategyId"
          clearable
          filterable
          placeholder="请选择"
          style="width: 100%"
        >
          <ElOption
            v-for="o in meta.wecomCsStrategies"
            :key="Number(o.value)"
            :label="o.label"
            :value="Number(o.value)"
          />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="择优策略名" prop="preferStrategyName">
        <ElSelect
          v-model="form.preferStrategyName"
          clearable
          filterable
          placeholder="请选择"
          style="width: 100%"
        >
          <ElOption
            v-for="o in meta.preferStrategyOptions"
            :key="String(o.value)"
            :label="o.label"
            :value="String(o.value)"
          />
        </ElSelect>
      </ElFormItem>
    </ElForm>
    <p class="warn-tip">
      提交后，将更新全部所选的产品、版本、服务期对应的轮询方式，请慎重操作
    </p>
    <template #footer>
      <ElButton @click="emit('update:visible', false)">取消</ElButton>
      <ElButton type="primary" :loading="saving" @click="handleSubmit">提交</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
  import { reactive, ref, watch } from 'vue'
  import { fetchTeleResourceMeta, saveCsPollingPlan } from '@/api/tele-resource'
  import type { CsPollingPlan, TeleOption } from '@/types/tele-resource'

  const props = defineProps<{
    visible: boolean
    record: CsPollingPlan | null
    /** 列表当前筛选的服务期，用于「选中全部服务期」 */
    filteredServicePeriod?: string
  }>()

  const emit = defineEmits<{
    'update:visible': [boolean]
    saved: []
  }>()

  const formRef = ref<FormInstance>()
  const saving = ref(false)
  const meta = reactive({
    productOptions: [] as TeleOption[],
    versionOptions: [] as TeleOption[],
    servicePeriodOptions: [] as TeleOption[],
    pollingTableOptions: [] as TeleOption[],
    coordinatorOptions: [] as TeleOption[],
    wecomCsStrategies: [] as TeleOption[],
    preferStrategyOptions: [] as TeleOption[]
  })

  const form = reactive({
    id: 0,
    productName: '',
    versionName: '',
    servicePeriod: '',
    pollingTableName: '',
    coordinatorCs: '',
    wecomStrategyId: undefined as number | undefined,
    preferStrategyName: ''
  })

  const rules: FormRules = {
    productName: [{ required: true, message: '请选择产品名称', trigger: 'change' }],
    pollingTableName: [{ required: true, message: '请选择轮询表', trigger: 'change' }]
  }

  watch(
    () => props.visible,
    async (v) => {
      if (!v) return
      await loadMeta()
      fillForm(props.record)
    }
  )

  async function loadMeta() {
    const res = await fetchTeleResourceMeta()
    Object.assign(meta, {
      productOptions: res.data.productOptions,
      versionOptions: res.data.versionOptions,
      servicePeriodOptions: res.data.servicePeriodOptions,
      pollingTableOptions: res.data.pollingTableOptions,
      coordinatorOptions: res.data.coordinatorOptions,
      wecomCsStrategies: res.data.wecomCsStrategies,
      preferStrategyOptions: res.data.preferStrategyOptions
    })
  }

  function fillForm(row: CsPollingPlan | null) {
    form.id = row?.id || 0
    form.productName = row?.productName || ''
    form.versionName = row?.versionName || ''
    form.servicePeriod = row?.servicePeriod || ''
    form.pollingTableName = row?.pollingTableName || ''
    form.coordinatorCs = row?.coordinatorCs || ''
    form.wecomStrategyId = row?.wecomStrategyId
    form.preferStrategyName = row?.preferStrategyName || ''
  }

  function resetForm() {
    formRef.value?.clearValidate()
  }

  function selectAllFilteredPeriods() {
    if (props.filteredServicePeriod) {
      form.servicePeriod = props.filteredServicePeriod
      ElMessage.success(`已选中筛选服务期：${props.filteredServicePeriod}`)
      return
    }
    const labels = meta.servicePeriodOptions.map((o) => o.label)
    if (!labels.length) {
      ElMessage.warning('暂无服务期')
      return
    }
    // 原型：无筛选时将全部服务期写入（顿号拼接展示）
    form.servicePeriod = labels.join('、')
    ElMessage.success(`已选中本次全部服务期（共 ${labels.length} 个）`)
  }

  function viewPollingTable() {
    if (!form.pollingTableName) {
      ElMessage.warning('请先选择轮询表')
      return
    }
    ElMessage.info(`轮询表「${form.pollingTableName}」详情（原型示意，暂无独立页面）`)
  }

  async function handleSubmit() {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return
    const strategy = meta.wecomCsStrategies.find((o) => Number(o.value) === form.wecomStrategyId)
    saving.value = true
    try {
      await saveCsPollingPlan({
        id: form.id || undefined,
        productName: form.productName,
        versionName: form.versionName,
        servicePeriod: form.servicePeriod,
        pollingTableName: form.pollingTableName,
        coordinatorCs: form.coordinatorCs,
        wecomStrategyId: form.wecomStrategyId,
        wecomStrategyName: strategy?.label || '',
        preferStrategyName: form.preferStrategyName
      })
      ElMessage.success('提交成功')
      emit('update:visible', false)
      emit('saved')
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : '提交失败'
      ElMessage.error(msg)
    } finally {
      saving.value = false
    }
  }
</script>

<style lang="scss" scoped>
  .period-field {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }

  .warn-tip {
    margin: 0 0 0 140px;
    color: var(--el-color-danger);
    font-size: 13px;
    line-height: 1.5;
  }
</style>
