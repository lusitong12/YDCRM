<template>
  <div class="crm-list-page sync-log-panel">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="80px">
        <ElFormItem label="同步策略">
          <ElSelect
            v-model="filterForm.strategyId"
            clearable
            filterable
            placeholder="全部策略"
            style="width: 220px"
          >
            <ElOption v-for="s in strategyOptions" :key="s.id" :label="s.name" :value="s.id" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="是否截取">
          <ElSelect
            v-model="filterForm.truncated"
            clearable
            placeholder="全部"
            style="width: 140px"
          >
            <ElOption label="是" :value="true" />
            <ElOption label="否" :value="false" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label=" ">
          <div class="filter-buttons">
            <ElButton type="primary" @click="handleSearch">查询</ElButton>
            <ElButton @click="handleReset">重置</ElButton>
          </div>
        </ElFormItem>
      </ElForm>
    </ElCard>

    <ElCard shadow="never" class="table-card">
      <div class="table-container">
        <ElTable v-loading="loading" :data="tableData" height="100%">
          <ElTableColumn label="企微路径" width="100">
            <template #default="{ row }">
              {{ WECOM_PATH_LABEL[row.wecomPath as WecomPath] }}
            </template>
          </ElTableColumn>
          <ElTableColumn
            prop="originalValue"
            label="原企微标识"
            min-width="120"
            show-overflow-tooltip
          >
            <template #default="{ row }">{{ row.originalValue || '-' }}</template>
          </ElTableColumn>
          <ElTableColumn
            prop="syncedValue"
            label="同步后企微标识"
            min-width="140"
            show-overflow-tooltip
          />
          <ElTableColumn
            prop="expectedValue"
            label="应同步企微标识"
            min-width="140"
            show-overflow-tooltip
          />
          <ElTableColumn label="是否截取" width="90">
            <template #default="{ row }">
              <ElTag :type="row.truncated ? 'warning' : 'success'" size="small">
                {{ row.truncated ? '是' : '否' }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn
            prop="serviceDept"
            label="服务部门"
            min-width="150"
            show-overflow-tooltip
          />
          <ElTableColumn prop="serviceSales" label="服务销售" width="100" show-overflow-tooltip />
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
          @size-change="() => loadList()"
          @current-change="() => loadList()"
        />
      </div>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { ElMessage } from 'element-plus'
  import { onMounted, reactive, ref, watch } from 'vue'
  import { fetchWecomEngineSyncLogs, fetchWecomSyncStrategyOptions } from '@/api/wecom-sync-engine'
  import {
    WECOM_PATH_LABEL,
    type WecomEngineSyncLog,
    type WecomPath
  } from '@/types/wecom-sync-engine'

  const props = defineProps<{
    /** 外部指定策略时预填筛选；0/空表示全部 */
    strategyId?: number | null
  }>()

  const loading = ref(false)
  const tableData = ref<WecomEngineSyncLog[]>([])
  const strategyOptions = ref<Array<{ id: number; name: string }>>([])
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive<{ strategyId: number | ''; truncated: boolean | '' }>({
    strategyId: '',
    truncated: ''
  })

  async function loadOptions() {
    try {
      const res = await fetchWecomSyncStrategyOptions()
      strategyOptions.value = res.data || []
    } catch {
      strategyOptions.value = []
    }
  }

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchWecomEngineSyncLogs({
        strategyId: filterForm.strategyId || null,
        page: pagination.page,
        pageSize: pagination.pageSize,
        truncated: filterForm.truncated === '' ? '' : filterForm.truncated
      })
      tableData.value = res.data.list
      pagination.total = res.data.total
    } catch (error: any) {
      ElMessage.error(error.message || '加载日志失败')
    } finally {
      loading.value = false
    }
  }

  function handleSearch() {
    pagination.page = 1
    loadList()
  }

  function handleReset() {
    filterForm.strategyId = ''
    filterForm.truncated = ''
    handleSearch()
  }

  function applyExternalStrategy() {
    filterForm.strategyId = props.strategyId || ''
    pagination.page = 1
    loadList()
  }

  watch(
    () => props.strategyId,
    () => {
      applyExternalStrategy()
    }
  )

  onMounted(async () => {
    await loadOptions()
    applyExternalStrategy()
  })

  defineExpose({ reload: loadList, loadOptions })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .sync-log-panel {
    height: 100%;
  }
</style>
