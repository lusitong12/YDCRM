<template>
  <div class="wecom-sync-shell">
    <ElTabs v-model="activeTab" class="wecom-tabs">
      <ElTabPane label="同步策略" name="strategy">
        <div class="crm-list-page">
          <ElCard shadow="never" class="filter-card">
            <ElForm :model="filterForm" class="filter-form-content" label-width="80px">
              <ElFormItem label="策略名称">
                <ElInput
                  v-model="filterForm.name"
                  clearable
                  placeholder="请输入策略名称"
                  style="width: 200px"
                  @keyup.enter="handleSearch"
                />
              </ElFormItem>
              <ElFormItem label="适用部门">
                <ElSelect
                  v-model="filterForm.deptIds"
                  multiple
                  filterable
                  collapse-tags
                  collapse-tags-tooltip
                  clearable
                  placeholder="请选择"
                  style="width: 260px"
                >
                  <ElOption v-for="d in deptOptions" :key="d.id" :label="d.name" :value="d.id" />
                </ElSelect>
              </ElFormItem>
              <ElFormItem label="企微路径">
                <ElSelect
                  v-model="filterForm.paths"
                  multiple
                  collapse-tags
                  clearable
                  placeholder="请选择"
                  style="width: 200px"
                >
                  <ElOption
                    v-for="(label, value) in WECOM_PATH_LABEL"
                    :key="value"
                    :label="label"
                    :value="value"
                  />
                </ElSelect>
              </ElFormItem>
              <ElFormItem label="状态">
                <ElSelect
                  v-model="filterForm.status"
                  clearable
                  placeholder="全部"
                  style="width: 140px"
                >
                  <ElOption
                    v-for="(label, value) in STRATEGY_STATUS_LABEL"
                    :key="value"
                    :label="label"
                    :value="value"
                  />
                </ElSelect>
              </ElFormItem>
              <ElFormItem label=" ">
                <div class="filter-buttons">
                  <ElButton type="primary" :icon="Search" @click="handleSearch">搜索</ElButton>
                  <ElButton @click="handleReset">重置</ElButton>
                </div>
              </ElFormItem>
            </ElForm>
          </ElCard>

          <ElCard shadow="never" class="table-card">
            <div class="table-toolbar">
              <ElButton type="primary" :icon="Plus" @click="openDialog('create')">新增</ElButton>
            </div>
            <div class="table-container">
              <ElTable v-loading="loading" :data="tableData" height="100%">
                <ElTableColumn prop="name" label="策略名称" min-width="140" show-overflow-tooltip />
                <ElTableColumn label="适用部门" min-width="160">
                  <template #default="{ row }">
                    <ElTooltip :content="row.deptNames.join('、') || '-'" placement="top">
                      <span class="ellipsis-cell">
                        {{ row.deptNames.length ? row.deptNames.join('、') : '-' }}
                      </span>
                    </ElTooltip>
                  </template>
                </ElTableColumn>
                <ElTableColumn label="企微路径" min-width="130" show-overflow-tooltip>
                  <template #default="{ row }">{{ formatPaths(row.paths) }}</template>
                </ElTableColumn>
                <ElTableColumn label="策略有效期" min-width="200" show-overflow-tooltip>
                  <template #default="{ row }">{{ formatValidity(row) }}</template>
                </ElTableColumn>
                <ElTableColumn label="状态" width="90">
                  <template #default="{ row }">
                    <ElTag :type="statusTagType(row.status)" size="small">
                      {{ STRATEGY_STATUS_LABEL[row.status as StrategyStatus] }}
                    </ElTag>
                  </template>
                </ElTableColumn>
                <ElTableColumn label="同步状态" width="100">
                  <template #default="{ row }">
                    <ElTag :type="syncTagType(row.syncStatus)" size="small">
                      {{ SYNC_STATUS_LABEL[row.syncStatus as SyncStatus] }}
                    </ElTag>
                  </template>
                </ElTableColumn>
                <ElTableColumn prop="createBy" label="创建人" width="90" show-overflow-tooltip />
                <ElTableColumn prop="createTime" label="创建时间" width="160" />
                <ElTableColumn prop="operateBy" label="操作人" width="90" show-overflow-tooltip />
                <ElTableColumn prop="operateTime" label="操作时间" width="160" />
                <ElTableColumn label="操作" fixed="right" width="240">
                  <template #default="{ row }">
                    <ElButton
                      v-if="row.status === 'active'"
                      link
                      type="primary"
                      :disabled="row.syncStatus === 'syncing'"
                      @click="handleSync(row)"
                    >
                      立即同步
                    </ElButton>
                    <ElButton link type="primary" @click="openDialog('view', row)">查看</ElButton>
                    <ElButton
                      link
                      type="primary"
                      :disabled="row.syncStatus === 'syncing'"
                      @click="openDialog('edit', row)"
                    >
                      编辑
                    </ElButton>
                    <ElButton
                      link
                      type="danger"
                      :disabled="row.syncStatus === 'syncing'"
                      @click="handleDelete(row)"
                    >
                      删除
                    </ElButton>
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
                @size-change="() => loadList()"
                @current-change="() => loadList()"
              />
            </div>
          </ElCard>
        </div>
      </ElTabPane>
      <ElTabPane label="同步日志" name="log" lazy>
        <SyncLogPanel ref="logPanelRef" />
      </ElTabPane>
    </ElTabs>

    <StrategyFormDialog
      v-model:visible="dialogVisible"
      :mode="dialogMode"
      :record-id="currentId"
      :dept-options="deptOptions"
      @saved="onStrategySaved"
    />
  </div>
</template>

<script setup lang="ts">
  import { Plus, Search } from '@element-plus/icons-vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { onMounted, onUnmounted, reactive, ref, watch } from 'vue'
  import {
    deleteWecomSyncStrategy,
    fetchWecomSyncDeptOptions,
    fetchWecomSyncStrategyList,
    triggerWecomSync
  } from '@/api/wecom-sync-engine'
  import {
    formatPaths,
    formatValidity,
    STRATEGY_STATUS_LABEL,
    SYNC_STATUS_LABEL,
    WECOM_PATH_LABEL,
    type StrategyStatus,
    type SyncStatus,
    type WecomPath,
    type WecomSyncStrategy
  } from '@/types/wecom-sync-engine'
  import StrategyFormDialog from './StrategyFormDialog.vue'
  import SyncLogPanel from './SyncLogPanel.vue'

  defineOptions({ name: 'EngineMgmtWecomSync' })

  const activeTab = ref<'strategy' | 'log'>('strategy')
  const loading = ref(false)
  const dialogVisible = ref(false)
  const dialogMode = ref<'create' | 'edit' | 'view'>('create')
  const currentId = ref<number | null>(null)
  const logPanelRef = ref<{ reload: () => void; loadOptions: () => void } | null>(null)
  const tableData = ref<WecomSyncStrategy[]>([])
  const deptOptions = ref<Array<{ id: string; name: string }>>([])
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive<{
    name: string
    deptIds: string[]
    paths: WecomPath[]
    status: string
  }>({
    name: '',
    deptIds: [],
    paths: [],
    status: ''
  })

  let pollTimer: ReturnType<typeof setInterval> | null = null

  function statusTagType(status: StrategyStatus) {
    if (status === 'active') return 'success'
    if (status === 'pending') return 'warning'
    return 'info'
  }

  function syncTagType(status: SyncStatus) {
    if (status === 'success') return 'success'
    if (status === 'syncing') return 'warning'
    if (status === 'failed') return 'danger'
    return 'info'
  }

  async function loadList(options?: { silent?: boolean }) {
    if (!options?.silent) loading.value = true
    try {
      const res = await fetchWecomSyncStrategyList({
        page: pagination.page,
        pageSize: pagination.pageSize,
        name: filterForm.name.trim() || undefined,
        deptIds: filterForm.deptIds.length ? filterForm.deptIds : undefined,
        paths: filterForm.paths.length ? filterForm.paths : undefined,
        status: filterForm.status || undefined
      })
      tableData.value = res.data.list
      pagination.total = res.data.total
      const syncing = res.data.list.some((i) => i.syncStatus === 'syncing')
      if (syncing) startPoll()
      else stopPoll()
    } catch (error: any) {
      if (!options?.silent) ElMessage.error(error.message || '加载失败')
    } finally {
      if (!options?.silent) loading.value = false
    }
  }

  function startPoll() {
    if (pollTimer) return
    pollTimer = setInterval(() => {
      loadList({ silent: true })
    }, 1000)
  }

  function stopPoll() {
    if (!pollTimer) return
    clearInterval(pollTimer)
    pollTimer = null
  }

  function handleSearch() {
    pagination.page = 1
    loadList()
  }

  function handleReset() {
    filterForm.name = ''
    filterForm.deptIds = []
    filterForm.paths = []
    filterForm.status = ''
    handleSearch()
  }

  function openDialog(mode: 'create' | 'edit' | 'view', row?: WecomSyncStrategy) {
    dialogMode.value = mode
    currentId.value = row?.id ?? null
    dialogVisible.value = true
  }

  function onStrategySaved() {
    loadList()
    logPanelRef.value?.loadOptions()
  }

  async function handleSync(row: WecomSyncStrategy) {
    try {
      await triggerWecomSync(row.id)
      ElMessage.success('已触发同步')
      loadList()
    } catch (error: any) {
      ElMessage.error(error.message || '同步失败')
    }
  }

  async function handleDelete(row: WecomSyncStrategy) {
    if (row.syncStatus === 'syncing') {
      ElMessage.warning('策略同步中，请稍后再删除')
      return
    }
    const activeHint =
      row.status === 'active' ? '该策略当前生效中，删除后将立即停止同步。' : ''
    try {
      await ElMessageBox.confirm(
        `确认删除策略「${row.name}」吗？${activeHint}删除后不可恢复。`,
        '删除确认',
        {
          type: 'warning',
          confirmButtonText: '删除',
          cancelButtonText: '取消'
        }
      )
    } catch {
      return
    }
    try {
      await deleteWecomSyncStrategy(row.id)
      ElMessage.success('删除成功')
      loadList()
      logPanelRef.value?.loadOptions()
      logPanelRef.value?.reload()
    } catch (error: any) {
      ElMessage.error(error.message || '删除失败')
    }
  }

  watch(activeTab, (tab) => {
    if (tab === 'log') logPanelRef.value?.reload()
  })

  onMounted(async () => {
    try {
      const res = await fetchWecomSyncDeptOptions()
      deptOptions.value = res.data || []
    } catch {
      deptOptions.value = []
    }
    loadList()
  })

  onUnmounted(() => stopPoll())
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .wecom-sync-shell {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
  }

  .wecom-tabs {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-height: 0;

    :deep(.el-tabs__header) {
      flex-shrink: 0;
      margin: 0 0 12px;
    }

    :deep(.el-tabs__content) {
      flex: 1;
      min-height: 0;
      overflow: hidden;
    }

    :deep(.el-tab-pane) {
      height: 100%;
    }

    :deep(.crm-list-page) {
      height: 100%;
    }
  }

  .ellipsis-cell {
    display: inline-block;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    vertical-align: bottom;
  }
</style>
