<template>
  <!-- 引擎配置-模型更新日志 -->
  <div class="crm-list-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="90px">
        <ElFormItem label="客户">
          <ElInput
            v-model="filterForm.customer"
            clearable
            placeholder="姓名/昵称"
            style="width: 180px"
          />
        </ElFormItem>
        <ElFormItem label="预测等级">
          <ElSelect v-model="filterForm.predictLevel" clearable style="width: 120px">
            <ElOption v-for="lv in PREDICT_LEVELS" :key="lv" :label="lv" :value="lv" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="更新时间">
          <ElDatePicker
            v-model="dateRange"
            type="daterange"
            value-format="YYYY-MM-DD"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 260px"
          />
        </ElFormItem>
        <ElFormItem label="期次">
          <ElSelect v-model="filterForm.classId" clearable filterable style="width: 200px">
            <ElOption v-for="c in classOptions" :key="c.id" :label="c.name" :value="c.id" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="部门">
          <ElSelect
            v-model="filterForm.deptId"
            clearable
            style="width: 160px"
            @change="onDeptChange"
          >
            <ElOption v-for="d in deptOptions" :key="d.id" :label="d.name" :value="d.id" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="销售">
          <ElSelect v-model="filterForm.salesId" clearable filterable style="width: 160px">
            <ElOption v-for="s in filteredSales" :key="s.id" :label="s.name" :value="s.id" />
          </ElSelect>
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
          <ElTableColumn
            prop="customerName"
            label="客户姓名"
            min-width="100"
            show-overflow-tooltip
          />
          <ElTableColumn prop="nickname" label="昵称" min-width="100" show-overflow-tooltip />
          <ElTableColumn prop="className" label="期次" min-width="160" show-overflow-tooltip />
          <ElTableColumn prop="salesName" label="销售" width="100" />
          <ElTableColumn prop="deptName" label="部门" min-width="120" show-overflow-tooltip />
          <ElTableColumn label="预测等级" width="100">
            <template #default="{ row }">
              <ElTag size="small" :type="levelTagType(row.predictLevel)">
                {{ row.predictLevel }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn
            prop="customerAnalysis"
            label="客户分析"
            min-width="220"
            show-overflow-tooltip
          />
          <ElTableColumn prop="updateTime" label="更新时间" width="170" />
        </ElTable>
      </div>
      <div class="pagination-container">
        <ElPagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="loadList"
          @current-change="loadList"
        />
      </div>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { Search } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { computed, onMounted, reactive, ref } from 'vue'
  import { fetchModelLogFilterOptions, fetchModelLogList } from '@/api/predict-level'
  import {
    PREDICT_LEVELS,
    type ModelLogItem,
    type PredictLevel,
    type PredictOption
  } from '@/types/predict-level'

  defineOptions({ name: 'PredictModelLogs' })

  type SalesOpt = { id: number; name: string; deptId: number }

  const loading = ref(false)
  const tableData = ref<ModelLogItem[]>([])
  const classOptions = ref<PredictOption[]>([])
  const deptOptions = ref<PredictOption[]>([])
  const salesOptions = ref<SalesOpt[]>([])
  const dateRange = ref<[string, string] | null>(null)
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive({
    customer: '',
    predictLevel: '' as PredictLevel | '',
    classId: undefined as number | undefined,
    deptId: undefined as number | undefined,
    salesId: undefined as number | undefined
  })

  const filteredSales = computed(() => {
    if (!filterForm.deptId) return salesOptions.value
    return salesOptions.value.filter((s) => s.deptId === filterForm.deptId)
  })

  function levelTagType(level: PredictLevel) {
    if (level === 'S' || level === 'A') return 'success'
    if (level === 'B') return 'warning'
    return 'info'
  }

  function onDeptChange() {
    if (!filterForm.salesId) return
    const still = filteredSales.value.some((s) => s.id === filterForm.salesId)
    if (!still) filterForm.salesId = undefined
  }

  async function loadOptions() {
    const res = await fetchModelLogFilterOptions()
    classOptions.value = res.data.classes
    deptOptions.value = res.data.depts
    salesOptions.value = res.data.sales
  }

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchModelLogList({
        page: pagination.page,
        pageSize: pagination.pageSize,
        customer: filterForm.customer || undefined,
        predictLevel: filterForm.predictLevel || undefined,
        classId: filterForm.classId,
        deptId: filterForm.deptId,
        salesId: filterForm.salesId,
        updateTimeStart: dateRange.value?.[0],
        updateTimeEnd: dateRange.value?.[1]
      })
      tableData.value = res.data.list
      pagination.total = res.data.total
    } catch (error: any) {
      ElMessage.error(error.message || '加载失败')
    } finally {
      loading.value = false
    }
  }

  function handleSearch() {
    pagination.page = 1
    loadList()
  }

  function handleReset() {
    filterForm.customer = ''
    filterForm.predictLevel = ''
    filterForm.classId = undefined
    filterForm.deptId = undefined
    filterForm.salesId = undefined
    dateRange.value = null
    handleSearch()
  }

  onMounted(async () => {
    try {
      await loadOptions()
      await loadList()
    } catch (error: any) {
      ElMessage.error(error.message || '初始化失败')
    }
  })
</script>

<style scoped lang="scss">
  @use '@/styles/crm-list-page.scss';
</style>
