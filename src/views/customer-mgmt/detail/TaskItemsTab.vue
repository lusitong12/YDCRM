<template>
  <!-- 客户详情-任务项 -->
  <div class="detail-log-panel task-items-tab">
    <ElForm :model="filterForm" class="filter-row" label-width="80px">
      <ElFormItem label="任务名称">
        <ElInput
          v-model="filterForm.taskName"
          clearable
          placeholder="请输入任务名称"
          style="width: 200px"
        />
      </ElFormItem>
      <ElFormItem label="任务状态">
        <ElSelect v-model="filterForm.status" clearable placeholder="全部" style="width: 140px">
          <ElOption label="待办中" value="pending" />
          <ElOption label="已取消" value="cancelled" />
          <ElOption label="已完成" value="completed" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label=" ">
        <ElButton type="primary" :icon="Search" @click="handleSearch">查询</ElButton>
        <ElButton @click="handleReset">重置</ElButton>
        <ElButton type="warning" @click="openBatchMark">批量手动标记</ElButton>
      </ElFormItem>
    </ElForm>

    <ElTable
      v-loading="loading"
      :data="tableData"
      empty-text="暂无任务项"
      @selection-change="onSelectionChange"
    >
      <ElTableColumn type="selection" width="48" :selectable="rowSelectable" />
      <ElTableColumn prop="taskName" label="任务名称" min-width="120" show-overflow-tooltip />
      <ElTableColumn label="状态" width="120">
        <template #default="{ row }">
          <ElTag :type="statusTagType(row.status)" size="small">
            {{ statusLabel(row.status) }}
          </ElTag>
          <ElTag
            v-if="row.overdue && row.status === 'pending'"
            type="danger"
            size="small"
            class="ml4"
          >
            逾期
          </ElTag>
        </template>
      </ElTableColumn>
      <ElTableColumn prop="className" label="期次" min-width="130" show-overflow-tooltip />
      <ElTableColumn
        prop="triggerConditions"
        label="触发条件"
        min-width="120"
        show-overflow-tooltip
      />
      <ElTableColumn label="等待时长" width="100">
        <template #default="{ row }">
          {{ formatWait(row.waitMinutes) }}
        </template>
      </ElTableColumn>
      <ElTableColumn prop="startTime" label="开始时间" width="160" />
      <ElTableColumn prop="overdueTime" label="逾期时间" width="160">
        <template #default="{ row }">{{ row.overdueTime || '-' }}</template>
      </ElTableColumn>
      <ElTableColumn prop="endTime" label="结束时间" width="160">
        <template #default="{ row }">{{ row.endTime || '-' }}</template>
      </ElTableColumn>
      <ElTableColumn prop="serviceDept" label="服务部门" min-width="130" show-overflow-tooltip />
      <ElTableColumn prop="serviceSales" label="服务销售" width="100" />
      <ElTableColumn label="结束方式" width="90">
        <template #default="{ row }">
          {{ endModeLabel(row.endMode) }}
        </template>
      </ElTableColumn>
      <ElTableColumn label="结束原因" min-width="120">
        <template #default="{ row }">
          <ElTooltip
            v-if="row.endReason"
            :content="row.endReason"
            placement="top"
            :show-after="300"
          >
            <span class="reason-ellip">{{ row.endReason }}</span>
          </ElTooltip>
          <span v-else>-</span>
        </template>
      </ElTableColumn>
      <ElTableColumn prop="courseType" label="课程类型" width="100" />
      <ElTableColumn prop="sopName" label="SOP" min-width="110" show-overflow-tooltip />
      <ElTableColumn prop="stageName" label="环节" width="100" show-overflow-tooltip />
      <ElTableColumn prop="nodeName" label="节点" width="100" show-overflow-tooltip />
      <ElTableColumn label="操作" fixed="right" width="110">
        <template #default="{ row }">
          <ElButton
            v-if="row.status === 'pending'"
            link
            type="primary"
            @click="openSingleMark(row)"
          >
            手动标记
          </ElButton>
          <span v-else>-</span>
        </template>
      </ElTableColumn>
    </ElTable>

    <div class="pager">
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

    <ElDialog v-model="markVisible" title="手动标记" width="440px" destroy-on-close>
      <ElForm :model="markForm" label-width="90px">
        <ElFormItem label="标记状态" required>
          <ElRadioGroup v-model="markForm.status">
            <ElRadio value="completed">已完成</ElRadio>
            <ElRadio value="cancelled">已取消</ElRadio>
          </ElRadioGroup>
        </ElFormItem>
        <ElFormItem label="结束原因" required>
          <ElInput
            v-model="markForm.endReason"
            type="textarea"
            :rows="3"
            maxlength="200"
            show-word-limit
            placeholder="请输入结束原因"
          />
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="markVisible = false">取消</ElButton>
        <ElButton type="primary" :loading="markSaving" @click="submitMark">确定</ElButton>
      </template>
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
  import { Search } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { onMounted, reactive, ref, watch } from 'vue'
  import { fetchCustomerTaskList, markSopTasks } from '@/api/sop-task'
  import type { SopTaskItem, SopTaskStatus } from '@/types/sop-task'
  import { TASK_STATUS_LABEL } from '@/types/sop-task'

  const props = defineProps<{ customerId: number }>()

  const loading = ref(false)
  const markSaving = ref(false)
  const markVisible = ref(false)
  const tableData = ref<SopTaskItem[]>([])
  const selectedRows = ref<SopTaskItem[]>([])
  const markIds = ref<number[]>([])
  const pagination = reactive({ page: 1, pageSize: 10, total: 0 })
  const filterForm = reactive({ taskName: '', status: '' as SopTaskStatus | '' })
  const markForm = reactive({
    status: 'completed' as 'completed' | 'cancelled',
    endReason: ''
  })

  function rowSelectable(row: SopTaskItem) {
    return row.status === 'pending'
  }

  function statusTagType(status: SopTaskStatus) {
    if (status === 'completed') return 'success'
    if (status === 'cancelled') return 'info'
    return 'warning'
  }

  function statusLabel(status: SopTaskStatus) {
    return TASK_STATUS_LABEL[status]
  }

  function endModeLabel(mode: SopTaskItem['endMode']) {
    if (mode === 'manual') return '手动'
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

  function onSelectionChange(rows: SopTaskItem[]) {
    selectedRows.value = rows.filter((r) => r.status === 'pending')
  }

  async function loadList() {
    if (!props.customerId) return
    loading.value = true
    try {
      const res = await fetchCustomerTaskList({
        customerId: props.customerId,
        page: pagination.page,
        pageSize: pagination.pageSize,
        taskName: filterForm.taskName || undefined,
        status: filterForm.status || ''
      })
      tableData.value = res.data.list
      pagination.total = res.data.total
      selectedRows.value = []
    } catch (error: any) {
      ElMessage.error(error?.message || '加载任务项失败')
    } finally {
      loading.value = false
    }
  }

  function handleSearch() {
    pagination.page = 1
    loadList()
  }

  function handleReset() {
    filterForm.taskName = ''
    filterForm.status = ''
    handleSearch()
  }

  function openBatchMark() {
    if (!selectedRows.value.length) {
      ElMessage.warning('请选择待办中任务')
      return
    }
    markIds.value = selectedRows.value.map((r) => r.id)
    markForm.status = 'completed'
    markForm.endReason = ''
    markVisible.value = true
  }

  function openSingleMark(row: SopTaskItem) {
    markIds.value = [row.id]
    markForm.status = 'completed'
    markForm.endReason = ''
    markVisible.value = true
  }

  async function submitMark() {
    if (!markForm.endReason.trim()) {
      ElMessage.warning('请输入结束原因')
      return
    }
    markSaving.value = true
    try {
      await markSopTasks({
        ids: markIds.value,
        status: markForm.status,
        endReason: markForm.endReason.trim()
      })
      ElMessage.success('标记成功')
      markVisible.value = false
      await loadList()
    } catch (error: any) {
      ElMessage.error(error?.message || '标记失败')
    } finally {
      markSaving.value = false
    }
  }

  watch(
    () => props.customerId,
    () => {
      pagination.page = 1
      loadList()
    }
  )

  onMounted(() => {
    loadList()
  })
</script>

<style scoped lang="scss">
  .detail-log-panel {
    .filter-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 16px;
      margin-bottom: 12px;

      :deep(.el-form-item) {
        margin-bottom: 0;
      }
    }

    .pager {
      display: flex;
      justify-content: flex-end;
      margin-top: 16px;
    }
  }

  .ml4 {
    margin-left: 4px;
  }

  .reason-ellip {
    display: inline-block;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    vertical-align: bottom;
  }
</style>
