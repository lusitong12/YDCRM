<template>
  <!-- 引擎配置-行为库 -->
  <div class="crm-list-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="80px">
        <ElFormItem label="行为名称">
          <ElInput v-model="filterForm.name" clearable placeholder="模糊搜索" style="width: 180px" />
        </ElFormItem>
        <ElFormItem label="行为类型">
          <ElSelect v-model="filterForm.behaviorType" clearable placeholder="全部" style="width: 160px">
            <ElOption label="外呼任务" value="outbound_call" />
            <ElOption label="逾期打标" value="overdue_tag" />
            <ElOption label="取消任务" value="cancel_task" />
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
          @selection-change="(rows: SopBehaviorItem[]) => (selection = rows)"
        >
          <ElTableColumn type="selection" width="48" />
          <ElTableColumn prop="sort" label="排序号" width="80" />
          <ElTableColumn label="排序" width="110">
            <template #default="{ $index }">
              <ElButton link type="primary" :disabled="$index === 0" @click="moveRow($index, -1)">
                上移
              </ElButton>
              <ElButton
                link
                type="primary"
                :disabled="$index === tableData.length - 1"
                @click="moveRow($index, 1)"
              >
                下移
              </ElButton>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="name" label="行为名称" min-width="120" show-overflow-tooltip />
          <ElTableColumn label="处理角色" width="100">
            <template #default="{ row }">
              {{ HANDLER_ROLE_LABEL[row.handlerRole as keyof typeof HANDLER_ROLE_LABEL] }}
            </template>
          </ElTableColumn>
          <ElTableColumn label="行为类型" width="110">
            <template #default="{ row }">
              {{ BEHAVIOR_TYPE_LABEL[row.behaviorType as keyof typeof BEHAVIOR_TYPE_LABEL] }}
            </template>
          </ElTableColumn>
          <ElTableColumn label="行为定义" min-width="200" show-overflow-tooltip>
            <template #default="{ row }">{{ formatBehaviorDefinition(row) }}</template>
          </ElTableColumn>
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
    batchDeleteSopBehavior,
    batchDisableSopBehavior,
    batchEnableSopBehavior,
    fetchSopBehaviorList,
    reorderSopBehavior
  } from '@/api/sop-behavior'
  import {
    BEHAVIOR_TYPE_LABEL,
    formatBehaviorDefinition,
    HANDLER_ROLE_LABEL,
    type SopBehaviorItem
  } from '@/types/sop-behavior'

  defineOptions({ name: 'EngineConfigBehaviorLib' })

  const router = useRouter()
  const loading = ref(false)
  const tableData = ref<SopBehaviorItem[]>([])
  const selection = ref<SopBehaviorItem[]>([])
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive({
    name: '',
    behaviorType: undefined as string | undefined,
    status: undefined as string | undefined
  })

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchSopBehaviorList({
        page: pagination.page,
        pageSize: pagination.pageSize,
        name: filterForm.name || undefined,
        behaviorType: filterForm.behaviorType,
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
    filterForm.behaviorType = undefined
    filterForm.status = undefined
    handleSearch()
  }

  function goForm(mode: 'create' | 'edit' | 'copy' | 'view', id?: number) {
    router.push({
      path: '/engine-config/behavior-lib/form',
      query: { mode, ...(id ? { id: String(id) } : {}) }
    })
  }

  async function enableBehaviors(rows: SopBehaviorItem[]) {
    if (!rows.length) {
      ElMessage.warning('请选择要启用的行为')
      return
    }
    if (rows.some((i) => i.status === 'enabled')) {
      ElMessage.warning('已启用的行为不可操作启用')
      return
    }
    try {
      await ElMessageBox.confirm('确定启用所选行为？启用后可被 SOP 引用并生成任务。', '启用确认', {
        type: 'warning'
      })
      await batchEnableSopBehavior(rows.map((i) => i.id))
      ElMessage.success('启用成功')
      loadList()
    } catch (error: any) {
      if (error === 'cancel' || error === 'close') return
      ElMessage.error(error.message || '启用失败')
    }
  }

  async function disableBehaviors(rows: SopBehaviorItem[]) {
    if (!rows.length) {
      ElMessage.warning('请选择要禁用的行为')
      return
    }
    if (rows.some((i) => i.status === 'disabled')) {
      ElMessage.warning('已禁用的行为不可操作禁用')
      return
    }
    const hasRef = rows.some((i) => i.referencedByEnabledSop)
    const tip = hasRef
      ? '所选行为已被启用的 SOP 引用。禁用后，行为配置失效不生成任务，关联阶段失效；已生成任务不受影响。确定禁用？'
      : '确定禁用所选行为？禁用后 SOP 将不再基于该行为生成新任务。'
    try {
      await ElMessageBox.confirm(tip, '禁用确认', { type: 'warning' })
      await batchDisableSopBehavior(rows.map((i) => i.id))
      ElMessage.success('禁用成功')
      loadList()
    } catch (error: any) {
      if (error === 'cancel' || error === 'close') return
      ElMessage.error(error.message || '禁用失败')
    }
  }

  async function deleteBehaviors(rows: SopBehaviorItem[]) {
    if (!rows.length) {
      ElMessage.warning('请选择要删除的行为')
      return
    }
    if (rows.some((i) => i.status === 'enabled')) {
      ElMessage.warning('启用状态的行为不可删除')
      return
    }
    if (rows.some((i) => i.referencedBySop)) {
      ElMessage.warning('已被SOP引用不可删除')
      return
    }
    try {
      await ElMessageBox.confirm('确定删除所选行为？删除后无法恢复。', '删除确认', {
        type: 'warning'
      })
      await batchDeleteSopBehavior(rows.map((i) => i.id))
      ElMessage.success('删除成功')
      loadList()
    } catch (error: any) {
      if (error === 'cancel' || error === 'close') return
      ElMessage.error(error.message || '删除失败')
    }
  }

  async function handleBatchEnable() {
    await enableBehaviors(selection.value)
  }

  async function handleBatchDisable() {
    await disableBehaviors(selection.value)
  }

  async function handleBatchDelete() {
    await deleteBehaviors(selection.value)
  }

  async function handleRowEnable(row: SopBehaviorItem) {
    await enableBehaviors([row])
  }

  async function handleRowDisable(row: SopBehaviorItem) {
    await disableBehaviors([row])
  }

  async function handleRowDelete(row: SopBehaviorItem) {
    await deleteBehaviors([row])
  }

  async function moveRow(index: number, delta: number) {
    const target = index + delta
    if (target < 0 || target >= tableData.value.length) return
    try {
      const allRes = await fetchSopBehaviorList({ page: 1, pageSize: 500 })
      const all = [...allRes.data.list].sort((a, b) => a.sort - b.sort)
      const currentId = tableData.value[index].id
      const from = all.findIndex((i) => i.id === currentId)
      const to = from + delta
      if (from < 0 || to < 0 || to >= all.length) return
      const [item] = all.splice(from, 1)
      all.splice(to, 0, item)
      await reorderSopBehavior(all.map((i) => i.id))
      loadList()
    } catch (error: any) {
      ElMessage.error(error.message || '排序失败')
    }
  }

  onMounted(loadList)
  onActivated(loadList)
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';
</style>
