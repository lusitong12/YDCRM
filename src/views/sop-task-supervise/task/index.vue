<template>
  <div class="crm-list-page supervise-task-page">
    <ElCard shadow="never" class="filter-card">
      <SuperviseTabs />
      <ElForm :model="filterForm" class="filter-form-content" label-width="80px">
        <ElFormItem label="任务名称">
          <ElInput
            v-model="filterForm.taskName"
            clearable
            placeholder="任务名称"
            style="width: 180px"
          />
        </ElFormItem>
        <ElFormItem label="任务状态">
          <ElSelect v-model="filterForm.status" clearable placeholder="全部" style="width: 140px">
            <ElOption label="待办中" value="pending" />
            <ElOption label="已完成" value="completed" />
            <ElOption label="已取消" value="cancelled" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="部门">
          <ElInput
            v-model="filterForm.deptName"
            clearable
            placeholder="服务部门"
            style="width: 180px"
          />
        </ElFormItem>
        <ElFormItem label="销售">
          <ElInput
            v-model="filterForm.salesName"
            clearable
            placeholder="服务销售"
            style="width: 160px"
          />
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
          <ElTableColumn prop="taskName" label="任务名称" min-width="120" show-overflow-tooltip />
          <ElTableColumn label="状态" width="120">
            <template #default="{ row }">
              <ElTag :type="statusTagType(row)" size="small">
                {{ statusText(row) }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="className" label="期次" min-width="140" show-overflow-tooltip />
          <ElTableColumn label="客户昵称" min-width="120">
            <template #default="{ row }">
              <ElButton link type="primary" @click="openCustomer(row.customerId)">
                {{ row.customerNickname }}
              </ElButton>
            </template>
          </ElTableColumn>
          <ElTableColumn
            prop="triggerConditions"
            label="触发条件"
            min-width="140"
            show-overflow-tooltip
          />
          <ElTableColumn label="等待时长" width="110" align="right">
            <template #default="{ row }">{{ formatWait(row.waitMinutes) }}</template>
          </ElTableColumn>
          <ElTableColumn prop="startTime" label="开始时间" width="170" />
          <ElTableColumn prop="overdueTime" label="逾期时间" width="170">
            <template #default="{ row }">{{ row.overdueTime || '-' }}</template>
          </ElTableColumn>
          <ElTableColumn prop="endTime" label="结束时间" width="170">
            <template #default="{ row }">{{ row.endTime || '-' }}</template>
          </ElTableColumn>
          <ElTableColumn
            prop="serviceDept"
            label="服务部门"
            min-width="150"
            show-overflow-tooltip
          />
          <ElTableColumn prop="serviceSales" label="服务销售" width="110" />
          <ElTableColumn label="结束方式" width="100">
            <template #default="{ row }">{{ endModeText(row.endMode) }}</template>
          </ElTableColumn>
          <ElTableColumn prop="endReason" label="结束原因" min-width="140" show-overflow-tooltip>
            <template #default="{ row }">{{ row.endReason || '-' }}</template>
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
  import { onMounted, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { Search } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { fetchSuperviseTaskList } from '@/api/sop-task'
  import type { SopTaskEndMode, SopTaskItem, SopTaskStatus } from '@/types/sop-task'
  import { TASK_STATUS_LABEL } from '@/types/sop-task'
  import SuperviseTabs from '../components/SuperviseTabs.vue'

  defineOptions({ name: 'SopTaskSuperviseTask' })

  const router = useRouter()
  const loading = ref(false)
  const tableData = ref<SopTaskItem[]>([])

  const filterForm = ref<{
    taskName: string
    status: SopTaskStatus | ''
    deptName: string
    salesName: string
  }>({
    taskName: '',
    status: '',
    deptName: '',
    salesName: ''
  })

  const pagination = ref({ page: 1, pageSize: 20, total: 0 })

  function statusText(row: SopTaskItem) {
    const base = TASK_STATUS_LABEL[row.status] || row.status
    return row.overdue && row.status === 'pending' ? `${base}(逾期)` : base
  }

  function statusTagType(row: SopTaskItem): 'danger' | 'success' | 'info' | 'warning' {
    if (row.overdue && row.status === 'pending') return 'danger'
    if (row.status === 'completed') return 'success'
    if (row.status === 'cancelled') return 'info'
    return 'warning'
  }

  function endModeText(mode: SopTaskEndMode | '') {
    if (mode === 'manual') return '人工'
    if (mode === 'system') return '系统'
    return '-'
  }

  function formatWait(minutes: number | null) {
    if (minutes === null || minutes === undefined) return '-'
    if (minutes < 60) return `${minutes}分钟`
    const h = Math.floor(minutes / 60)
    const m = minutes % 60
    return m ? `${h}小时${m}分` : `${h}小时`
  }

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchSuperviseTaskList({
        page: pagination.value.page,
        pageSize: pagination.value.pageSize,
        taskName: filterForm.value.taskName || undefined,
        status: filterForm.value.status || undefined,
        deptName: filterForm.value.deptName || undefined,
        salesName: filterForm.value.salesName || undefined
      })
      tableData.value = res.data.list || []
      pagination.value.total = res.data.total || 0
    } catch (error: any) {
      ElMessage.error(error.message || '加载失败')
    } finally {
      loading.value = false
    }
  }

  function handleSearch() {
    pagination.value.page = 1
    loadList()
  }

  function handleReset() {
    filterForm.value = { taskName: '', status: '', deptName: '', salesName: '' }
    pagination.value.page = 1
    loadList()
  }

  function onSizeChange() {
    pagination.value.page = 1
    loadList()
  }

  function openCustomer(customerId: number) {
    router.push(`/customer-mgmt/detail/${customerId}`)
  }

  onMounted(() => {
    loadList()
  })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';
</style>
