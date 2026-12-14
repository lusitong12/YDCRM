<template>
  <ElDialog
    :model-value="visible"
    :title="title"
    width="1080px"
    destroy-on-close
    class="whitelist-form-dialog"
    @update:model-value="emit('update:visible', $event)"
    @closed="resetForm"
  >
    <ElScrollbar max-height="70vh">
      <ElAlert
        type="info"
        show-icon
        :closable="false"
        class="tip-alert"
        title="同一期次下可同时配置实验组和对照组。实验组销售名下客户将执行 SABC 预测打标，对照组作为对比基准不执行打标。"
      />

      <ElForm
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="110px"
        :disabled="readonly"
        class="whitelist-form"
      >
        <ElFormItem label="期次名称" prop="classId" required>
          <template #label>
            <span class="label-with-tip">
              期次名称
              <ElTooltip content="仅展示未完班、且尚未配置白名单的期次（编辑时保留当前期次）" placement="top">
                <ElIcon class="tip-icon"><QuestionFilled /></ElIcon>
              </ElTooltip>
            </span>
          </template>
          <ElSelect
            v-model="form.classId"
            filterable
            placeholder="请选择"
            style="width: 320px"
            :disabled="readonly || mode === 'edit'"
          >
            <ElOption v-for="c in classOptions" :key="c.id" :label="c.name" :value="c.id" />
          </ElSelect>
        </ElFormItem>

        <ElFormItem label="销售分组配置" required class="group-config-item">
          <template #label>
            <span class="label-with-tip">
              销售分组配置
              <ElTooltip
                content="请为销售分配实验组或对照组；未分配记为不参与，其客户不计入实验统计"
                placement="top"
              >
                <ElIcon class="tip-icon"><QuestionFilled /></ElIcon>
              </ElTooltip>
            </span>
          </template>

          <div class="group-config-body">
            <div class="count-cards">
              <div class="count-card">
                <div class="count-label">实验组客户数</div>
                <div class="count-value is-experiment">{{ experimentCustomerCount }}</div>
              </div>
              <div class="count-card">
                <div class="count-label">对照组客户数</div>
                <div class="count-value is-control">{{ controlCustomerCount }}</div>
              </div>
              <div class="count-card">
                <div class="count-label">未分配客户数</div>
                <div class="count-value is-none">{{ unassignedCustomerCount }}</div>
              </div>
            </div>

            <div class="auto-row">
              <span class="auto-label">自动分组:</span>
              <ElTooltip
                content="选择后根据销售历史分组进行选择，未设置的默认选择「不参与」"
                placement="top"
              >
                <ElButton type="primary" :disabled="readonly" @click="assignByLastGroup">
                  按销售人员上次所在组自动分组
                </ElButton>
              </ElTooltip>
              <ElTooltip
                content="按近3个月转化率高低交错分配实验组与对照组"
                placement="top"
              >
                <ElButton type="primary" :disabled="readonly" @click="assignByHistory">
                  按销售历史数据自动分组
                </ElButton>
              </ElTooltip>
            </div>

            <WhitelistGroupImport
              ref="importRef"
              :disabled="readonly"
              :sales-list="form.salesList"
              @applied="onImportApplied"
            />

            <div class="sales-toolbar">
              <span class="filter-label">部门</span>
              <ElSelect
                v-model="salesFilter.deptId"
                clearable
                placeholder="请选择"
                class="filter-gap"
                style="width: 140px"
              >
                <ElOption v-for="d in deptOptions" :key="d.id" :label="d.name" :value="d.id" />
              </ElSelect>
              <span class="filter-label">销售</span>
              <ElSelect
                v-model="salesFilter.salesId"
                filterable
                clearable
                placeholder="请输入销售姓名搜索"
                class="filter-gap"
                style="width: 200px"
              >
                <ElOption
                  v-for="s in salesNameOptions"
                  :key="s.salesId"
                  :label="s.salesName"
                  :value="s.salesId"
                />
              </ElSelect>
              <span class="filter-label">分组</span>
              <ElSelect
                v-model="salesFilter.group"
                clearable
                placeholder="请选择"
                class="filter-gap"
                style="width: 140px"
              >
                <ElOption
                  v-for="(label, key) in SALES_GROUP_LABEL"
                  :key="key"
                  :label="label"
                  :value="key"
                />
              </ElSelect>
              <div class="toolbar-actions">
                <ElButton :disabled="readonly" @click="setAllGroup('experiment')">
                  全选为实验组
                </ElButton>
                <ElButton class="btn-control" :disabled="readonly" @click="setAllGroup('control')">
                  全选为对照组
                </ElButton>
                <ElButton :disabled="readonly" @click="setAllGroup('none')">清空分组</ElButton>
              </div>
            </div>

            <ElTable :data="filteredSales" max-height="320" class="sales-table" empty-text="暂无数据">
              <ElTableColumn type="index" label="序号" width="64" align="center" />
              <ElTableColumn prop="employeeNo" label="工号" width="100" />
              <ElTableColumn prop="salesName" label="销售姓名" min-width="100" />
              <ElTableColumn prop="deptName" label="所属部门" min-width="120" />
              <ElTableColumn label="近3个月转化率" width="130" align="right">
                <template #default="{ row }">{{ formatRate(row.convertRate3m) }}</template>
              </ElTableColumn>
              <ElTableColumn
                prop="inClassCustomerCount"
                label="客户数"
                width="90"
                align="right"
              />
              <ElTableColumn label="上次所在组" width="110">
                <template #default="{ row }">
                  {{ SALES_GROUP_LABEL[row.lastGroup as SalesGroupType] }}
                </template>
              </ElTableColumn>
              <ElTableColumn label="分组" min-width="220">
                <template #default="{ row }">
                  <ElRadioGroup v-model="row.group" :disabled="readonly" size="small">
                    <ElRadioButton value="experiment">实验组</ElRadioButton>
                    <ElRadioButton value="control">对照组</ElRadioButton>
                    <ElRadioButton value="none">不参与</ElRadioButton>
                  </ElRadioGroup>
                </template>
              </ElTableColumn>
            </ElTable>
          </div>
        </ElFormItem>

        <ElFormItem label="备注">
          <ElInput
            v-model="form.remark"
            type="textarea"
            :rows="3"
            maxlength="100"
            show-word-limit
            placeholder="这里是提示"
          />
        </ElFormItem>
      </ElForm>
    </ElScrollbar>

    <template v-if="!readonly" #footer>
      <ElButton @click="emit('update:visible', false)">取消</ElButton>
      <ElButton type="primary" :loading="saving" @click="handleSave">确定</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { QuestionFilled } from '@element-plus/icons-vue'
  import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
  import { computed, reactive, ref, watch } from 'vue'
  import {
    fetchPredictWhitelistDetail,
    fetchWhitelistClassOptions,
    fetchWhitelistSalesPool,
    savePredictWhitelist
  } from '@/api/predict-level'
  import {
    SALES_GROUP_LABEL,
    type PredictOption,
    type SalesGroupType,
    type WhitelistSalesRow
  } from '@/types/predict-level'
  import WhitelistGroupImport from './WhitelistGroupImport.vue'

  const props = defineProps<{
    visible: boolean
    mode: 'create' | 'edit' | 'view'
    recordId?: number | null
  }>()

  const emit = defineEmits<{
    'update:visible': [value: boolean]
    saved: []
  }>()

  const formRef = ref<FormInstance>()
  const importRef = ref<InstanceType<typeof WhitelistGroupImport>>()
  const saving = ref(false)
  const classOptions = ref<PredictOption[]>([])
  const form = reactive({
    id: 0,
    classId: undefined as number | undefined,
    remark: '',
    autoAssignByLastGroup: false,
    autoAssignBySystem: false,
    salesList: [] as WhitelistSalesRow[]
  })
  const salesFilter = reactive({
    deptId: undefined as number | undefined,
    salesId: undefined as number | undefined,
    group: '' as SalesGroupType | ''
  })

  const readonly = computed(() => props.mode === 'view')
  const title = computed(() => {
    if (props.mode === 'create') return '新增'
    if (props.mode === 'edit') return '编辑'
    return '查看'
  })

  const deptOptions = computed(() => {
    const map = new Map<number, string>()
    form.salesList.forEach((s) => map.set(s.deptId, s.deptName))
    return [...map.entries()].map(([id, name]) => ({ id, name }))
  })

  const salesNameOptions = computed(() =>
    form.salesList.map((s) => ({ salesId: s.salesId, salesName: s.salesName }))
  )

  const filteredSales = computed(() => {
    return form.salesList.filter((s) => {
      if (salesFilter.deptId && s.deptId !== salesFilter.deptId) return false
      if (salesFilter.salesId && s.salesId !== salesFilter.salesId) return false
      if (salesFilter.group && s.group !== salesFilter.group) return false
      return true
    })
  })

  const experimentCustomerCount = computed(() => sumCustomers('experiment'))
  const controlCustomerCount = computed(() => sumCustomers('control'))
  const unassignedCustomerCount = computed(() => sumCustomers('none'))

  const rules: FormRules = {
    classId: [{ required: true, message: '请选择期次名称', trigger: 'change' }]
  }

  function sumCustomers(group: SalesGroupType) {
    return form.salesList
      .filter((s) => s.group === group)
      .reduce((sum, s) => sum + s.inClassCustomerCount, 0)
  }

  function formatRate(rate: number) {
    return `${(rate * 100).toFixed(1)}%`
  }

  function onImportApplied() {
    form.autoAssignByLastGroup = false
    form.autoAssignBySystem = false
  }

  function resetForm() {
    form.id = 0
    form.classId = undefined
    form.remark = ''
    form.autoAssignByLastGroup = false
    form.autoAssignBySystem = false
    form.salesList = []
    salesFilter.deptId = undefined
    salesFilter.salesId = undefined
    salesFilter.group = ''
    importRef.value?.reset()
    formRef.value?.clearValidate()
  }

  function setAllGroup(group: SalesGroupType) {
    const ids = new Set(filteredSales.value.map((s) => s.salesId))
    form.salesList.forEach((s) => {
      if (ids.has(s.salesId)) s.group = group
    })
  }

  function assignByLastGroup() {
    form.autoAssignByLastGroup = true
    form.autoAssignBySystem = false
    form.salesList.forEach((s) => {
      s.group = s.lastGroup === 'none' ? 'none' : s.lastGroup
    })
    ElMessage.success('已按上次所在组完成自动分组')
  }

  function assignByHistory() {
    form.autoAssignByLastGroup = false
    form.autoAssignBySystem = true
    const sorted = [...form.salesList].sort((a, b) => b.convertRate3m - a.convertRate3m)
    sorted.forEach((s, idx) => {
      s.group = idx % 2 === 0 ? 'experiment' : 'control'
    })
    ElMessage.success('已按销售历史数据完成自动分组')
  }

  async function loadOptions() {
    const excludeId = props.mode === 'edit' ? props.recordId || undefined : undefined
    const [classRes, poolRes] = await Promise.all([
      fetchWhitelistClassOptions(excludeId),
      fetchWhitelistSalesPool()
    ])
    classOptions.value = classRes.data
    if (props.mode === 'create') {
      form.salesList = poolRes.data.map((s) => ({ ...s }))
      if (!form.classId && classOptions.value.length) {
        form.classId = classOptions.value[0].id
      }
    }
  }

  async function loadDetail() {
    if (!props.recordId) return
    const res = await fetchPredictWhitelistDetail(props.recordId)
    const detail = res.data
    form.id = detail.id
    form.classId = detail.classId
    form.remark = detail.remark
    form.autoAssignByLastGroup = detail.autoAssignByLastGroup
    form.autoAssignBySystem = detail.autoAssignBySystem
    form.salesList = detail.salesList.map((s) => ({ ...s }))
    if (!classOptions.value.some((c) => c.id === detail.classId)) {
      classOptions.value = [{ id: detail.classId, name: detail.className }, ...classOptions.value]
    }
  }

  watch(
    () => props.visible,
    async (vis) => {
      if (!vis) return
      try {
        await loadOptions()
        if (props.mode !== 'create') await loadDetail()
      } catch (error: unknown) {
        const msg = error instanceof Error ? error.message : '加载失败'
        ElMessage.error(msg)
      }
    }
  )

  async function handleSave() {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return
    if (experimentCustomerCount.value <= 0) {
      ElMessage.warning('实验组客户不可为空，请为实验组分配销售')
      return
    }
    if (controlCustomerCount.value <= 0) {
      ElMessage.warning('对照组客户不可为空，请为对照组分配销售')
      return
    }
    saving.value = true
    try {
      await savePredictWhitelist({
        id: form.id || undefined,
        classId: Number(form.classId),
        remark: form.remark,
        autoAssignByLastGroup: form.autoAssignByLastGroup,
        autoAssignBySystem: form.autoAssignBySystem,
        salesList: form.salesList.map((s) => ({ ...s }))
      })
      ElMessage.success('保存成功')
      emit('update:visible', false)
      emit('saved')
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : '保存失败'
      ElMessage.error(msg)
    } finally {
      saving.value = false
    }
  }
</script>

<style scoped lang="scss" src="./WhitelistFormDialog.scss"></style>
