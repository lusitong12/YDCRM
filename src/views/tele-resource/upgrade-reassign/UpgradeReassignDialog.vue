<template>
  <ElDialog
    :model-value="visible"
    title="升级资源再分配规则"
    width="960px"
    destroy-on-close
    class="upgrade-reassign-dialog"
    @update:model-value="emit('update:visible', $event)"
    @closed="resetForm"
  >
    <ElForm ref="formRef" :model="form" :rules="rules" label-width="120px">
      <div class="top-fields">
        <ElFormItem label="成单产品" prop="productName">
          <ElSelect
            v-model="form.productName"
            filterable
            placeholder="请选择成单产品"
            style="width: 200px"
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
            placeholder="请选择"
            style="width: 140px"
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
          <ElSelect
            v-model="form.servicePeriod"
            clearable
            filterable
            placeholder="请选择"
            style="width: 160px"
          >
            <ElOption
              v-for="o in meta.servicePeriodOptions"
              :key="String(o.value)"
              :label="o.label"
              :value="String(o.value)"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="售卖价格" prop="salePrices">
          <div class="price-list">
            <div v-for="(_, idx) in form.salePrices" :key="idx" class="price-row">
              <ElInput
                v-model="form.salePrices[idx]"
                placeholder="金额"
                style="width: 100px"
              />
              <span class="unit">元</span>
              <ElButton
                v-if="form.salePrices.length > 1"
                link
                type="danger"
                @click="form.salePrices.splice(idx, 1)"
              >
                删除
              </ElButton>
            </div>
            <ElButton link type="primary" @click="form.salePrices.push('')">+ 添加</ElButton>
          </div>
        </ElFormItem>
        <ElFormItem label="企微引导加微策略" prop="wecomStrategyId" label-width="140px">
          <ElSelect
            v-model="form.wecomStrategyId"
            clearable
            filterable
            placeholder="请选择"
            style="width: 220px"
          >
            <ElOption
              v-for="o in meta.wecomUpgradeStrategies"
              :key="Number(o.value)"
              :label="o.label"
              :value="Number(o.value)"
            />
          </ElSelect>
        </ElFormItem>
      </div>

      <div class="body-split">
        <div class="left-panel">
          <div class="panel-title">升级前负责部门</div>
          <ElInput
            v-model="deptKeyword"
            clearable
            placeholder="过滤关键字"
            style="margin-bottom: 8px"
          />
          <ElTree
            ref="treeRef"
            :data="meta.deptTree"
            show-checkbox
            node-key="id"
            :props="{ label: 'label', children: 'children' }"
            :filter-node-method="filterDept"
            default-expand-all
            class="dept-tree"
          />
        </div>
        <div class="right-panel">
          <ElFormItem label="接收产品线" prop="receiveProductLine">
            <ElSelect
              v-model="form.receiveProductLine"
              filterable
              placeholder="请选择"
              style="width: 100%"
            >
              <ElOption
                v-for="o in meta.productLineOptions"
                :key="String(o.value)"
                :label="o.label"
                :value="String(o.value)"
              />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="接收对象" prop="receiveTarget">
            <ElRadioGroup v-model="form.receiveTarget">
              <ElRadio value="department">部门</ElRadio>
              <ElRadio value="staff">指定员工</ElRadio>
            </ElRadioGroup>
          </ElFormItem>
          <ElFormItem label="部门名称" prop="receiveDeptName">
            <ElSelect
              v-model="form.receiveDeptName"
              filterable
              placeholder="请选择接收部门"
              style="width: 100%"
            >
              <ElOption
                v-for="name in receiveDeptNames"
                :key="name"
                :label="name"
                :value="name"
              />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="分配方式" prop="assignMode">
            <ElRadioGroup v-model="form.assignMode">
              <ElRadio value="manual">手动分配</ElRadio>
              <ElRadio value="auto_staff">自动到员工</ElRadio>
            </ElRadioGroup>
          </ElFormItem>
          <ElFormItem label="分配时间" prop="assignTiming">
            <ElSelect v-model="form.assignTiming" style="width: 100%">
              <ElOption
                v-for="(label, value) in ASSIGN_TIMING_LABEL"
                :key="value"
                :label="label"
                :value="value"
              />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="员工范围" prop="staffScope">
            <ElSelect
              v-model="form.staffScope"
              clearable
              filterable
              allow-create
              default-first-option
              placeholder="请选择或输入"
              style="width: 100%"
            >
              <ElOption label="在职可接量员工" value="在职可接量员工" />
              <ElOption label="全部员工" value="全部员工" />
              <ElOption label="白名单员工" value="白名单员工" />
              <ElOption label="指定班次员工" value="指定班次员工" />
            </ElSelect>
          </ElFormItem>
          <ElFormItem v-if="form.assignMode === 'auto_staff'" label="轮询规则" prop="pollingRule">
            <ElSelect v-model="form.pollingRule" style="width: 100%">
              <ElOption label="自动轮询" value="自动轮询" />
            </ElSelect>
          </ElFormItem>
        </div>
      </div>
    </ElForm>
    <template #footer>
      <ElButton @click="emit('update:visible', false)">取消</ElButton>
      <ElButton type="primary" :loading="saving" @click="handleSubmit">提交</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
  import { computed, nextTick, reactive, ref, watch } from 'vue'
  import { fetchTeleResourceMeta, saveUpgradeReassignRule } from '@/api/tele-resource'
  import {
    ASSIGN_TIMING_LABEL,
    type AssignMode,
    type AssignTiming,
    type ReceiveTarget,
    type TeleDeptNode,
    type TeleOption,
    type UpgradeReassignRule
  } from '@/types/tele-resource'

  const props = defineProps<{
    visible: boolean
    record: UpgradeReassignRule | null
  }>()

  const emit = defineEmits<{
    'update:visible': [boolean]
    saved: []
  }>()

  const formRef = ref<FormInstance>()
  const treeRef = ref<{
    filter: (v: string) => void
    setCheckedKeys: (keys: number[]) => void
    getCheckedKeys: (leafOnly?: boolean) => number[]
    getCheckedNodes: (leafOnly?: boolean) => TeleDeptNode[]
  }>()
  const saving = ref(false)
  const deptKeyword = ref('')
  const meta = reactive({
    deptTree: [] as TeleDeptNode[],
    productOptions: [] as TeleOption[],
    versionOptions: [] as TeleOption[],
    servicePeriodOptions: [] as TeleOption[],
    wecomUpgradeStrategies: [] as TeleOption[],
    productLineOptions: [] as TeleOption[]
  })

  const form = reactive({
    id: 0,
    productName: '',
    versionName: '',
    servicePeriod: '',
    salePrices: [''] as string[],
    wecomStrategyId: undefined as number | undefined,
    receiveProductLine: '',
    receiveTarget: 'department' as ReceiveTarget,
    receiveDeptName: '',
    assignMode: 'manual' as AssignMode,
    assignTiming: 'on_open' as AssignTiming,
    staffScope: '在职可接量员工',
    pollingRule: '自动轮询'
  })

  const rules: FormRules = {
    productName: [{ required: true, message: '请选择成单产品', trigger: 'change' }],
    receiveProductLine: [{ required: true, message: '请选择接收产品线', trigger: 'change' }],
    receiveDeptName: [{ required: true, message: '请选择部门名称', trigger: 'change' }]
  }

  const receiveDeptNames = computed(() => {
    const names: string[] = []
    const walk = (nodes: TeleDeptNode[]) => {
      nodes.forEach((n) => {
        if (!n.children?.length) names.push(n.label)
        else walk(n.children)
      })
    }
    walk(meta.deptTree)
    return names
  })

  function filterDept(value: string, data: { label?: string }) {
    if (!value) return true
    return (data.label || '').includes(value)
  }

  watch(deptKeyword, (val) => {
    treeRef.value?.filter(val)
  })

  watch(
    () => props.visible,
    async (v) => {
      if (!v) return
      await loadMeta()
      fillForm(props.record)
      await nextTick()
      treeRef.value?.setCheckedKeys(props.record?.beforeDeptIds || [])
    }
  )

  async function loadMeta() {
    const res = await fetchTeleResourceMeta()
    Object.assign(meta, {
      deptTree: res.data.deptTree,
      productOptions: res.data.productOptions,
      versionOptions: res.data.versionOptions,
      servicePeriodOptions: res.data.servicePeriodOptions,
      wecomUpgradeStrategies: res.data.wecomUpgradeStrategies,
      productLineOptions: res.data.productLineOptions
    })
  }

  function fillForm(row: UpgradeReassignRule | null) {
    form.id = row?.id || 0
    form.productName = row?.productName || ''
    form.versionName = row?.versionName || ''
    form.servicePeriod = row?.servicePeriod || ''
    form.salePrices = row?.salePrices?.length ? [...row.salePrices] : ['']
    form.wecomStrategyId = row?.wecomStrategyId
    form.receiveProductLine = row?.receiveProductLine || ''
    form.receiveTarget = row?.receiveTarget || 'department'
    form.receiveDeptName = row?.receiveDeptName || ''
    form.assignMode = row?.assignMode || 'manual'
    form.assignTiming = row?.assignTiming || 'on_open'
    form.staffScope = row?.staffScope || '在职可接量员工'
    form.pollingRule = row?.pollingRule === '-' ? '自动轮询' : row?.pollingRule || '自动轮询'
  }

  function resetForm() {
    formRef.value?.clearValidate()
    deptKeyword.value = ''
  }

  function resolveBeforeDeptName(nodes: TeleDeptNode[]) {
    if (!nodes.length) return '未选择部门'
    return nodes.map((n) => n.label).join('、')
  }

  async function handleSubmit() {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return
    const checkedIds = (treeRef.value?.getCheckedKeys(false) || []) as number[]
    if (!checkedIds.length) {
      ElMessage.warning('请选择升级前负责部门')
      return
    }
    const checkedNodes = treeRef.value?.getCheckedNodes(true) || []
    const strategy = meta.wecomUpgradeStrategies.find((o) => Number(o.value) === form.wecomStrategyId)
    saving.value = true
    try {
      await saveUpgradeReassignRule({
        id: form.id || undefined,
        productName: form.productName,
        versionName: form.versionName,
        servicePeriod: form.servicePeriod,
        salePrices: form.salePrices,
        wecomStrategyId: form.wecomStrategyId,
        wecomStrategyName: strategy?.label || '',
        beforeDeptIds: checkedIds,
        beforeDeptName: resolveBeforeDeptName(checkedNodes),
        receiveProductLine: form.receiveProductLine,
        receiveTarget: form.receiveTarget,
        receiveDeptName: form.receiveDeptName,
        assignMode: form.assignMode,
        assignTiming: form.assignTiming,
        staffScope: form.staffScope,
        pollingRule: form.assignMode === 'auto_staff' ? form.pollingRule : '-',
        afterDeptOrStaff:
          form.receiveTarget === 'staff'
            ? `${form.receiveDeptName}/${form.staffScope || '指定员工'}`
            : form.receiveDeptName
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
  .top-fields {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 8px;
    margin-bottom: 12px;
  }

  .price-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
    align-items: flex-start;
  }

  .price-row {
    display: flex;
    align-items: center;
    gap: 6px;

    .unit {
      color: var(--el-text-color-secondary);
    }
  }

  .body-split {
    display: flex;
    gap: 16px;
    min-height: 360px;
  }

  .left-panel {
    width: 320px;
    flex-shrink: 0;
    border: 1px solid var(--el-border-color);
    border-radius: 8px;
    padding: 12px;
    display: flex;
    flex-direction: column;

    .panel-title {
      font-weight: 600;
      margin-bottom: 8px;
    }

    .dept-tree {
      flex: 1;
      overflow: auto;
      max-height: 320px;
    }
  }

  .right-panel {
    flex: 1;
    min-width: 0;
  }
</style>
