<template>
  <div class="crm-list-page">
    <div v-if="showRegionHeader" class="region-header">
      <div class="region-title-row">
        <span class="region-dot" :class="`is-${activeRegion}`" />
        <span class="region-title">{{ regionTitleText }}</span>
        <ElTag size="small" :type="activeRegion === 'stock' ? 'info' : 'warning'" effect="plain">
          {{ regionList.length }} 条
        </ElTag>
        <ElTooltip :content="regionHintText" placement="top" :show-after="200">
          <span class="region-help">口径说明</span>
        </ElTooltip>
      </div>
      <div class="region-hint">{{ regionHintText }}</div>
    </div>
    <ElCard shadow="never" class="filter-card">
      <ElForm :inline="true" class="filter-form">
        <ElFormItem label="触发条件">
          <ElDatePicker
            v-model="filters.startRange"
            type="daterange"
            value-format="YYYY-MM-DD"
            range-separator="至"
            start-placeholder="开始"
            end-placeholder="结束"
            clearable
            style="width: 260px"
          />
        </ElFormItem>
        <ElFormItem label="期次名称">
          <ElInput
            v-model="filters.termName"
            clearable
            placeholder="期次名称"
            style="width: 160px"
          />
        </ElFormItem>
        <ElFormItem label="SOP模板">
          <ElInput
            v-model="filters.name"
            clearable
            placeholder="SOP模板名称"
            style="width: 160px"
          />
        </ElFormItem>
        <ElFormItem label="执行状态">
          <ElSelect
            v-model="filters.instancePhase"
            clearable
            placeholder="全部"
            style="width: 110px"
          >
            <ElOption
              v-for="(label, value) in SOP_INSTANCE_PHASE_LABEL"
              :key="value"
              :label="label"
              :value="value"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem>
          <ElButton @click="resetFilters">重置</ElButton>
          <ElButton type="primary" @click="load">查询</ElButton>
          <ElButton :disabled="!displayList.length" @click="onExport">导出</ElButton>
        </ElFormItem>
      </ElForm>
    </ElCard>
    <ElCard shadow="never" class="table-card">
      <div v-if="manageEnabled" class="table-toolbar">
        <ElButton :disabled="!selectedRows.length" @click="batchSetEnabled(true)">
          批量启用
        </ElButton>
        <ElButton
          :disabled="!selectedRows.length"
          type="warning"
          plain
          @click="batchSetEnabled(false)"
        >
          批量禁用
        </ElButton>
      </div>
      <div class="table-scroll">
        <ElTable
          v-loading="loading"
          :data="pagedList"
          :row-key="planRowKey"
          table-layout="auto"
          height="100%"
          @sort-change="onSortChange"
          @selection-change="onSelectionChange"
        >
          <ElTableColumn v-if="manageEnabled" type="selection" width="44" />
          <!-- 在期 SOP / 触达内容配置：期次名称列在列表首位 -->
          <ElTableColumn v-if="!isStockRegion" label="期次名称" width="160">
            <template #default="{ row }">
              <ElTooltip
                :content="formatPlanTermTooltip(row)"
                placement="top"
                :show-after="200"
                popper-class="sop-term-popper"
              >
                <span class="term-cell">{{ formatPlanTermCell(row) }}</span>
              </ElTooltip>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="templateName" label="SOP模板" min-width="160" />
          <ElTableColumn label="触发条件" min-width="200" sortable="custom" prop="startAt">
            <template #default="{ row }">
              <span class="trigger-cell" :title="row.triggerConditionLabel || row.startAt">
                {{ row.triggerConditionLabel || row.startAt || '—' }}
              </span>
            </template>
          </ElTableColumn>
          <ElTableColumn label="执行状态" prop="instancePhase">
            <template #default="{ row }">
              <ElTag :type="phaseTagType(row.instancePhase)" size="small">
                {{ phaseLabel(row.instancePhase) }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn label="客户条件筛选" min-width="140">
            <template #default="{ row }">
              <SopTextEllipsis :text="row.audienceRule" :max-chars="10" />
            </template>
          </ElTableColumn>
          <ElTableColumn prop="totalTasks" label="总任务数" align="center" sortable="custom" />
          <ElTableColumn
            prop="generatedTaskCount"
            label="已生成任务数"
            align="center"
            sortable="custom"
          />
          <ElTableColumn
            prop="notRequiredTaskCount"
            label="无需审核数"
            align="center"
            sortable="custom"
          />
          <ElTableColumn prop="reviewedTaskCount" label="已审核" align="center" sortable="custom" />
          <ElTableColumn prop="reviewedRate" label="审核率" align="center" sortable="custom">
            <template #default="{ row }">{{ formatPct(row.reviewedRate) }}</template>
          </ElTableColumn>
          <ElTableColumn
            prop="pendingReviewTaskCount"
            label="待审核"
            align="center"
            sortable="custom"
          />
          <ElTableColumn
            prop="pendingExecuteTaskCount"
            label="待执行"
            align="center"
            sortable="custom"
          />
          <ElTableColumn
            prop="cancelledTaskCount"
            label="取消任务数"
            align="center"
            sortable="custom"
          />
          <ElTableColumn prop="executedTaskCount" label="已执行" align="center" sortable="custom" />
          <ElTableColumn prop="executedRate" label="执行率" align="center" sortable="custom">
            <template #default="{ row }">{{ formatPct(row.executedRate) }}</template>
          </ElTableColumn>
          <ElTableColumn
            prop="overdueExecutedTaskCount"
            label="逾期执行"
            align="center"
            sortable="custom"
          />
          <ElTableColumn prop="overdueExecRate" label="逾期执行率" align="center" sortable="custom">
            <template #default="{ row }">{{ formatPct(row.overdueExecRate) }}</template>
          </ElTableColumn>
          <ElTableColumn
            prop="customerSuccessRate"
            label="发送成功客户率"
            align="center"
            sortable="custom"
          >
            <template #default="{ row }">{{ formatPct(row.customerSuccessRate) }}</template>
          </ElTableColumn>
          <ElTableColumn
            prop="customerFailRate"
            label="发送失败客户率"
            align="center"
            sortable="custom"
          >
            <template #default="{ row }">{{ formatPct(row.customerFailRate) }}</template>
          </ElTableColumn>
          <ElTableColumn
            prop="customerExpiredRate"
            label="发送失效客户率"
            align="center"
            sortable="custom"
          >
            <template #default="{ row }">{{ formatPct(row.customerExpiredRate) }}</template>
          </ElTableColumn>
          <ElTableColumn v-if="manageEnabled" label="启用" fixed="right">
            <template #default="{ row }">
              <ElSwitch
                :model-value="row.instancePhase !== 'disabled'"
                @change="(val: string | number | boolean) => onToggleEnabled(row, Boolean(val))"
              />
            </template>
          </ElTableColumn>
          <!-- 库存 SOP：期次名称列置于列表最后；宽度收敛，显示不下悬浮看全文 -->
          <ElTableColumn v-if="isStockRegion" label="期次名称" width="160">
            <template #default="{ row }">
              <ElTooltip
                :content="formatPlanTermTooltip(row)"
                placement="top"
                :show-after="200"
                popper-class="sop-term-popper"
              >
                <span class="term-cell is-stock">{{ formatPlanTermCell(row) }}</span>
              </ElTooltip>
            </template>
          </ElTableColumn>
          <ElTableColumn label="操作" fixed="right" width="100">
            <template #default="{ row }">
              <ElButton link type="primary" @click="goTaskReport(row)">任务明细</ElButton>
            </template>
          </ElTableColumn>
        </ElTable>
      </div>
      <div class="pagination-container">
        <ElPagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="onSizeChange"
        />
      </div>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  defineOptions({ name: 'IntelligentSopPlanListPane' })

  import { computed, onMounted, reactive, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { batchUpdateIntelliSopPlanEnabled, fetchIntelliSopPlans } from '@/api/intelligent-sop'
  import type {
    IntelliSopPlanInstance,
    SopInstancePhase,
    SopReportRegion
  } from '@/types/intelligent-sop'
  import {
    SOP_INSTANCE_PHASE_LABEL,
    SOP_REPORT_REGION_HINT,
    SOP_REPORT_REGION_LABEL
  } from '@/types/intelligent-sop'
  import {
    derivePlanReportRegion,
    formatPlanTermCell,
    formatPlanTermTooltip
  } from '@/utils/intelligent-sop-report-region'
  import { splitDeptNames } from '@/utils/intelligent-sop-dept-filter'
  import {
    canOperatePlanByExecDepts,
    INTELLI_SOP_MOCK_VIEWER
  } from '@/constants/intelligent-sop-mock-viewer'
  import { exportSopReportSheet, sopExportStamp } from '@/utils/intelligent-sop-export-sheet'
  import { useClientPagination } from './composables/use-client-pagination'
  import SopTextEllipsis from './components/SopTextEllipsis.vue'

  const emit = defineEmits<{
    /** 列表加载完成，向上抛出全量行（报表据此外显两区条数） */
    loaded: [rows: IntelliSopPlanInstance[]]
  }>()

  const props = withDefaults(
    defineProps<{
      /** 触达内容配置：可启停；执行总览嵌入时只读统计 */
      manageEnabled?: boolean
      /** 报表分区：在期 SOP / 库存 SOP；不传则不分区（触达内容配置页用） */
      region?: SopReportRegion
      /** 是否在表格上方显示分区标题与口径说明 */
      showRegionHeader?: boolean
    }>(),
    { manageEnabled: true, region: undefined, showRegionHeader: false }
  )

  const router = useRouter()
  const loading = ref(false)
  const list = ref<IntelliSopPlanInstance[]>([])
  const selectedRows = ref<IntelliSopPlanInstance[]>([])
  const filters = reactive({
    name: '',
    termName: '',
    instancePhase: '' as '' | SopInstancePhase,
    startRange: null as [string, string] | null
  })
  const sortState = reactive({
    prop: '',
    order: '' as '' | 'ascending' | 'descending'
  })

  const filtered = computed(() =>
    list.value.filter((row) => {
      const kw = filters.name.trim()
      if (kw && !row.templateName.includes(kw)) return false
      const termKw = filters.termName.trim()
      if (termKw && !(row.termName || '').includes(termKw)) return false
      if (filters.instancePhase && row.instancePhase !== filters.instancePhase) return false
      if (filters.startRange?.length === 2) {
        const [from, to] = filters.startRange
        const day = row.startAt.slice(0, 10)
        if (day < from || day > to) return false
      }
      return true
    })
  )

  /** 当前分区内的行：在期 SOP 只留未完期行，库存 SOP 只留已完期行 */
  const regionList = computed(() =>
    props.region ? filtered.value.filter((row) => derivePlanReportRegion(row) === props.region) : filtered.value
  )

  const activeRegion = computed<SopReportRegion>(() => props.region || 'in_progress')
  const isStockRegion = computed(() => activeRegion.value === 'stock')
  const regionTitleText = computed(() => SOP_REPORT_REGION_LABEL[activeRegion.value])
  const regionHintText = computed(() => SOP_REPORT_REGION_HINT[activeRegion.value])

  const displayList = computed(() => {
    const rows = [...regionList.value]
    const { prop, order } = sortState
    if (!prop || !order) return rows
    const factor = order === 'ascending' ? 1 : -1
    rows.sort((a, b) => {
      const av = a[prop as keyof IntelliSopPlanInstance]
      const bv = b[prop as keyof IntelliSopPlanInstance]
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * factor
      return String(av ?? '').localeCompare(String(bv ?? ''), 'zh-CN') * factor
    })
    return rows
  })

  const { page, pageSize, total, pagedList, onSizeChange } = useClientPagination(displayList)

  function onSortChange(payload: { prop: string; order: 'ascending' | 'descending' | null }) {
    sortState.prop = payload.prop || ''
    sortState.order = payload.order || ''
  }

  /** 期次维度唯一键：期次 + SOP */
  function planRowKey(row: IntelliSopPlanInstance) {
    return `${row.termId || row.termName || '—'}|${row.templateId || row.templateName || row.id}`
  }

  function phaseLabel(phase: SopInstancePhase) {
    return SOP_INSTANCE_PHASE_LABEL[phase]
  }

  function formatPct(val?: number | null) {
    if (val == null || Number.isNaN(val)) return '—'
    return `${val}%`
  }

  function phaseTagType(phase: SopInstancePhase) {
    if (phase === 'disabled') return 'info'
    if (phase === 'not_started') return 'info'
    if (phase === 'in_progress') return 'warning'
    return 'success'
  }

  function onSelectionChange(rows: IntelliSopPlanInstance[]) {
    selectedRows.value = rows
  }

  /** 适用部门（执行组）是否均落在当前人权限范围内 */
  function canOperateRow(row: IntelliSopPlanInstance) {
    const groups =
      row.deptNameList?.length
        ? row.deptNameList
        : row.deptScope
          ? [row.deptScope]
          : splitDeptNames(row.deptNames)
    return canOperatePlanByExecDepts(INTELLI_SOP_MOCK_VIEWER, groups)
  }

  function warnNoPermission() {
    ElMessage.warning('无操作权限，当前权限低于其适用部门')
  }

  function resetFilters() {
    filters.name = ''
    filters.termName = ''
    filters.instancePhase = ''
    filters.startRange = null
  }

  function onExport() {
    if (!displayList.value.length) {
      ElMessage.warning('暂无数据可导出')
      return
    }
    const rows = displayList.value.map((row) => ({
      // 库存 SOP「全部期次」按展示口径导出；其余导出完整期次集合（顿号拼接），在期 SOP 即单期
      期次名称:
        activeRegion.value === 'stock' && row.termScopeMode === 'all'
          ? '全部期次'
          : activeRegion.value === 'stock'
            ? row.termNameList?.join('、') || row.termName || '—'
            : row.termName || '—',
      SOP模板: row.templateName,
      触发条件: row.triggerConditionLabel || row.startAt || '—',
      执行状态: phaseLabel(row.instancePhase),
      客户条件筛选: row.audienceRule || '—',
      总任务数: row.totalTasks,
      已生成任务数: row.generatedTaskCount,
      无需审核数: row.notRequiredTaskCount ?? 0,
      已审核: row.reviewedTaskCount,
      审核率: formatPct(row.reviewedRate),
      待审核: row.pendingReviewTaskCount ?? 0,
      待执行: row.pendingExecuteTaskCount ?? 0,
      取消任务数: row.cancelledTaskCount ?? 0,
      已执行: row.executedTaskCount,
      执行率: formatPct(row.executedRate),
      逾期执行: row.overdueExecutedTaskCount ?? 0,
      逾期执行率: formatPct(row.overdueExecRate),
      发送成功客户率: formatPct(row.customerSuccessRate),
      发送失败客户率: formatPct(row.customerFailRate),
      发送失效客户率: formatPct(row.customerExpiredRate)
    }))
    exportSopReportSheet(
      `执行报表-${regionTitleText.value}-${sopExportStamp()}.xlsx`,
      rows,
      regionTitleText.value
    )
    ElMessage.success('已导出 Excel')
  }

  function applyPlanUpdates(updated: IntelliSopPlanInstance[]) {
    const map = new Map(updated.map((p) => [p.id, p]))
    list.value = list.value.map((row) => map.get(row.id) ?? row)
  }

  async function batchSetEnabled(enabled: boolean) {
    const ids = selectedRows.value.map((r) => r.id)
    if (!ids.length) return
    if (!selectedRows.value.every((row) => canOperateRow(row))) {
      warnNoPermission()
      return
    }
    const action = enabled ? '启用' : '禁用'
    const tip = enabled
      ? `确定批量启用所选 ${ids.length} 条期次执行？`
      : `确定批量禁用所选 ${ids.length} 条期次执行？禁用后不再自动生成子任务。`
    try {
      await ElMessageBox.confirm(tip, `批量${action}`, { type: 'warning' })
      const res = await batchUpdateIntelliSopPlanEnabled(ids, enabled)
      applyPlanUpdates(res.data)
      selectedRows.value = []
      ElMessage.success(`已批量${action}`)
    } catch {
      /* cancel */
    }
  }

  async function onToggleEnabled(row: IntelliSopPlanInstance, enabled: boolean) {
    if (!canOperateRow(row)) {
      warnNoPermission()
      return
    }
    const action = enabled ? '启用' : '禁用'
    const tip = enabled
      ? `确定启用「${row.templateName}」？`
      : `确定禁用「${row.templateName}」？禁用后不再自动生成子任务。`
    try {
      await ElMessageBox.confirm(tip, action, { type: 'warning' })
      const res = await batchUpdateIntelliSopPlanEnabled([row.id], enabled)
      applyPlanUpdates(res.data)
      ElMessage.success(`已${action}`)
    } catch {
      /* cancel */
    }
  }

  async function load() {
    loading.value = true
    try {
      const plans = await fetchIntelliSopPlans()
      list.value = plans.data
      emit('loaded', plans.data)
    } finally {
      loading.value = false
    }
  }

  function goTaskReport(row: IntelliSopPlanInstance) {
    const query: Record<string, string> = {
      tab: 'tasks',
      termName: row.termName || '',
      templateName: row.templateName || ''
    }
    if (row.deptScope) query.dept = row.deptScope
    router.push({ path: '/intelligent-sop/report', query })
  }

  defineExpose({ load })

  onMounted(load)
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .filter-card {
    margin-bottom: 12px;
  }

  .filter-form {
    flex-wrap: nowrap;

    :deep(.el-form-item__label) {
      white-space: nowrap;
    }
  }

  .table-scroll {
    flex: 1;
    min-height: 0;
    overflow: auto;
  }

  .table-card {
    display: flex;
    flex-direction: column;
    min-height: 0;

    :deep(.el-card__body) {
      display: flex;
      flex-direction: column;
      flex: 1;
      min-height: 0;
    }

    :deep(.el-table .cell) {
      white-space: nowrap;
    }
  }

  .trigger-cell {
    display: inline-block;
    max-width: 240px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    vertical-align: bottom;
  }

  .region-header {
    margin-bottom: 10px;
    padding: 10px 14px;
    border-left: 3px solid var(--el-color-primary);
    border-radius: 4px;
    background: var(--el-fill-color-lighter);
  }

  .region-title-row {
    display: flex;
    gap: 8px;
    align-items: center;
  }

  .region-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;

    &.is-in_progress {
      background: var(--el-color-warning);
    }

    &.is-stock {
      background: var(--el-text-color-secondary);
    }
  }

  .region-title {
    font-size: 14px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }

  .region-help {
    font-size: 12px;
    color: var(--el-color-primary);
    cursor: help;
  }

  .region-hint {
    margin-top: 4px;
    font-size: 12px;
    line-height: 1.5;
    color: var(--el-text-color-secondary);
  }

  .term-cell {
    display: inline-block;
    /* 期次名列收敛为定宽：显示不下省略号，鼠标悬浮由气泡看全文 */
    max-width: 140px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    vertical-align: bottom;

    &.is-stock {
      cursor: help;
      border-bottom: 1px dashed var(--el-border-color);
    }
  }
</style>

<style lang="scss">
  .sop-term-popper {
    max-width: 360px;
    white-space: pre-line;
    line-height: 1.6;
  }
</style>
