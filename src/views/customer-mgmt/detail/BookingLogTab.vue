<template>
  <div class="detail-log-panel">
    <ElForm :model="filterForm" class="filter-row" label-width="90px">
      <ElFormItem label="约课类型">
        <ElSelect v-model="filterForm.bookingType" clearable placeholder="全部" style="width: 200px">
          <ElOption v-for="t in BOOKING_TYPE_OPTIONS" :key="t" :label="t" :value="t" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="手动约课">
        <ElCheckbox v-model="filterForm.manualOnly">仅看手动约课</ElCheckbox>
      </ElFormItem>
      <ElFormItem label=" ">
        <ElButton type="primary" :icon="Search" @click="handleSearch">查询</ElButton>
        <ElButton @click="handleReset">重置</ElButton>
      </ElFormItem>
    </ElForm>

    <ElTable v-loading="loading" :data="tableData" empty-text="暂无约课日志">
      <ElTableColumn prop="courseType" label="课程类型" min-width="120" show-overflow-tooltip />
      <ElTableColumn prop="className" label="班次" min-width="150" show-overflow-tooltip />
      <ElTableColumn prop="lessonNo" label="课次" width="90" />
      <ElTableColumn prop="bookingType" label="约课类型" min-width="160" show-overflow-tooltip />
      <ElTableColumn prop="bookingTime" label="约课时间" width="170" />
      <ElTableColumn label="状态" width="90">
        <template #default="{ row }">
          <ElTag :type="statusType(row.status)" size="small">
            {{ statusLabel(row.status) }}
          </ElTag>
        </template>
      </ElTableColumn>
      <ElTableColumn label="详情" min-width="180">
        <template #default="{ row }">
          <template v-if="row.captureContent || row.remark">
            <ElButton link type="primary" @click="openContent(row)">
              {{ row.bookingType === '链接约课' ? '查看备注' : '查看捕捉内容' }}
            </ElButton>
          </template>
          <span v-else>-</span>
        </template>
      </ElTableColumn>
    </ElTable>

    <div class="pager">
      <ElPagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[10, 20]"
        layout="total, sizes, prev, pager, next"
        @size-change="loadList"
        @current-change="loadList"
      />
    </div>

    <ElDialog v-model="fullVisible" :title="dialogTitle" width="520px" destroy-on-close>
      <p class="full-body">{{ fullText }}</p>
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
  import { Search } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { onMounted, reactive, ref, watch } from 'vue'
  import { fetchCustomerBookingLogs } from '@/api/customer-detail-extra'
  import {
    BOOKING_STATUS_LABEL,
    BOOKING_TYPE_OPTIONS,
    type CustomerBookingLogItem
  } from '@/types/customer-detail-extra'

  const props = defineProps<{ customerId: number }>()

  const loading = ref(false)
  const tableData = ref<CustomerBookingLogItem[]>([])
  const pagination = reactive({ page: 1, pageSize: 10, total: 0 })
  const filterForm = reactive({ manualOnly: false, bookingType: '' })
  const fullVisible = ref(false)
  const fullText = ref('')
  const dialogTitle = ref('捕捉内容')

  function statusType(status: CustomerBookingLogItem['status']) {
    if (status === 'success') return 'success'
    if (status === 'fail') return 'danger'
    return 'info'
  }

  function statusLabel(status: CustomerBookingLogItem['status']) {
    return BOOKING_STATUS_LABEL[status]
  }

  function openContent(row: CustomerBookingLogItem) {
    fullText.value = row.captureContent || row.remark || '-'
    dialogTitle.value = row.bookingType === '链接约课' ? '约课备注' : '捕捉内容'
    fullVisible.value = true
  }

  async function loadList() {
    if (!props.customerId) return
    loading.value = true
    try {
      const res = await fetchCustomerBookingLogs({
        customerId: props.customerId,
        page: pagination.page,
        pageSize: pagination.pageSize,
        manualOnly: filterForm.manualOnly || undefined,
        bookingType: filterForm.bookingType || undefined
      })
      tableData.value = res.data.list
      pagination.total = res.data.total
    } catch (error: any) {
      ElMessage.error(error?.message || '加载约课日志失败')
    } finally {
      loading.value = false
    }
  }

  function handleSearch() {
    pagination.page = 1
    loadList()
  }

  function handleReset() {
    filterForm.manualOnly = false
    filterForm.bookingType = ''
    handleSearch()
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
  .filter-row {
    display: flex;
    flex-wrap: wrap;
    margin-bottom: 8px;
  }

  .pager {
    display: flex;
    justify-content: flex-end;
    margin-top: 12px;
  }

  .full-body {
    margin: 0;
    line-height: 1.7;
    white-space: pre-wrap;
    word-break: break-word;
  }
</style>
