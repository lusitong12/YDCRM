<template>
  <!-- 引擎管理-AI行为捕捉-行为配置 -->
  <div class="crm-list-page">
    <AiBehaviorTabs active="config" />
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="80px">
        <ElFormItem label="行为动作">
          <ElInput
            v-model="filterForm.action"
            clearable
            placeholder="模糊搜索"
            style="width: 200px"
          />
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
        <ElDropdown trigger="click" @command="handleCreateCommand">
          <ElButton type="primary" :icon="Plus">
            新增
            <ElIcon class="el-icon--right"><ArrowDown /></ElIcon>
          </ElButton>
          <template #dropdown>
            <ElDropdownMenu>
              <ElDropdownItem command="preset">预设行为</ElDropdownItem>
              <ElDropdownItem command="custom">自定义行为</ElDropdownItem>
              <ElDropdownItem command="keyword">关键词行为</ElDropdownItem>
            </ElDropdownMenu>
          </template>
        </ElDropdown>
        <ElButton @click="settingVisible = true">捕捉设置</ElButton>
      </div>
      <div class="table-container">
        <ElTable v-loading="loading" :data="tableData" height="100%">
          <ElTableColumn prop="action" label="行为动作" min-width="120" show-overflow-tooltip />
          <ElTableColumn label="行为类型" width="112">
            <template #default="{ row }">
              {{ BEHAVIOR_ORIGIN_LABEL[row.behaviorOrigin as BehaviorOrigin] }}
            </template>
          </ElTableColumn>
          <ElTableColumn label="捕捉类型" width="92">
            <template #default="{ row }">
              {{ CAPTURE_TYPE_LABEL[row.captureType as CaptureType] }}
            </template>
          </ElTableColumn>
          <ElTableColumn label="行为定义" min-width="220" show-overflow-tooltip>
            <template #default="{ row }">
              {{ formatBehaviorDef(row) }}
            </template>
          </ElTableColumn>
          <ElTableColumn label="数据源" min-width="160" show-overflow-tooltip>
            <template #default="{ row }">
              {{ formatDataSources(row.dataSources) }}
            </template>
          </ElTableColumn>
          <ElTableColumn label="适用部门" min-width="160" show-overflow-tooltip>
            <template #default="{ row }">
              {{ row.deptNames.length ? row.deptNames.join('、') : '-' }}
            </template>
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
          <ElTableColumn label="操作" fixed="right" width="160">
            <template #default="{ row }">
              <template v-if="row.behaviorOrigin === 'preset'">
                <ElButton link type="primary" @click="openPresetView(row)">查看</ElButton>
                <ElTooltip content="预设行为不可删除" placement="top">
                  <span class="op-disabled">
                    <ElButton link type="info" disabled>删除</ElButton>
                  </span>
                </ElTooltip>
              </template>
              <template v-else>
                <ElButton link type="primary" @click="openRowEdit(row)">编辑</ElButton>
                <ElButton v-if="!row.referenced" link type="danger" @click="handleDelete(row)">
                  删除
                </ElButton>
                <ElTooltip v-else content="该行为已被引用，不可删除" placement="top">
                  <span class="op-disabled">
                    <ElButton link type="info" disabled>删除</ElButton>
                  </span>
                </ElTooltip>
              </template>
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

    <PresetBehaviorFormDialog
      v-model:visible="presetDialogVisible"
      :mode="presetDialogMode"
      :record="currentRow"
      :dept-options="deptOptions"
      @saved="loadList"
    />
    <CustomBehaviorFormDialog
      v-model:visible="customDialogVisible"
      :mode="customDialogMode"
      :record="currentRow"
      :dept-options="deptOptions"
      @saved="loadList"
    />
    <BehaviorFormDialog
      v-model:visible="keywordDialogVisible"
      :mode="keywordDialogMode"
      :record="currentRow"
      :dept-options="deptOptions"
      @saved="loadList"
    />
    <CaptureSettingDialog v-model:visible="settingVisible" />
  </div>
</template>

<script setup lang="ts">
  import { ArrowDown, Plus, Search } from '@element-plus/icons-vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { onMounted, reactive, ref } from 'vue'
  import { deleteAiBehavior, fetchAiBehaviorList } from '@/api/ai-behavior'
  import { fetchBizDeptOptions } from '@/api/sales-intent'
  import {
    BEHAVIOR_ORIGIN_LABEL,
    CAPTURE_TYPE_LABEL,
    formatBehaviorDef,
    formatDataSources,
    type AiBehaviorItem,
    type BehaviorOrigin,
    type CaptureType
  } from '@/types/ai-behavior'
  import AiBehaviorTabs from './AiBehaviorTabs.vue'
  import BehaviorFormDialog from './BehaviorFormDialog.vue'
  import CaptureSettingDialog from './CaptureSettingDialog.vue'
  import CustomBehaviorFormDialog from './CustomBehaviorFormDialog.vue'
  import PresetBehaviorFormDialog from './PresetBehaviorFormDialog.vue'

  defineOptions({ name: 'EngineMgmtAiBehavior' })

  const loading = ref(false)
  const presetDialogVisible = ref(false)
  const presetDialogMode = ref<'create' | 'view'>('create')
  const customDialogVisible = ref(false)
  const customDialogMode = ref<'create' | 'edit'>('create')
  const keywordDialogVisible = ref(false)
  const keywordDialogMode = ref<'create' | 'edit'>('create')
  const settingVisible = ref(false)
  const currentRow = ref<AiBehaviorItem | null>(null)
  const tableData = ref<AiBehaviorItem[]>([])
  const deptOptions = ref<Array<{ id: string; name: string }>>([])
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive({ action: '', status: '' as '' | 'enabled' | 'disabled' })

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchAiBehaviorList({
        page: pagination.page,
        pageSize: pagination.pageSize,
        action: filterForm.action,
        status: filterForm.status || undefined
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
    filterForm.action = ''
    filterForm.status = ''
    handleSearch()
  }

  function handleCreateCommand(cmd: 'preset' | 'custom' | 'keyword') {
    currentRow.value = null
    if (cmd === 'preset') {
      presetDialogMode.value = 'create'
      presetDialogVisible.value = true
      return
    }
    if (cmd === 'custom') {
      customDialogMode.value = 'create'
      customDialogVisible.value = true
      return
    }
    keywordDialogMode.value = 'create'
    keywordDialogVisible.value = true
  }

  function openPresetView(row: AiBehaviorItem) {
    currentRow.value = row
    presetDialogMode.value = 'view'
    presetDialogVisible.value = true
  }

  function openRowEdit(row: AiBehaviorItem) {
    currentRow.value = row
    if (row.behaviorOrigin === 'custom') {
      customDialogMode.value = 'edit'
      customDialogVisible.value = true
      return
    }
    keywordDialogMode.value = 'edit'
    keywordDialogVisible.value = true
  }

  async function handleDelete(row: AiBehaviorItem) {
    if (row.behaviorOrigin === 'preset') {
      ElMessage.warning('预设行为不可删除')
      return
    }
    if (row.referenced) {
      ElMessage.warning('该行为已被引用，不可删除')
      return
    }
    try {
      await ElMessageBox.confirm(`确定删除行为「${row.action}」吗？`, '提示', { type: 'warning' })
    } catch {
      return
    }
    try {
      await deleteAiBehavior(row.id)
      ElMessage.success('删除成功')
      loadList()
    } catch (error: any) {
      ElMessage.error(error.message || '删除失败')
    }
  }

  onMounted(async () => {
    try {
      const res = await fetchBizDeptOptions()
      deptOptions.value = res.data || []
    } catch {
      deptOptions.value = []
    }
    loadList()
  })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .op-disabled {
    display: inline-flex;
    margin-left: 8px;
  }
</style>
