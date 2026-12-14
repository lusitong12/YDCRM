<template>
  <!-- 引擎配置-事件配置 -->
  <div class="crm-list-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="80px">
        <ElFormItem label="事件名称">
          <ElInput v-model="filterForm.name" clearable placeholder="模糊搜索" style="width: 180px" />
        </ElFormItem>
        <ElFormItem label="事件类型">
          <ElSelect v-model="filterForm.eventType" clearable placeholder="全部" style="width: 180px">
            <ElOption
              v-for="(label, key) in EVENT_TYPE_LABEL"
              :key="key"
              :label="label"
              :value="key"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="状态">
          <ElSelect v-model="filterForm.status" clearable placeholder="全部" style="width: 120px">
            <ElOption label="启用" value="enabled" />
            <ElOption label="禁用" value="disabled" />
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
        <ElButton type="primary" :icon="Plus" @click="goForm('create')">新增</ElButton>
        <ElButton @click="handleBatchEnable">启用</ElButton>
        <ElButton @click="handleBatchDisable">禁用</ElButton>
        <ElButton type="danger" @click="handleBatchDelete">删除</ElButton>
      </div>
      <div class="table-container">
        <ElTable
          v-loading="loading"
          :data="tableData"
          height="100%"
          @selection-change="(rows: SopEventItem[]) => (selection = rows)"
        >
          <ElTableColumn type="selection" width="48" />
          <ElTableColumn prop="name" label="事件名称" min-width="140" show-overflow-tooltip />
          <ElTableColumn label="事件类型" width="140">
            <template #default="{ row }">
              {{ EVENT_TYPE_LABEL[row.eventType as keyof typeof EVENT_TYPE_LABEL] }}
            </template>
          </ElTableColumn>
          <ElTableColumn prop="triggerSummary" label="触发条件" min-width="200" show-overflow-tooltip />
          <ElTableColumn prop="status" label="状态" width="90">
            <template #default="{ row }">
              <ElTag :type="row.status === 'enabled' ? 'success' : 'info'" size="small">
                {{ row.status === 'enabled' ? '启用' : '禁用' }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="updateBy" label="最后修改人" width="110" />
          <ElTableColumn prop="updateTime" label="最后修改时间" width="170" />
          <ElTableColumn label="操作" fixed="right" width="320">
            <template #default="{ row }">
              <ElButton link type="primary" @click="goForm('copy', row.id)">复制</ElButton>
              <ElButton
                link
                type="primary"
                :disabled="row.status === 'enabled'"
                @click="goForm('edit', row.id)"
              >
                编辑
              </ElButton>
              <ElButton link type="primary" @click="goForm('view', row.id)">查看</ElButton>
              <ElButton
                v-if="row.status === 'disabled'"
                link
                type="primary"
                @click="handleRowEnable(row)"
              >
                启用
              </ElButton>
              <ElButton
                v-if="row.status === 'enabled'"
                link
                type="warning"
                @click="handleRowDisable(row)"
              >
                禁用
              </ElButton>
              <ElButton
                link
                type="danger"
                :disabled="row.status === 'enabled' || row.referencedBySop"
                @click="handleRowDelete(row)"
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
          @size-change="loadList"
          @current-change="loadList"
        />
      </div>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { Plus, Search } from '@element-plus/icons-vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { onActivated, onMounted, reactive, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import {
    batchDeleteSopEvent,
    batchDisableSopEvent,
    batchEnableSopEvent,
    fetchSopEventList
  } from '@/api/sop-event'
  import { EVENT_TYPE_LABEL, type SopEventItem } from '@/types/sop-event'

  defineOptions({ name: 'EngineConfigEventConfig' })

  const router = useRouter()
  const loading = ref(false)
  const tableData = ref<SopEventItem[]>([])
  const selection = ref<SopEventItem[]>([])
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive({
    name: '',
    eventType: undefined as string | undefined,
    status: undefined as string | undefined
  })

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchSopEventList({
        page: pagination.page,
        pageSize: pagination.pageSize,
        name: filterForm.name || undefined,
        eventType: filterForm.eventType,
        status: filterForm.status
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
    filterForm.eventType = undefined
    filterForm.status = undefined
    handleSearch()
  }

  function goForm(mode: 'create' | 'edit' | 'copy' | 'view', id?: number) {
    router.push({
      path: '/engine-config/event-config/form',
      query: { mode, ...(id ? { id: String(id) } : {}) }
    })
  }

  async function enableEvents(rows: SopEventItem[]) {
    if (!rows.length) {
      ElMessage.warning('请选择要启用的事件')
      return
    }
    if (rows.some((i) => i.status === 'enabled')) {
      ElMessage.warning('已启用的事件不可操作启用')
      return
    }
    try {
      await ElMessageBox.confirm('确定启用所选事件？启用后可被 SOP 引用执行。', '启用确认', {
        type: 'warning'
      })
      await batchEnableSopEvent(rows.map((i) => i.id))
      ElMessage.success('启用成功')
      loadList()
    } catch (error: any) {
      if (error === 'cancel' || error === 'close') return
      ElMessage.error(error.message || '启用失败')
    }
  }

  async function disableEvents(rows: SopEventItem[]) {
    if (!rows.length) {
      ElMessage.warning('请选择要禁用的事件')
      return
    }
    if (rows.some((i) => i.status === 'disabled')) {
      ElMessage.warning('已禁用的事件不可操作禁用')
      return
    }
    const hasRef = rows.some((i) => i.referencedByEnabledSop)
    const tip = hasRef
      ? '所选事件已被启用的 SOP 引用。禁用后事件失效，关联行为不再生成任务。确定禁用？'
      : '确定禁用所选事件？'
    try {
      await ElMessageBox.confirm(tip, '禁用确认', { type: 'warning' })
      await batchDisableSopEvent(rows.map((i) => i.id))
      ElMessage.success('禁用成功')
      loadList()
    } catch (error: any) {
      if (error === 'cancel' || error === 'close') return
      ElMessage.error(error.message || '禁用失败')
    }
  }

  async function deleteEvents(rows: SopEventItem[]) {
    if (!rows.length) {
      ElMessage.warning('请选择要删除的事件')
      return
    }
    if (rows.some((i) => i.status === 'enabled')) {
      ElMessage.warning('启用状态的事件不可删除')
      return
    }
    if (rows.some((i) => i.referencedBySop)) {
      ElMessage.warning('已被SOP引用不可删除')
      return
    }
    try {
      await ElMessageBox.confirm('确定删除所选事件？删除后无法恢复。', '删除确认', {
        type: 'warning'
      })
      await batchDeleteSopEvent(rows.map((i) => i.id))
      ElMessage.success('删除成功')
      loadList()
    } catch (error: any) {
      if (error === 'cancel' || error === 'close') return
      ElMessage.error(error.message || '删除失败')
    }
  }

  async function handleBatchEnable() {
    await enableEvents(selection.value)
  }

  async function handleBatchDisable() {
    await disableEvents(selection.value)
  }

  async function handleBatchDelete() {
    await deleteEvents(selection.value)
  }

  async function handleRowEnable(row: SopEventItem) {
    await enableEvents([row])
  }

  async function handleRowDisable(row: SopEventItem) {
    await disableEvents([row])
  }

  async function handleRowDelete(row: SopEventItem) {
    await deleteEvents([row])
  }

  onMounted(loadList)
  onActivated(loadList)
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';
</style>
