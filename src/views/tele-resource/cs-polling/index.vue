<template>
  <!-- 电销资源管理-客服轮询方案 -->
  <div class="crm-list-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="100px">
        <ElFormItem label="产品名称">
          <ElInput
            v-model="filterForm.productName"
            clearable
            placeholder="请输入"
            style="width: 160px"
          />
        </ElFormItem>
        <ElFormItem label="轮询表名称">
          <ElInput
            v-model="filterForm.pollingTableName"
            clearable
            placeholder="请输入"
            style="width: 160px"
          />
        </ElFormItem>
        <ElFormItem label="排队策略名">
          <ElInput
            v-model="filterForm.preferStrategyName"
            clearable
            placeholder="请输入"
            style="width: 160px"
          />
        </ElFormItem>
        <ElFormItem label="版本名称">
          <ElInput
            v-model="filterForm.versionName"
            clearable
            placeholder="请输入"
            style="width: 140px"
          />
        </ElFormItem>
        <ElFormItem label="服务期">
          <ElInput
            v-model="filterForm.servicePeriod"
            clearable
            placeholder="请输入"
            style="width: 160px"
          />
        </ElFormItem>
        <ElFormItem label=" ">
          <div class="filter-buttons">
            <ElButton type="primary" :icon="Search" @click="handleSearch">搜索</ElButton>
            <ElButton @click="handleReset">重置</ElButton>
            <ElButton type="primary" :icon="Plus" @click="openDialog()">新增</ElButton>
          </div>
        </ElFormItem>
      </ElForm>
    </ElCard>

    <ElCard shadow="never" class="table-card">
      <div class="table-container">
        <ElTable
          v-loading="loading"
          :data="tableData"
          height="100%"
          @selection-change="(rows: CsPollingPlan[]) => (selection = rows)"
        >
          <ElTableColumn type="selection" width="48" />
          <ElTableColumn prop="productName" label="产品名称" min-width="150" show-overflow-tooltip />
          <ElTableColumn prop="versionName" label="版本名称" width="100" />
          <ElTableColumn prop="servicePeriod" label="服务期" min-width="130" show-overflow-tooltip />
          <ElTableColumn
            prop="pollingTableName"
            label="轮询表名"
            min-width="140"
            show-overflow-tooltip
          />
          <ElTableColumn
            prop="preferStrategyName"
            label="择优策略名"
            min-width="130"
            show-overflow-tooltip
          />
          <ElTableColumn
            prop="coordinatorCs"
            label="协调客服"
            min-width="140"
            show-overflow-tooltip
          />
          <ElTableColumn
            prop="wecomStrategyName"
            label="企微引导加微策略"
            min-width="160"
            show-overflow-tooltip
          >
            <template #default="{ row }">{{ row.wecomStrategyName || '-' }}</template>
          </ElTableColumn>
          <ElTableColumn prop="updateBy" label="最新修改人" width="110" />
          <ElTableColumn prop="updateTime" label="最新修改时间" width="170" />
          <ElTableColumn prop="createBy" label="创建人" width="110" />
          <ElTableColumn prop="createTime" label="创建时间" width="170" />
          <ElTableColumn label="操作" fixed="right" width="80">
            <template #default="{ row }">
              <ElButton link type="primary" @click="openDialog(row)">编辑</ElButton>
            </template>
          </ElTableColumn>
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

    <CsPollingDialog
      v-model:visible="dialogVisible"
      :record="currentRow"
      :filtered-service-period="filterForm.servicePeriod"
      @saved="loadList"
    />
  </div>
</template>

<script setup lang="ts">
  import { Plus, Search } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { onMounted, reactive, ref } from 'vue'
  import { fetchCsPollingPlans } from '@/api/tele-resource'
  import type { CsPollingPlan } from '@/types/tele-resource'
  import CsPollingDialog from './CsPollingDialog.vue'

  defineOptions({ name: 'TeleResourceCsPolling' })

  const loading = ref(false)
  const dialogVisible = ref(false)
  const currentRow = ref<CsPollingPlan | null>(null)
  const tableData = ref<CsPollingPlan[]>([])
  const selection = ref<CsPollingPlan[]>([])
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive({
    productName: '',
    pollingTableName: '',
    preferStrategyName: '',
    versionName: '',
    servicePeriod: ''
  })

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchCsPollingPlans({
        page: pagination.page,
        pageSize: pagination.pageSize,
        productName: filterForm.productName || undefined,
        pollingTableName: filterForm.pollingTableName || undefined,
        preferStrategyName: filterForm.preferStrategyName || undefined,
        versionName: filterForm.versionName || undefined,
        servicePeriod: filterForm.servicePeriod || undefined
      })
      tableData.value = res.data.list
      pagination.total = res.data.total
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : '加载失败'
      ElMessage.error(msg)
    } finally {
      loading.value = false
    }
  }

  function handleSearch() {
    pagination.page = 1
    loadList()
  }

  function handleReset() {
    filterForm.productName = ''
    filterForm.pollingTableName = ''
    filterForm.preferStrategyName = ''
    filterForm.versionName = ''
    filterForm.servicePeriod = ''
    handleSearch()
  }

  function openDialog(row?: CsPollingPlan) {
    currentRow.value = row || null
    dialogVisible.value = true
  }

  onMounted(() => {
    loadList()
  })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';
</style>
