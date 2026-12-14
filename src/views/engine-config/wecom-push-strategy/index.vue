<template>
  <!-- 引擎配置-推企微码策略配置 -->
  <div class="crm-list-page">
    <WecomPushSubTabs active="strategy" />
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="100px">
        <ElFormItem label="策略名称">
          <ElInput v-model="filterForm.name" clearable placeholder="模糊搜索" style="width: 180px" />
        </ElFormItem>
        <ElFormItem label="状态">
          <ElSelect v-model="filterForm.status" clearable placeholder="全部" style="width: 120px">
            <ElOption label="启用" value="enabled" />
            <ElOption label="禁用" value="disabled" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="规则类型">
          <ElSelect v-model="filterForm.ruleType" clearable placeholder="全部" style="width: 180px">
            <ElOption
              v-for="(label, value) in RULE_TYPE_LABEL"
              :key="value"
              :label="label"
              :value="value"
            />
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
      <div class="table-toolbar">
        <ElButton type="primary" :icon="Plus" @click="openDialog('create')">新增</ElButton>
        <ElButton @click="handleBatchEnable">启用</ElButton>
        <ElButton @click="handleBatchDisable">禁用</ElButton>
        <ElButton type="danger" @click="handleBatchDelete">删除</ElButton>
        <ElButton @click="intervalVisible = true">间隔时长设置</ElButton>
      </div>
      <div class="table-container">
        <ElTable
          v-loading="loading"
          :data="tableData"
          height="100%"
          @selection-change="(rows: WecomPushStrategy[]) => (selection = rows)"
        >
          <ElTableColumn type="selection" width="48" />
          <ElTableColumn prop="name" label="策略名称" min-width="160" show-overflow-tooltip />
          <ElTableColumn label="规则类型" min-width="140">
            <template #default="{ row }">
              {{ RULE_TYPE_LABEL[row.ruleType as RuleType] }}
            </template>
          </ElTableColumn>
          <ElTableColumn prop="status" label="状态" width="90">
            <template #default="{ row }">
              <ElTag :type="row.status === 'enabled' ? 'success' : 'info'" size="small">
                {{ STATUS_LABEL[row.status as StrategyStatus] }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="remark" label="备注" min-width="140" show-overflow-tooltip />
          <ElTableColumn prop="updateBy" label="最后修改人" width="110" />
          <ElTableColumn prop="updateTime" label="最后修改时间" width="170" />
          <ElTableColumn label="操作" fixed="right" width="180">
            <template #default="{ row }">
              <ElButton link type="primary" @click="openDialog('copy', row)">复制</ElButton>
              <ElButton
                link
                type="primary"
                :disabled="row.status === 'enabled'"
                @click="openDialog('edit', row)"
              >
                编辑
              </ElButton>
              <ElButton link type="primary" @click="openDialog('view', row)">查看</ElButton>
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

    <StrategyFormDialog
      v-model:visible="dialogVisible"
      :mode="dialogMode"
      :record="currentRow"
      @saved="loadList"
    />
    <IntervalDialog v-model:visible="intervalVisible" />
  </div>
</template>

<script setup lang="ts">
  import { Plus, Search } from '@element-plus/icons-vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { onMounted, reactive, ref } from 'vue'
  import {
    batchDeleteWecomPushStrategy,
    batchDisableWecomPushStrategy,
    batchEnableWecomPushStrategy,
    fetchWecomPushStrategies
  } from '@/api/wecom-push'
  import {
    RULE_TYPE_LABEL,
    STATUS_LABEL,
    type RuleType,
    type StrategyStatus,
    type WecomPushStrategy
  } from '@/types/wecom-push'
  import IntervalDialog from './IntervalDialog.vue'
  import StrategyFormDialog from './StrategyFormDialog.vue'
  import WecomPushSubTabs from './WecomPushSubTabs.vue'

  defineOptions({ name: 'EngineConfigWecomPushStrategy' })

  type DialogMode = 'create' | 'edit' | 'copy' | 'view'

  const loading = ref(false)
  const dialogVisible = ref(false)
  const intervalVisible = ref(false)
  const dialogMode = ref<DialogMode>('create')
  const currentRow = ref<WecomPushStrategy | null>(null)
  const tableData = ref<WecomPushStrategy[]>([])
  const selection = ref<WecomPushStrategy[]>([])
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive({ name: '', status: '', ruleType: '' })

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchWecomPushStrategies({
        page: pagination.page,
        pageSize: pagination.pageSize,
        name: filterForm.name || undefined,
        status: filterForm.status || undefined,
        ruleType: filterForm.ruleType || undefined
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
    filterForm.name = ''
    filterForm.status = ''
    filterForm.ruleType = ''
    handleSearch()
  }

  function openDialog(mode: DialogMode, row?: WecomPushStrategy) {
    dialogMode.value = mode
    currentRow.value = row || null
    dialogVisible.value = true
  }

  async function handleBatchEnable() {
    if (!selection.value.length) {
      ElMessage.warning('请选择要启用的策略')
      return
    }
    try {
      await ElMessageBox.confirm('确定启用所选策略？', '启用确认', { type: 'warning' })
      await batchEnableWecomPushStrategy(selection.value.map((i) => i.id))
      ElMessage.success('启用成功')
      loadList()
    } catch (error: any) {
      if (error === 'cancel' || error === 'close') return
      ElMessage.error(error.message || '启用失败')
    }
  }

  async function handleBatchDisable() {
    if (!selection.value.length) {
      ElMessage.warning('请选择要禁用的策略')
      return
    }
    const hasRef = selection.value.some((i) => i.referenced)
    const tip = hasRef
      ? '所选策略存在关联任务，禁用后将停止进行中的推码任务，是否继续？'
      : '确定禁用所选策略？'
    try {
      await ElMessageBox.confirm(tip, '禁用确认', { type: 'warning' })
      const res = await batchDisableWecomPushStrategy(selection.value.map((i) => i.id))
      ElMessage.success(res.data.stoppedTasks ? '禁用成功，已停止进行中任务' : '禁用成功')
      loadList()
    } catch (error: any) {
      if (error === 'cancel' || error === 'close') return
      ElMessage.error(error.message || '禁用失败')
    }
  }

  async function handleBatchDelete() {
    if (!selection.value.length) {
      ElMessage.warning('请选择要删除的策略')
      return
    }
    try {
      await ElMessageBox.confirm('确定删除所选策略？', '删除确认', { type: 'warning' })
      await batchDeleteWecomPushStrategy(selection.value.map((i) => i.id))
      ElMessage.success('删除成功')
      loadList()
    } catch (error: any) {
      if (error === 'cancel' || error === 'close') return
      ElMessage.error(error.message || '删除失败')
    }
  }

  onMounted(() => {
    loadList()
  })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';
</style>
