<template>
  <!-- 新工作台 · 期次统计（组织维度） -->
  <div class="crm-list-page org-term-stats">
    <ElCard shadow="never" class="filter-card">
      <div class="dim-tabs">
        <ElRadioGroup v-model="filterForm.dimension" @change="onDimensionChange">
          <ElRadioButton value="dept">部门</ElRadioButton>
          <ElRadioButton value="group">组</ElRadioButton>
          <ElRadioButton value="team">小组</ElRadioButton>
          <ElRadioButton value="staff">员工</ElRadioButton>
        </ElRadioGroup>
      </div>
      <ElForm :model="filterForm" class="filter-form-content" label-width="90px">
        <ElFormItem label="期次名称">
          <ElInput
            v-model="filterForm.name"
            clearable
            placeholder="请输入期次名称"
            style="width: 180px"
          />
        </ElFormItem>
        <ElFormItem label="开班时间">
          <ElDatePicker
            v-model="filterForm.openDateRange"
            type="daterange"
            value-format="YYYY-MM-DD"
            start-placeholder="开始"
            end-placeholder="结束"
            style="width: 240px"
          />
        </ElFormItem>
        <ElFormItem label="上课时间">
          <ElDatePicker
            v-model="filterForm.classDateRange"
            type="daterange"
            value-format="YYYY-MM-DD"
            start-placeholder="开始"
            end-placeholder="结束"
            style="width: 240px"
          />
        </ElFormItem>
        <ElFormItem label="部门">
          <ElSelect v-model="filterForm.deptId" clearable placeholder="部门" style="width: 140px">
            <ElOption v-for="d in deptOptions" :key="d.id" :label="d.name" :value="d.id" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem v-if="filterForm.dimension === 'staff'" label="员工">
          <ElSelect v-model="filterForm.staffId" clearable placeholder="员工" style="width: 140px">
            <ElOption v-for="s in staffOptions" :key="s.id" :label="s.name" :value="s.id" />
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
      <div class="status-tabs">
        <ElRadioGroup v-model="filterForm.status" @change="handleSearch">
          <ElRadioButton value="running">进行中</ElRadioButton>
          <ElRadioButton value="pending">待开始</ElRadioButton>
          <ElRadioButton value="ended">已结束</ElRadioButton>
          <ElRadioButton value="all">全部</ElRadioButton>
        </ElRadioGroup>
      </div>
      <div class="table-scroll">
        <TermStatsTable
          :data="tableData"
          :loading="loading"
          :name-clickable="false"
          :owner-mode="filterForm.dimension"
          :owner-label="ownerLabel"
          headcount-label="班级人数"
          @metric-click="onMetric"
        />
      </div>
      <div class="pagination-container">
        <ElPagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next"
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
  import {
    fetchTermStatsDeptOptions,
    fetchTermStatsList,
    fetchTermStatsStaffOptions
  } from '@/api/term-stats'
  import {
    ORG_DIMENSION_LABEL,
    type OrgDimension,
    type TermRunStatus,
    type TermStatsRow
  } from '@/types/term-stats'
  import TermStatsTable from '@/views/new-workbench/components/TermStatsTable.vue'

  defineOptions({ name: 'NewWorkbenchClassStats' })

  const loading = ref(false)
  const tableData = ref<TermStatsRow[]>([])
  const deptOptions = ref<Array<{ id: number; name: string }>>([])
  const staffOptions = ref<Array<{ id: number; name: string }>>([])
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive({
    dimension: 'dept' as OrgDimension,
    name: '',
    openDateRange: null as [string, string] | null,
    classDateRange: null as [string, string] | null,
    deptId: undefined as number | undefined,
    staffId: undefined as number | undefined,
    status: 'running' as TermRunStatus
  })

  const ownerLabel = computed(() => ORG_DIMENSION_LABEL[filterForm.dimension])

  async function loadOptions() {
    const [d, s] = await Promise.all([fetchTermStatsDeptOptions(), fetchTermStatsStaffOptions()])
    deptOptions.value = d.data
    staffOptions.value = s.data
  }

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchTermStatsList({
        page: pagination.page,
        pageSize: pagination.pageSize,
        name: filterForm.name || undefined,
        openDateRange: filterForm.openDateRange,
        classDateRange: filterForm.classDateRange,
        deptId: filterForm.deptId,
        staffId: filterForm.dimension === 'staff' ? filterForm.staffId : undefined,
        status: filterForm.status,
        dimension: filterForm.dimension,
        scope: 'org'
      })
      tableData.value = res.data.list
      pagination.total = res.data.total
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '加载失败')
    } finally {
      loading.value = false
    }
  }

  function handleSearch() {
    pagination.page = 1
    loadList()
  }

  function onDimensionChange() {
    if (filterForm.dimension !== 'staff') filterForm.staffId = undefined
    handleSearch()
  }

  function handleReset() {
    filterForm.name = ''
    filterForm.openDateRange = null
    filterForm.classDateRange = null
    filterForm.deptId = undefined
    filterForm.staffId = undefined
    filterForm.status = 'running'
    handleSearch()
  }

  function onMetric(row: TermStatsRow, field: string) {
    ElMessage.info(`下钻 ${row.name} · ${field}（原型示意）`)
  }

  onMounted(async () => {
    try {
      await loadOptions()
    } catch {
      /* ignore */
    }
    loadList()
  })
</script>

<style scoped lang="scss">
  @use '@/styles/crm-list-page.scss';

  .dim-tabs {
    margin-bottom: 12px;
  }

  .status-tabs {
    margin-bottom: 12px;
  }

  .table-scroll {
    flex: 1;
    min-height: 360px;
    overflow: auto;
    width: 100%;
  }

  .table-card {
    :deep(.el-card__body) {
      min-height: 480px;
    }
  }
</style>
