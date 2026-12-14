<template>
  <div class="detail-log-panel">
    <ElForm :model="filterForm" class="filter-row" label-width="80px">
      <ElFormItem label="选择行为">
        <ElSelect
          v-model="filterForm.action"
          clearable
          filterable
          placeholder="全部行为"
          style="width: 200px"
        >
          <ElOption
            v-for="opt in behaviorOptions"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
            :disabled="opt.disabled"
          />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label=" ">
        <ElButton type="primary" :icon="Search" @click="handleSearch">查询</ElButton>
        <ElButton @click="handleReset">重置</ElButton>
      </ElFormItem>
    </ElForm>

    <ElTable v-loading="loading" :data="tableData" empty-text="暂无行为日志">
      <ElTableColumn prop="action" label="行为动作" min-width="120" show-overflow-tooltip />
      <ElTableColumn label="捕捉内容" min-width="260">
        <template #default="{ row }">
          <div class="content-cell">
            <span class="content-one-line">{{ oneLine(row.captureContent) }}</span>
            <ElButton link type="primary" @click="openContent(row)">查看</ElButton>
          </div>
        </template>
      </ElTableColumn>
      <ElTableColumn prop="captureTime" label="捕捉时间" width="170" />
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

    <ElDialog v-model="fullVisible" title="捕捉内容" width="520px" destroy-on-close>
      <p class="full-body">{{ fullText }}</p>
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
  import { Search } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { onMounted, reactive, ref, watch } from 'vue'
  import { fetchAiBehaviorList } from '@/api/ai-behavior'
  import { fetchCustomerBehaviorLogs } from '@/api/customer-detail-extra'
  import type { CustomerBehaviorLogItem } from '@/types/customer-detail-extra'

  const props = defineProps<{ customerId: number }>()

  const loading = ref(false)
  const tableData = ref<CustomerBehaviorLogItem[]>([])
  const pagination = reactive({ page: 1, pageSize: 10, total: 0 })
  const filterForm = reactive({ action: '' })
  const behaviorOptions = ref<Array<{ label: string; value: string; disabled: boolean }>>([])
  const fullVisible = ref(false)
  const fullText = ref('')

  function oneLine(text: string) {
    const t = (text || '').replace(/\s+/g, ' ').trim()
    return t.length > 36 ? `${t.slice(0, 36)}…` : t || '-'
  }

  function openContent(row: CustomerBehaviorLogItem) {
    fullText.value = row.captureContent || '-'
    fullVisible.value = true
  }

  async function loadList() {
    if (!props.customerId) return
    loading.value = true
    try {
      const res = await fetchCustomerBehaviorLogs({
        customerId: props.customerId,
        page: pagination.page,
        pageSize: pagination.pageSize,
        action: filterForm.action || undefined
      })
      tableData.value = res.data.list
      pagination.total = res.data.total
    } catch (error: any) {
      ElMessage.error(error?.message || '加载行为日志失败')
    } finally {
      loading.value = false
    }
  }

  function handleSearch() {
    pagination.page = 1
    loadList()
  }

  function handleReset() {
    filterForm.action = ''
    handleSearch()
  }

  async function loadBehaviorOptions() {
    try {
      const res = await fetchAiBehaviorList({ page: 1, pageSize: 200 })
      behaviorOptions.value = (res.data.list || []).map((i) => ({
        label: i.action,
        value: i.action,
        disabled: i.status !== 'enabled'
      }))
    } catch {
      behaviorOptions.value = []
    }
  }

  watch(
    () => props.customerId,
    () => {
      pagination.page = 1
      loadList()
    }
  )

  onMounted(async () => {
    await loadBehaviorOptions()
    loadList()
  })
</script>

<style scoped lang="scss">
  .filter-row {
    display: flex;
    flex-wrap: wrap;
    margin-bottom: 8px;
  }

  .content-cell {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .content-one-line {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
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
