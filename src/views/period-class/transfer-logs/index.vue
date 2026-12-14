<template>
  <!-- 建期建班-学员调期转班记录 -->
  <div class="crm-list-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="80px">
        <ElFormItem label="客户Id">
          <ElInput
            v-model="filterForm.customerId"
            clearable
            placeholder="精确匹配"
            style="width: 200px"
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
          <ElTableColumn label="客户" min-width="160" show-overflow-tooltip>
            <template #default="{ row }"> {{ row.customerName }}（{{ row.customerId }}） </template>
          </ElTableColumn>
          <ElTableColumn label="调整前所在期/班" min-width="240" show-overflow-tooltip>
            <template #default="{ row }">
              {{ row.fromTermName }} / {{ row.fromClassName }}
            </template>
          </ElTableColumn>
          <ElTableColumn label="调整后所在期/班" min-width="240" show-overflow-tooltip>
            <template #default="{ row }"> {{ row.toTermName }} / {{ row.toClassName }} </template>
          </ElTableColumn>
          <ElTableColumn
            prop="fromTeacherLabel"
            label="调整前班主任"
            min-width="180"
            show-overflow-tooltip
          />
          <ElTableColumn
            prop="toTeacherLabel"
            label="调整后班主任"
            min-width="180"
            show-overflow-tooltip
          />
          <ElTableColumn prop="transferTime" label="调期转班时间" width="170" />
          <ElTableColumn prop="transferType" label="调期转班类型" width="120" />
          <ElTableColumn prop="reason" label="调期转班原因" min-width="160" show-overflow-tooltip />
          <ElTableColumn
            prop="currentTermName"
            label="当前期次"
            min-width="200"
            show-overflow-tooltip
          />
          <ElTableColumn
            prop="currentClassName"
            label="当前班级"
            min-width="120"
            show-overflow-tooltip
          />
          <ElTableColumn
            prop="currentTeacherLabel"
            label="当前班主任"
            min-width="180"
            show-overflow-tooltip
          />
          <ElTableColumn prop="joinTime" label="进班时间" width="170" />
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
  import { onMounted, reactive, ref, watch } from 'vue'
  import { useRoute } from 'vue-router'
  import { fetchPcTransferLogs } from '@/api/period-class'
  import type { TransferLogItem } from '@/types/period-class'

  defineOptions({ name: 'PeriodClassTransferLogs' })

  const route = useRoute()
  const loading = ref(false)
  const tableData = ref<TransferLogItem[]>([])
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive({ customerId: '' })

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchPcTransferLogs({
        page: pagination.page,
        pageSize: pagination.pageSize,
        customerId: filterForm.customerId || undefined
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
    filterForm.customerId = ''
    handleSearch()
  }

  function syncQueryFilter() {
    const q = route.query.customerId
    filterForm.customerId = typeof q === 'string' ? q : Array.isArray(q) ? String(q[0] || '') : ''
  }

  watch(
    () => route.query.customerId,
    () => {
      syncQueryFilter()
      handleSearch()
    }
  )

  onMounted(() => {
    syncQueryFilter()
    loadList()
  })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';
</style>
