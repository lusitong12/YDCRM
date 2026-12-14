<template>
  <!-- 引擎配置-意向分层（对齐线上列表样式） -->
  <div class="crm-list-page">
    <ElAlert
      :closable="false"
      show-icon
      type="info"
      class="engine-hint"
      title="意向分层引擎 · 分层标签：判定客户意向与阶段。配置完成后，在「意向分层·待办流程」中启用流程，驱动待办任务生成。"
    />
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="80px">
        <ElFormItem label="标签名称">
          <ElInput
            v-model="filterForm.tagName"
            clearable
            placeholder="请输入"
            :prefix-icon="Search"
            style="width: 180px"
          />
        </ElFormItem>
        <ElFormItem label="状态">
          <ElSelect v-model="filterForm.status" clearable placeholder="全部" style="width: 140px">
            <ElOption label="启用" value="enabled" />
            <ElOption label="停用" value="disabled" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="销售SOP">
          <ElSelect
            v-model="filterForm.sopId"
            clearable
            filterable
            placeholder="请选择"
            style="width: 200px"
            @change="onSopFilterChange"
          >
            <ElOption v-for="s in sopOptions" :key="s.id" :label="s.name" :value="s.id" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="所属阶段">
          <ElSelect
            v-model="filterForm.stageId"
            clearable
            filterable
            placeholder="请选择"
            style="width: 200px"
          >
            <ElOption
              v-for="s in filteredStageOptions"
              :key="s.id"
              :label="s.name"
              :value="s.id"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label=" ">
          <div class="filter-buttons">
            <ElButton type="primary" @click="handleSearch">搜索</ElButton>
            <ElButton @click="handleReset">重置</ElButton>
          </div>
        </ElFormItem>
      </ElForm>
    </ElCard>

    <ElCard shadow="never" class="table-card">
      <div class="table-toolbar">
        <ElButton type="primary" :icon="Plus" @click="openDialog()">新增</ElButton>
      </div>
      <div class="table-container">
        <ElTable v-loading="loading" :data="tableData" height="100%" stripe>
          <ElTableColumn prop="sort" label="排序" width="100">
            <template #default="{ row }">
              <ElPopover
                :visible="editingSortId === row.id"
                placement="bottom-start"
                :width="200"
                trigger="click"
                @update:visible="(v: boolean) => !v && closeSortEdit()"
              >
                <template #reference>
                  <ElButton link type="primary" class="sort-link" @click="openSortEdit(row)">
                    {{ row.sort }}
                  </ElButton>
                </template>
                <div class="sort-editor">
                  <ElInputNumber
                    v-model="editingSortValue"
                    :min="0"
                    :max="9999"
                    :controls="false"
                    :precision="0"
                    style="width: 100%"
                    @keyup.enter="saveSortEdit(row)"
                  />
                  <div class="sort-editor-actions">
                    <ElButton size="small" @click="closeSortEdit">取消</ElButton>
                    <ElButton type="primary" size="small" :loading="sortSaving" @click="saveSortEdit(row)">
                      确定
                    </ElButton>
                  </div>
                </div>
              </ElPopover>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="tagName" label="意向标签" width="120">
            <template #default="{ row }">
              <span class="intent-tag-pill" :style="tagPillStyle(row.color)">{{ row.tagName }}</span>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="stageName" label="所属阶段" min-width="140" show-overflow-tooltip>
            <template #default="{ row }">{{ row.stageName || '--' }}</template>
          </ElTableColumn>
          <ElTableColumn
            prop="conditionsSummary"
            label="标签内容"
            min-width="200"
            show-overflow-tooltip
          />
          <ElTableColumn prop="remark" label="意向标签备注" min-width="140" show-overflow-tooltip>
            <template #default="{ row }">{{ row.remark || '--' }}</template>
          </ElTableColumn>
          <ElTableColumn prop="color" label="标签颜色" width="110" />
          <ElTableColumn prop="sopName" label="销售SOP" min-width="140" show-overflow-tooltip />
          <ElTableColumn label="启用/停用" width="110">
            <template #default="{ row }">
              <ElSwitch
                :model-value="row.status === 'enabled'"
                :loading="togglingId === row.id"
                @change="(val: string | number | boolean) => handleSwitch(row, Boolean(val))"
              />
            </template>
          </ElTableColumn>
          <ElTableColumn label="操作" fixed="right" width="120">
            <template #default="{ row }">
              <ElButton link type="primary" @click="openDialog(row)">编辑</ElButton>
              <ElButton
                link
                type="danger"
                :disabled="row.status === 'enabled'"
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
          @size-change="loadList"
          @current-change="loadList"
        />
      </div>
    </ElCard>

    <IntentLayerFormDialog
      v-model:visible="visible"
      :record="editingRow"
      :sop-options="sopOptions"
      :stage-options="stageOptions"
      :tag-options="tagOptions"
      @saved="loadList"
    />
  </div>
</template>

<script setup lang="ts">
  import { Plus, Search } from '@element-plus/icons-vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { computed, onMounted, reactive, ref } from 'vue'
  import {
    deleteIntentLayer,
    fetchIntentLayerList,
    fetchIntentTagOptions,
    fetchSopOptions,
    fetchStageOptions,
    toggleIntentLayer,
    updateIntentLayerSort
  } from '@/api/sales-intent'
  import type { IntentLayerItem } from '@/types/sales-intent'
  import IntentLayerFormDialog from './IntentLayerFormDialog.vue'

  defineOptions({ name: 'EngineConfigIntentLayer' })

  const loading = ref(false)
  const visible = ref(false)
  const editingRow = ref<IntentLayerItem | null>(null)
  const tableData = ref<IntentLayerItem[]>([])
  const sopOptions = ref<Array<{ id: number; name: string }>>([])
  const stageOptions = ref<Array<{ id: number; name: string; sopId: number }>>([])
  const tagOptions = ref<string[]>([])
  const togglingId = ref<number | null>(null)
  const editingSortId = ref<number | null>(null)
  const editingSortValue = ref(0)
  const sortSaving = ref(false)
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive({
    tagName: '',
    status: 'enabled' as string | undefined,
    sopId: undefined as number | undefined,
    stageId: undefined as number | undefined
  })

  const filteredStageOptions = computed(() => {
    if (!filterForm.sopId) return stageOptions.value
    return stageOptions.value.filter((s) => s.sopId === filterForm.sopId)
  })

  function tagPillStyle(color: string) {
    return {
      backgroundColor: color || '#9EEDE4',
      color: '#303133'
    }
  }

  function onSopFilterChange() {
    filterForm.stageId = undefined
  }

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchIntentLayerList({
        page: pagination.page,
        pageSize: pagination.pageSize,
        tagName: filterForm.tagName || undefined,
        sopId: filterForm.sopId,
        status: filterForm.status,
        stageId: filterForm.stageId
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
    filterForm.tagName = ''
    filterForm.status = 'enabled'
    filterForm.sopId = undefined
    filterForm.stageId = undefined
    handleSearch()
  }

  function openDialog(row?: IntentLayerItem) {
    editingRow.value = row || null
    visible.value = true
  }

  function openSortEdit(row: IntentLayerItem) {
    editingSortId.value = row.id
    editingSortValue.value = row.sort
  }

  function closeSortEdit() {
    editingSortId.value = null
  }

  async function saveSortEdit(row: IntentLayerItem) {
    const sort = editingSortValue.value
    if (!Number.isInteger(sort) || sort < 0 || sort > 9999) {
      ElMessage.warning('排序须为0-9999的整数')
      return
    }
    sortSaving.value = true
    try {
      await updateIntentLayerSort(row.id, sort)
      ElMessage.success('排序已更新')
      if (editingSortId.value === row.id) closeSortEdit()
      loadList()
    } catch (error: any) {
      ElMessage.error(error.message || '排序更新失败')
    } finally {
      sortSaving.value = false
    }
  }

  async function handleSwitch(row: IntentLayerItem, enabled: boolean) {
    const next = enabled ? 'enabled' : 'disabled'
    if (next === row.status) return
    if (next === 'disabled') {
      try {
        await ElMessageBox.confirm('停用后，易产生标签会全部失效，请谨慎操作！', '停用确认', {
          type: 'warning'
        })
      } catch {
        return
      }
    }
    togglingId.value = row.id
    try {
      await toggleIntentLayer(row.id, next)
      ElMessage.success(next === 'enabled' ? '已启用' : '已停用')
      loadList()
    } catch (error: any) {
      ElMessage.error(error.message || '操作失败')
    } finally {
      togglingId.value = null
    }
  }

  async function handleDelete(row: IntentLayerItem) {
    try {
      await ElMessageBox.confirm(`确定删除标签「${row.tagName}」？`, '删除确认', { type: 'warning' })
      await deleteIntentLayer(row.id)
      ElMessage.success('删除成功')
      loadList()
    } catch (error: any) {
      if (error === 'cancel' || error === 'close') return
      ElMessage.error(error.message || '删除失败')
    }
  }

  onMounted(async () => {
    try {
      const [sopRes, stageRes, tagRes] = await Promise.all([
        fetchSopOptions(),
        fetchStageOptions(),
        fetchIntentTagOptions()
      ])
      sopOptions.value = sopRes.data
      stageOptions.value = stageRes.data
      tagOptions.value = tagRes.data
    } catch (error: any) {
      ElMessage.error(error.message || '字典加载失败')
    }
    loadList()
  })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .engine-hint {
    margin-bottom: 12px;
  }

  .intent-tag-pill {
    display: inline-block;
    padding: 2px 10px;
    border-radius: 4px;
    font-size: 12px;
    line-height: 20px;
  }

  .sort-link {
    font-weight: 500;
  }

  .sort-editor {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .sort-editor-actions {
    display: flex;
    gap: 8px;
    justify-content: flex-end;
  }
</style>
