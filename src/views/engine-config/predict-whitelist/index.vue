<template>
  <!-- 引擎配置-预测等级白名单管理 -->
  <div class="crm-list-page predict-whitelist-page">
    <ElCard shadow="never" class="stats-card">
      <div class="stats-row">
        <div class="stat-item">
          <div class="stat-value">{{ stats.classCount }}</div>
          <div class="stat-label">营期数</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ stats.salesCount }}</div>
          <div class="stat-label">参与销售数</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ stats.customerCount }}</div>
          <div class="stat-label">客户总数</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ stats.todayTaggedCount }}</div>
          <div class="stat-label">今日已打标</div>
        </div>
        <div class="switch-block">
          <div class="switch-line">
            <span>全局预测开关</span>
            <ElSwitch
              v-model="stats.globalPredictEnabled"
              :loading="switchLoading"
              @change="onGlobalSwitchChange"
            />
          </div>
          <div class="switch-tip"> 开启后白名单仍可编辑，但配置不生效（全量预测） </div>
        </div>
      </div>
    </ElCard>

    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="90px">
        <ElFormItem label="进线状态">
          <ElSelect
            v-model="filterForm.intakeStatus"
            clearable
            placeholder="全部"
            style="width: 160px"
          >
            <ElOption
              v-for="(label, key) in INTAKE_STATUS_LABEL"
              :key="key"
              :label="label"
              :value="key"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="课程状态">
          <ElSelect
            v-model="filterForm.courseStatus"
            clearable
            placeholder="全部"
            style="width: 160px"
          >
            <ElOption
              v-for="(label, key) in COURSE_STATUS_LABEL"
              :key="key"
              :label="label"
              :value="key"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="期次名称">
          <ElInput
            v-model="filterForm.className"
            clearable
            placeholder="模糊搜索"
            style="width: 200px"
          />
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
        <ElButton type="danger" @click="handleBatchDelete">删除</ElButton>
      </div>
      <div class="table-container">
        <ElTable
          v-loading="loading"
          :data="tableData"
          height="100%"
          @selection-change="(rows: PredictWhitelistItem[]) => (selection = rows)"
        >
          <ElTableColumn type="selection" width="48" :selectable="rowSelectable" />
          <ElTableColumn prop="className" label="期次名称" min-width="180" show-overflow-tooltip />
          <ElTableColumn label="进线状态" width="110">
            <template #default="{ row }">
              <ElTag size="small" :type="intakeTagType(row.intakeStatus)">
                {{ INTAKE_STATUS_LABEL[row.intakeStatus as IntakeStatus] }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn label="课程状态" width="110">
            <template #default="{ row }">
              <ElTag size="small" :type="courseTagType(row.courseStatus)">
                {{ COURSE_STATUS_LABEL[row.courseStatus as CourseStatus] }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn label="实验组销售数" width="120" align="right">
            <template #default="{ row }">{{ row.experimentSalesCount }}</template>
          </ElTableColumn>
          <ElTableColumn label="实验组客户数" width="120" align="right">
            <template #default="{ row }">{{ row.experimentCustomerCount }}</template>
          </ElTableColumn>
          <ElTableColumn label="对照组销售数" width="120" align="right">
            <template #default="{ row }">{{ row.controlSalesCount }}</template>
          </ElTableColumn>
          <ElTableColumn label="对照组客户数" width="120" align="right">
            <template #default="{ row }">{{ row.controlCustomerCount }}</template>
          </ElTableColumn>
          <ElTableColumn prop="updateTime" label="更新时间" width="170" />
          <ElTableColumn label="操作" fixed="right" width="180">
            <template #default="{ row }">
              <ElButton link type="primary" @click="openDialog('view', row)">查看</ElButton>
              <ElButton
                link
                type="primary"
                :disabled="isFinished(row)"
                @click="openDialog('edit', row)"
              >
                编辑
              </ElButton>
              <ElButton
                link
                type="danger"
                :disabled="isFinished(row)"
                @click="handleDeleteOne(row)"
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

    <WhitelistFormDialog
      v-model:visible="dialogVisible"
      :mode="dialogMode"
      :record-id="currentId"
      @saved="onSaved"
    />
  </div>
</template>

<script setup lang="ts">
  import { Plus, Search } from '@element-plus/icons-vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { onMounted, reactive, ref } from 'vue'
  import {
    deletePredictWhitelist,
    fetchPredictWhitelistList,
    fetchPredictWhitelistStats,
    updateGlobalPredictSwitch
  } from '@/api/predict-level'
  import {
    COURSE_STATUS_LABEL,
    INTAKE_STATUS_LABEL,
    type CourseStatus,
    type IntakeStatus,
    type PredictWhitelistItem,
    type PredictWhitelistStats
  } from '@/types/predict-level'
  import WhitelistFormDialog from './WhitelistFormDialog.vue'

  defineOptions({ name: 'EngineConfigPredictWhitelist' })

  const loading = ref(false)
  const switchLoading = ref(false)
  const dialogVisible = ref(false)
  const dialogMode = ref<'create' | 'edit' | 'view'>('create')
  const currentId = ref<number | null>(null)
  const tableData = ref<PredictWhitelistItem[]>([])
  const selection = ref<PredictWhitelistItem[]>([])
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive({
    intakeStatus: '' as IntakeStatus | '',
    courseStatus: '' as CourseStatus | '',
    className: ''
  })
  const stats = reactive<PredictWhitelistStats>({
    classCount: 0,
    salesCount: 0,
    customerCount: 0,
    todayTaggedCount: 0,
    globalPredictEnabled: false
  })

  function isFinished(row: PredictWhitelistItem) {
    return row.courseStatus === 'finished'
  }

  function rowSelectable(row: PredictWhitelistItem) {
    return !isFinished(row)
  }

  function intakeTagType(status: IntakeStatus) {
    if (status === 'in_progress') return 'success'
    if (status === 'ended') return 'info'
    return 'warning'
  }

  function courseTagType(status: CourseStatus) {
    if (status === 'in_progress') return 'success'
    if (status === 'finished') return 'info'
    return 'warning'
  }

  async function loadStats() {
    try {
      const res = await fetchPredictWhitelistStats()
      Object.assign(stats, res.data)
    } catch (error: any) {
      ElMessage.error(error.message || '统计加载失败')
    }
  }

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchPredictWhitelistList({
        page: pagination.page,
        pageSize: pagination.pageSize,
        intakeStatus: filterForm.intakeStatus || undefined,
        courseStatus: filterForm.courseStatus || undefined,
        className: filterForm.className || undefined
      })
      tableData.value = res.data.list
      pagination.total = res.data.total
    } catch (error: any) {
      ElMessage.error(error.message || '加载失败')
    } finally {
      loading.value = false
    }
  }

  async function onGlobalSwitchChange(val: string | number | boolean) {
    const enabled = Boolean(val)
    const tip = enabled
      ? '开启后将按全量预测生效，白名单配置可编辑但不生效，是否继续？'
      : '关闭后将按白名单配置生效，是否继续？'
    try {
      await ElMessageBox.confirm(tip, '全局预测开关', { type: 'warning' })
    } catch {
      stats.globalPredictEnabled = !enabled
      return
    }
    switchLoading.value = true
    try {
      await updateGlobalPredictSwitch(enabled)
      ElMessage.success(
        enabled ? '已开启全局预测（白名单不生效）' : '已关闭全局预测（按白名单生效）'
      )
      await loadStats()
    } catch (error: any) {
      stats.globalPredictEnabled = !enabled
      ElMessage.error(error.message || '开关更新失败')
    } finally {
      switchLoading.value = false
    }
  }

  function handleSearch() {
    pagination.page = 1
    loadList()
  }

  function handleReset() {
    filterForm.intakeStatus = ''
    filterForm.courseStatus = ''
    filterForm.className = ''
    handleSearch()
  }

  function openDialog(mode: 'create' | 'edit' | 'view', row?: PredictWhitelistItem) {
    dialogMode.value = mode
    currentId.value = row?.id ?? null
    dialogVisible.value = true
  }

  async function confirmDelete(ids: number[], tip: string) {
    await ElMessageBox.confirm(tip, '删除确认', { type: 'warning' })
    await deletePredictWhitelist(ids)
    ElMessage.success('删除成功')
    await Promise.all([loadList(), loadStats()])
  }

  async function handleDeleteOne(row: PredictWhitelistItem) {
    if (isFinished(row)) {
      ElMessage.warning('已经完班的期次不可删除')
      return
    }
    try {
      await confirmDelete([row.id], `确认删除期次「${row.className}」的白名单配置？删除后不可恢复`)
    } catch (error: any) {
      if (error !== 'cancel' && error?.message) ElMessage.error(error.message)
    }
  }

  async function handleBatchDelete() {
    if (!selection.value.length) {
      ElMessage.warning('请先选择要删除的白名单')
      return
    }
    const finished = selection.value.filter(isFinished)
    if (finished.length) {
      ElMessage.warning(
        `所选包含已完班期次（${finished.map((i) => i.className).join('、')}），不可删除`
      )
      return
    }
    try {
      await confirmDelete(
        selection.value.map((i) => i.id),
        `确认删除选中的 ${selection.value.length} 条白名单配置？删除后不可恢复`
      )
    } catch (error: any) {
      if (error !== 'cancel' && error?.message) ElMessage.error(error.message)
    }
  }

  async function onSaved() {
    await Promise.all([loadList(), loadStats()])
  }

  onMounted(async () => {
    await Promise.all([loadStats(), loadList()])
  })
</script>

<style scoped lang="scss">
  @use '@/styles/crm-list-page.scss';

  .stats-card {
    flex-shrink: 0;
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;

    :deep(.el-card__body) {
      padding: 16px 20px;
    }
  }

  .stats-row {
    display: flex;
    flex-wrap: wrap;
    gap: 16px 32px;
    align-items: center;
  }

  .stat-item {
    min-width: 96px;
  }

  .stat-value {
    font-size: 24px;
    font-weight: 600;
    line-height: 1.2;
    color: var(--el-text-color-primary);
  }

  .stat-label {
    margin-top: 4px;
    font-size: 13px;
    color: var(--el-text-color-secondary);
  }

  .switch-block {
    margin-left: auto;
    min-width: 260px;
  }

  .switch-line {
    display: flex;
    align-items: center;
    gap: 12px;
    font-weight: 500;
  }

  .switch-tip {
    margin-top: 6px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
</style>
