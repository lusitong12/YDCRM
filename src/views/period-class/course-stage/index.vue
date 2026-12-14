<template>
  <div class="crm-list-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="110px">
        <ElFormItem label="课程阶段名称">
          <ElInput
            v-model="filterForm.name"
            clearable
            placeholder="模糊搜索"
            style="width: 220px"
          />
        </ElFormItem>
        <ElFormItem label="机构品牌名称">
          <ElSelect
            v-model="filterForm.brandIds"
            multiple
            collapse-tags
            collapse-tags-tooltip
            clearable
            filterable
            placeholder="请选择"
            style="width: 280px"
          >
            <ElOption
              v-for="b in brandOptions"
              :key="b.id"
              :label="b.label"
              :value="b.id"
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
            <ElOption label="启用" value="enabled" />
            <ElOption label="禁用" value="disabled" />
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
        <ElButton type="primary" :icon="Plus" @click="openDialog('create')">新增课程阶段</ElButton>
        <ElButton :disabled="!selection.length" @click="handleBatchStatus('enabled')">启用</ElButton>
        <ElButton :disabled="!selection.length" @click="handleBatchStatus('disabled')">禁用</ElButton>
        <ElButton type="danger" :disabled="!selection.length" @click="handleBatchDelete">删除</ElButton>
      </div>
      <div class="table-container">
        <ElTable
          v-loading="loading"
          :data="tableData"
          height="100%"
          @selection-change="(rows: CourseStageItem[]) => (selection = rows)"
        >
          <ElTableColumn type="selection" width="48" />
          <ElTableColumn prop="id" label="课程阶段Id" width="110" />
          <ElTableColumn prop="name" label="名称" min-width="140" show-overflow-tooltip />
          <ElTableColumn
            prop="brandLabel"
            label="所属机构&品牌"
            min-width="220"
            show-overflow-tooltip
          />
          <ElTableColumn label="状态" width="90">
            <template #default="{ row }">
              <ElTag :type="row.status === 'enabled' ? 'success' : 'info'" size="small">
                {{ ENABLE_STATUS_LABEL[row.status as EnableStatus] }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="createTime" label="创建时间" width="170" />
          <ElTableColumn prop="createBy" label="创建人" min-width="160" show-overflow-tooltip />
          <ElTableColumn prop="updateTime" label="最新修改时间" width="170" />
          <ElTableColumn prop="updateBy" label="最新修改人" min-width="160" show-overflow-tooltip />
          <ElTableColumn label="操作" fixed="right" width="90">
            <template #default="{ row }">
              <ElButton link type="primary" @click="openDialog('edit', row)">编辑</ElButton>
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

    <StageFormDialog
      v-model:visible="dialogVisible"
      :mode="dialogMode"
      :record-id="currentId"
      @saved="loadList"
    />
  </div>
</template>

<script setup lang="ts">
  import { Plus, Search } from '@element-plus/icons-vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { onMounted, reactive, ref } from 'vue'
  import {
    deleteCourseStages,
    fetchCourseStageList,
    fetchPcBrandOptions,
    setCourseStagesStatus
  } from '@/api/period-class'
  import {
    ENABLE_STATUS_LABEL,
    type BrandOrgOption,
    type CourseStageItem,
    type EnableStatus
  } from '@/types/period-class'
  import StageFormDialog from './StageFormDialog.vue'

  defineOptions({ name: 'PeriodClassCourseStage' })

  const loading = ref(false)
  const tableData = ref<CourseStageItem[]>([])
  const selection = ref<CourseStageItem[]>([])
  const brandOptions = ref<BrandOrgOption[]>([])
  const dialogVisible = ref(false)
  const dialogMode = ref<'create' | 'edit'>('create')
  const currentId = ref<number | null>(null)
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive({
    name: '',
    brandIds: [] as number[],
    status: '' as EnableStatus | ''
  })

  async function loadBrandOptions() {
    try {
      const res = await fetchPcBrandOptions(false)
      brandOptions.value = res.data
    } catch (error: any) {
      ElMessage.error(error.message || '品牌选项加载失败')
    }
  }

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchCourseStageList({
        page: pagination.page,
        pageSize: pagination.pageSize,
        name: filterForm.name || undefined,
        brandIds: filterForm.brandIds.length ? filterForm.brandIds : undefined,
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
    filterForm.name = ''
    filterForm.brandIds = []
    filterForm.status = ''
  }

  function openDialog(mode: 'create' | 'edit', row?: CourseStageItem) {
    dialogMode.value = mode
    currentId.value = row?.id ?? null
    dialogVisible.value = true
  }

  async function handleBatchStatus(status: EnableStatus) {
    if (!selection.value.length) return
    const action = status === 'enabled' ? '启用' : '禁用'
    try {
      await ElMessageBox.confirm(
        `确认${action}选中的 ${selection.value.length} 个课程阶段？`,
        `${action}确认`,
        { type: 'warning' }
      )
    } catch {
      return
    }
    try {
      await setCourseStagesStatus(
        selection.value.map((i) => i.id),
        status
      )
      ElMessage.success(`${action}成功`)
      await loadList()
    } catch (error: any) {
      ElMessage.error(error.message || `${action}失败`)
    }
  }

  function tipBatchDelete(successCount: number, failCount: number, failNames: string[]) {
    if (failCount === 0) {
      ElMessage.success(`删除成功，共 ${successCount} 条`)
      return
    }
    if (successCount === 0) {
      ElMessage.error(`删除失败：${failNames.join('、')}`)
      return
    }
    ElMessage.warning(
      `部分删除成功：成功 ${successCount} 条，失败 ${failCount} 条（${failNames.join('、')}）`
    )
  }

  async function handleBatchDelete() {
    if (!selection.value.length) return
    try {
      await ElMessageBox.confirm(
        `确认删除选中的 ${selection.value.length} 个课程阶段？删除后不可恢复`,
        '删除确认',
        { type: 'warning' }
      )
    } catch {
      return
    }
    try {
      const res = await deleteCourseStages(selection.value.map((i) => i.id))
      const { successCount, failCount, failNames } = res.data
      tipBatchDelete(successCount, failCount, failNames)
      await loadList()
    } catch (error: any) {
      ElMessage.error(error.message || '删除失败')
    }
  }

  onMounted(async () => {
    await loadBrandOptions()
    await loadList()
  })
</script>

<style scoped lang="scss">
  @use '@/styles/crm-list-page.scss';
</style>
