<template>
  <div class="crm-list-page">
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
        <ElFormItem label="适用部门">
          <ElSelect
            v-model="filters.deptNames"
            multiple
            collapse-tags
            collapse-tags-tooltip
            clearable
            placeholder="全部"
            :teleported="true"
            style="width: 200px"
          >
            <ElOption v-for="d in SOP_EXEC_DEPT_OPTIONS" :key="d" :label="d" :value="d" />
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
          <ElTableColumn prop="termName" label="期次名称" min-width="180" />
          <ElTableColumn prop="templateName" label="SOP模板" min-width="160" />
          <ElTableColumn label="适用部门" min-width="160" show-overflow-tooltip>
            <template #default="{ row }">
              {{ formatPlanRowDeptDisplay(row) }}
            </template>
          </ElTableColumn>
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
          <ElTableColumn v-if="manageEnabled" label="启用" fixed="right">
            <template #default="{ row }">
              <ElSwitch
                :model-value="row.instancePhase !== 'disabled'"
                @change="(val: string | number | boolean) => onToggleEnabled(row, Boolean(val))"
              />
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
  import { SOP_EXEC_DEPT_OPTIONS } from '@/constants/intelligent-sop-exec-depts'
  import type { IntelliSopPlanInstance, SopInstancePhase } from '@/types/intelligent-sop'
  import { SOP_INSTANCE_PHASE_LABEL } from '@/types/intelligent-sop'
  import { formatPlanRowDeptDisplay, matchesDeptFilter } from '@/utils/intelligent-sop-dept-filter'
  import { exportSopReportSheet, sopExportStamp } from '@/utils/intelligent-sop-export-sheet'
  import { useClientPagination } from './composables/use-client-pagination'
  import SopTextEllipsis from './components/SopTextEllipsis.vue'

  withDefaults(
    defineProps<{
      /** 触达内容配置：可启停；执行总览嵌入时只读统计 */
      manageEnabled?: boolean
    }>(),
    { manageEnabled: true }
  )

  const router = useRouter()
  const loading = ref(false)
  const list = ref<IntelliSopPlanInstance[]>([])
  const selectedRows = ref<IntelliSopPlanInstance[]>([])
  const filters = reactive({
    name: '',
    termName: '',
    instancePhase: '' as '' | SopInstancePhase,
    startRange: null as [string, string] | null,
    deptNames: [] as string[]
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
      if (!matchesDeptFilter(row.deptNameList || row.deptNames, filters.deptNames, row.deptScope)) {
        return false
      }
      return true
    })
  )

  const displayList = computed(() => {
    const rows = [...filtered.value]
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

  function resetFilters() {
    filters.name = ''
    filters.termName = ''
    filters.instancePhase = ''
    filters.startRange = null
    filters.deptNames = []
  }

  function onExport() {
    if (!displayList.value.length) {
      ElMessage.warning('暂无数据可导出')
      return
    }
    const rows = displayList.value.map((row) => ({
      期次名称: row.termName || '—',
      SOP模板: row.templateName,
      适用部门: formatPlanRowDeptDisplay(row),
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
      发送失败客户率: formatPct(row.customerFailRate)
    }))
    exportSopReportSheet(`执行报表-期次维度-${sopExportStamp()}.xlsx`, rows, '期次维度')
    ElMessage.success('已导出 Excel')
  }

  function applyPlanUpdates(updated: IntelliSopPlanInstance[]) {
    const map = new Map(updated.map((p) => [p.id, p]))
    list.value = list.value.map((row) => map.get(row.id) ?? row)
  }

  async function batchSetEnabled(enabled: boolean) {
    const ids = selectedRows.value.map((r) => r.id)
    if (!ids.length) return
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
    else if (filters.deptNames.length) query.dept = filters.deptNames.join(',')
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
</style>
