<template>
  <!-- 电销资源管理-升级资源再分配规则 -->
  <div class="crm-list-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="120px">
        <ElFormItem label="产品名称">
          <ElInput
            v-model="filterForm.productName"
            clearable
            placeholder="请输入"
            style="width: 160px"
          />
        </ElFormItem>
        <ElFormItem label="升级前负责部门">
          <ElInput
            v-model="filterForm.beforeDeptName"
            clearable
            placeholder="请输入"
            style="width: 160px"
          />
        </ElFormItem>
        <ElFormItem label="升级后负责部门">
          <ElInput
            v-model="filterForm.afterDeptName"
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
        <ElFormItem label="待分配规则">
          <ElSelect
            v-model="filterForm.pendingAssign"
            clearable
            placeholder="全部"
            style="width: 120px"
          >
            <ElOption label="是" :value="1" />
            <ElOption label="否" :value="0" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label=" ">
          <div class="filter-buttons">
            <ElButton type="primary" :icon="Search" @click="handleSearch">查询</ElButton>
            <ElButton @click="handleReset">重置</ElButton>
            <ElButton type="primary" :icon="Plus" @click="openDialog()">新增</ElButton>
          </div>
        </ElFormItem>
      </ElForm>
    </ElCard>

    <ElCard shadow="never" class="table-card">
      <div class="table-container">
        <ElTable v-loading="loading" :data="tableData" height="100%">
          <ElTableColumn prop="productName" label="产品名称" min-width="150" show-overflow-tooltip />
          <ElTableColumn prop="versionName" label="版本名称" width="100" />
          <ElTableColumn
            prop="servicePeriod"
            label="售后服务期"
            min-width="130"
            show-overflow-tooltip
          />
          <ElTableColumn
            prop="salePriceText"
            label="销售价格"
            min-width="130"
            show-overflow-tooltip
          />
          <ElTableColumn
            prop="beforeDeptName"
            label="升级前负责部门"
            min-width="140"
            show-overflow-tooltip
          />
          <ElTableColumn
            prop="afterDeptOrStaff"
            label="升级后负责部门/人"
            min-width="150"
            show-overflow-tooltip
          />
          <ElTableColumn label="分配方式" width="110">
            <template #default="{ row }">
              {{ ASSIGN_MODE_LABEL[row.assignMode as AssignMode] }}
            </template>
          </ElTableColumn>
          <ElTableColumn prop="pollingRule" label="轮询规则" width="100" />
          <ElTableColumn
            prop="wecomStrategyName"
            label="企微引导过期策略"
            min-width="160"
            show-overflow-tooltip
          >
            <template #default="{ row }">{{ row.wecomStrategyName || '-' }}</template>
          </ElTableColumn>
          <ElTableColumn prop="updateTime" label="最后修改时间" width="170" />
          <ElTableColumn prop="updateBy" label="最后修改人" width="110" />
          <ElTableColumn label="操作" fixed="right" width="120">
            <template #default="{ row }">
              <ElButton link type="primary" @click="openDialog(row)">编辑</ElButton>
              <ElButton link type="danger" @click="handleDelete(row)">删除</ElButton>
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

    <UpgradeReassignDialog
      v-model:visible="dialogVisible"
      :record="currentRow"
      @saved="loadList"
    />
  </div>
</template>

<script setup lang="ts">
  import { Plus, Search } from '@element-plus/icons-vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { onMounted, reactive, ref } from 'vue'
  import { deleteUpgradeReassignRule, fetchUpgradeReassignRules } from '@/api/tele-resource'
  import {
    ASSIGN_MODE_LABEL,
    type AssignMode,
    type UpgradeReassignRule
  } from '@/types/tele-resource'
  import UpgradeReassignDialog from './UpgradeReassignDialog.vue'

  defineOptions({ name: 'TeleResourceUpgradeReassign' })

  const loading = ref(false)
  const dialogVisible = ref(false)
  const currentRow = ref<UpgradeReassignRule | null>(null)
  const tableData = ref<UpgradeReassignRule[]>([])
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive({
    productName: '',
    beforeDeptName: '',
    afterDeptName: '',
    versionName: '',
    pendingAssign: undefined as number | undefined
  })

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchUpgradeReassignRules({
        page: pagination.page,
        pageSize: pagination.pageSize,
        productName: filterForm.productName || undefined,
        beforeDeptName: filterForm.beforeDeptName || undefined,
        afterDeptName: filterForm.afterDeptName || undefined,
        versionName: filterForm.versionName || undefined,
        pendingAssign: filterForm.pendingAssign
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
    filterForm.beforeDeptName = ''
    filterForm.afterDeptName = ''
    filterForm.versionName = ''
    filterForm.pendingAssign = undefined
    handleSearch()
  }

  function openDialog(row?: UpgradeReassignRule) {
    currentRow.value = row || null
    dialogVisible.value = true
  }

  async function handleDelete(row: UpgradeReassignRule) {
    try {
      await ElMessageBox.confirm(`确定删除「${row.productName}」的再分配规则？`, '删除确认', {
        type: 'warning'
      })
      await deleteUpgradeReassignRule(row.id)
      ElMessage.success('删除成功')
      loadList()
    } catch (error: unknown) {
      if (error === 'cancel' || error === 'close') return
      const msg = error instanceof Error ? error.message : '删除失败'
      ElMessage.error(msg)
    }
  }

  onMounted(() => {
    loadList()
  })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';
</style>
