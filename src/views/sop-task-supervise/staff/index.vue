<template>
  <div class="crm-list-page supervise-staff-page">
    <ElCard shadow="never" class="filter-card">
      <SuperviseTabs />
      <ElForm :model="filterForm" class="filter-form-content" label-width="70px">
        <ElFormItem label="截止日期">
          <ElDatePicker
            v-model="filterForm.asOf"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="选择日期"
            clearable
            style="width: 180px"
          />
        </ElFormItem>
        <ElFormItem label="部门">
          <ElInput
            v-model="filterForm.deptName"
            clearable
            placeholder="部门名称"
            style="width: 180px"
          />
        </ElFormItem>
        <ElFormItem label="销售">
          <ElInput
            v-model="filterForm.salesName"
            clearable
            placeholder="销售姓名"
            style="width: 160px"
          />
        </ElFormItem>
        <ElFormItem label="期次">
          <ElInput
            v-model="filterForm.className"
            clearable
            placeholder="期次名称"
            style="width: 180px"
          />
        </ElFormItem>
        <ElFormItem label="客户池">
          <ElRadioGroup v-model="filterForm.tab">
            <ElRadioButton value="all">全部</ElRadioButton>
            <ElRadioButton value="current">当期</ElRadioButton>
            <ElRadioButton value="month">当月</ElRadioButton>
            <ElRadioButton value="stock">库存</ElRadioButton>
          </ElRadioGroup>
        </ElFormItem>
        <ElFormItem label="自定义表头">
          <ElSelect
            v-model="filterForm.taskNames"
            multiple
            collapse-tags
            collapse-tags-tooltip
            clearable
            filterable
            placeholder="选择任务类型"
            style="width: 260px"
          >
            <ElOption v-for="name in taskNameOptions" :key="name" :label="name" :value="name" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label=" ">
          <ElCheckbox v-model="showTaskQty">展示任务量</ElCheckbox>
        </ElFormItem>
        <ElFormItem label=" ">
          <div class="filter-buttons">
            <ElButton type="primary" :icon="Search" @click="handleSearch">查询</ElButton>
            <ElButton @click="handleReset">重置</ElButton>
          </div>
        </ElFormItem>
      </ElForm>
    </ElCard>

    <ElCard shadow="never" class="table-card">
      <div class="table-container">
        <ElTable v-loading="loading" :data="tableData" height="100%">
          <ElTableColumn prop="className" label="期次名称" min-width="160" show-overflow-tooltip />
          <ElTableColumn prop="salesName" label="销售" width="120" />
          <ElTableColumn prop="deptName" label="部门" min-width="160" show-overflow-tooltip />
          <ElTableColumn
            v-for="col in totalCols"
            :key="col.key"
            :label="col.label"
            :min-width="100"
            align="right"
          >
            <template #default="{ row }">
              {{
                col.isRate
                  ? formatMetricRate(pickMetric(row)[col.field])
                  : pickMetric(row)[col.field]
              }}
            </template>
          </ElTableColumn>
          <ElTableColumn
            v-for="item in taskCols"
            :key="item.key"
            :label="item.label"
            :min-width="110"
            align="right"
          >
            <template #default="{ row }">
              {{
                item.col.isRate
                  ? formatMetricRate(pickMetric(row, item.taskName)[item.col.field])
                  : pickMetric(row, item.taskName)[item.col.field]
              }}
            </template>
          </ElTableColumn>
        </ElTable>
      </div>
      <div class="pagination-container">
        <ElPagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="onSizeChange"
          @current-change="loadList"
        />
      </div>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted, ref } from 'vue'
  import { useRoute } from 'vue-router'
  import { Search } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { fetchSuperviseStaff } from '@/api/sop-task'
  import type { PoolTab, SuperviseStaffRow } from '@/types/sop-task'
  import SuperviseTabs from '../components/SuperviseTabs.vue'
  import {
    buildMetricColDefs,
    formatMetricRate,
    pickMetric,
    type MetricColDef
  } from '../components/metric-columns'

  defineOptions({ name: 'SopTaskSuperviseStaff' })

  const route = useRoute()
  const loading = ref(false)
  const showTaskQty = ref(true)
  const tableData = ref<SuperviseStaffRow[]>([])
  const taskNameOptions = ref<string[]>([])
  const displayTaskNames = ref<string[]>([])

  const filterForm = ref<{
    asOf: string
    deptName: string
    salesName: string
    className: string
    salesId: number | undefined
    tab: PoolTab
    taskNames: string[]
  }>({
    asOf: '',
    deptName: '',
    salesName: '',
    className: '',
    salesId: undefined,
    tab: 'all',
    taskNames: []
  })

  const pagination = ref({ page: 1, pageSize: 20, total: 0 })

  const totalCols = computed(() => buildMetricColDefs(showTaskQty.value))

  const taskCols = computed(() => {
    const list: { key: string; label: string; taskName: string; col: MetricColDef }[] = []
    displayTaskNames.value.forEach((taskName) => {
      buildMetricColDefs(showTaskQty.value).forEach((col) => {
        list.push({
          key: `${taskName}-${col.key}`,
          label: `${taskName}-${col.label}`,
          taskName,
          col
        })
      })
    })
    return list
  })

  /** 深链带入的销售名，用于判断用户是否改动可见筛选 */
  const initialSalesName = ref<string | undefined>()

  function applyQuery() {
    const q = route.query
    if (q.salesId) {
      const id = Number(q.salesId)
      filterForm.value.salesId = Number.isFinite(id) ? id : undefined
    }
    if (typeof q.salesName === 'string' && q.salesName) {
      filterForm.value.salesName = q.salesName
      initialSalesName.value = q.salesName
    }
    // 仅读 poolTab：与壳层 SOP Tab 的 query.tab（team/staff/task）隔离，禁止回退到 tab
    const poolTab = typeof q.poolTab === 'string' ? q.poolTab : ''
    if (['all', 'current', 'month', 'stock'].includes(poolTab)) {
      filterForm.value.tab = poolTab as PoolTab
    }
  }

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchSuperviseStaff({
        page: pagination.value.page,
        pageSize: pagination.value.pageSize,
        asOf: filterForm.value.asOf || undefined,
        tab: filterForm.value.tab,
        deptName: filterForm.value.deptName || undefined,
        salesName: filterForm.value.salesName || undefined,
        className: filterForm.value.className || undefined,
        salesId: filterForm.value.salesId,
        taskNames: filterForm.value.taskNames.length ? filterForm.value.taskNames : undefined
      })
      tableData.value = res.data.list || []
      pagination.value.total = res.data.total || 0
      taskNameOptions.value = res.data.taskNames || []
      displayTaskNames.value = filterForm.value.taskNames.length
        ? filterForm.value.taskNames.filter((n) => taskNameOptions.value.includes(n))
        : [...taskNameOptions.value]
    } catch (error: any) {
      ElMessage.error(error.message || '加载失败')
    } finally {
      loading.value = false
    }
  }

  function handleSearch() {
    // 用户改动可见「销售」筛选后，不再沿用深链 salesId，避免 AND 冲突
    if (
      initialSalesName.value !== undefined &&
      filterForm.value.salesName !== initialSalesName.value
    ) {
      filterForm.value.salesId = undefined
    }
    if (!filterForm.value.salesName) {
      filterForm.value.salesId = undefined
    }
    pagination.value.page = 1
    loadList()
  }

  function handleReset() {
    filterForm.value = {
      asOf: '',
      deptName: '',
      salesName: '',
      className: '',
      salesId: undefined,
      tab: 'all',
      taskNames: []
    }
    showTaskQty.value = true
    pagination.value.page = 1
    loadList()
  }

  function onSizeChange() {
    pagination.value.page = 1
    loadList()
  }

  onMounted(() => {
    applyQuery()
    loadList()
  })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';
</style>
