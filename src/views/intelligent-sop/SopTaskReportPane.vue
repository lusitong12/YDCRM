<template>
  <div class="crm-list-page task-report">
    <ElCard shadow="never" class="filter-card">
      <ElForm :inline="true" class="filter-form">
        <ElFormItem label="任务日期">
          <ElDatePicker
            v-model="filters.taskDateRange"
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
            v-model="filters.templateName"
            clearable
            placeholder="SOP模板名称"
            style="width: 160px"
          />
        </ElFormItem>
        <ElFormItem label="执行组">
          <ExecGroupTreePicker
            v-model="filters.deptNames"
            placeholder="全部"
            style="width: 240px"
          />
        </ElFormItem>
        <ElFormItem label="审核状态">
          <ElSelect
            v-model="filters.reviewStatus"
            clearable
            placeholder="全部"
            style="width: 120px"
          >
            <ElOption
              v-for="(label, value) in SOP_REVIEW_LIST_STATUS_LABEL"
              :key="value"
              :label="label"
              :value="value"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="发送状态">
          <ElSelect v-model="filters.sendStatus" clearable placeholder="全部" style="width: 120px">
            <ElOption
              v-for="(label, value) in SOP_LIST_SEND_OUTCOME_LABEL"
              :key="value"
              :label="label"
              :value="value"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="是否逾期">
          <ElSelect
            v-model="filters.overdueStatus"
            clearable
            placeholder="全部"
            style="width: 120px"
          >
            <ElOption
              v-for="(label, value) in SOP_OVERDUE_STATUS_LABEL"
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
      <div class="table-scroll">
        <ElTable
          v-loading="loading"
          :data="pagedList"
          :row-key="taskRowKey"
          table-layout="auto"
          height="100%"
        >
          <ElTableColumn label="任务日期" width="112">
            <template #default="{ row }">{{ taskDate(row) }}</template>
          </ElTableColumn>
          <ElTableColumn prop="taskName" label="任务名称" min-width="140" show-overflow-tooltip />
          <ElTableColumn label="审核状态" width="96">
            <template #default="{ row }">
              <ElTag size="small" :type="reviewTagType(row)">
                {{ sopReviewListStatusLabel(row) }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn label="发送状态" width="96">
            <template #default="{ row }">{{ sendOutcome(row) }}</template>
          </ElTableColumn>
          <ElTableColumn label="是否逾期" width="96">
            <template #default="{ row }">
              <ElTag size="small" :type="sopIsOverdue(row) ? 'danger' : 'success'">
                {{ sopOverdueStatusLabel(row) }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="targetTotal" label="目标客户数" width="100" align="center" />
          <ElTableColumn prop="successCount" label="成功客户数" width="100" align="center" />
          <ElTableColumn prop="failCount" label="失败客户数" width="100" align="center" />
          <ElTableColumn label="已失效客户数" width="110" align="center">
            <template #default="{ row }">
              <span :class="{ 'cell-muted': !row.expiredCount }">{{ row.expiredCount ?? 0 }}</span>
            </template>
          </ElTableColumn>
          <ElTableColumn label="已取消客户数" width="110" align="center">
            <template #default="{ row }">
              <span :class="{ 'cell-muted': !row.cancelledCount }">{{ row.cancelledCount ?? 0 }}</span>
            </template>
          </ElTableColumn>
          <ElTableColumn label="期次名称" min-width="160">
            <template #default="{ row }">
              <ElTooltip placement="top" :disabled="!termTipNames(row).length" :show-after="200">
                <template #content>
                  <div class="term-tip">
                    <p v-for="name in termTipNames(row)" :key="name">{{ name }}</p>
                  </div>
                </template>
                <span class="term-cell">{{ formatTermNames(row) }}</span>
              </ElTooltip>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="planName" label="SOP模板" min-width="140" show-overflow-tooltip />
          <ElTableColumn label="执行组" min-width="160" show-overflow-tooltip>
            <template #default="{ row }">
              {{ formatPlanRowDeptDisplay(row) }}
            </template>
          </ElTableColumn>
          <ElTableColumn label="客户条件筛选" min-width="140">
            <template #default="{ row }">
              <SopTextEllipsis :text="row.taskAudienceScope" :max-chars="10" />
            </template>
          </ElTableColumn>
          <ElTableColumn label="内容生成提醒时间" width="168">
            <template #default="{ row }">{{ row.contentGenRemindAt || '—' }}</template>
          </ElTableColumn>
          <ElTableColumn prop="scheduledAt" label="计划发送时间" width="168" />
          <ElTableColumn label="审核时间" width="168">
            <template #default="{ row }">{{ row.reviewedAt || '—' }}</template>
          </ElTableColumn>
          <ElTableColumn prop="endedAt" label="实际执行时间" width="168" />
          <ElTableColumn label="取消发送时间" width="168">
            <template #default="{ row }">{{ row.cancelledAt || '—' }}</template>
          </ElTableColumn>
          <ElTableColumn label="发送内容" width="100">
            <template #default="{ row }">
              <ElButton link type="primary" @click="openSendContent(row)">查看</ElButton>
            </template>
          </ElTableColumn>
          <ElTableColumn label="操作" width="100" fixed="right" class-name="op-col-nowrap">
            <template #default="{ row }">
              <ElButton link type="primary" @click="goRecipients(row)">明细</ElButton>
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
    <SendContentDialog
      v-model="contentVisible"
      :readonly="true"
      :contents="contentPieces"
      :allow-download="false"
    />
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted, reactive, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import type { LocationQueryRaw } from 'vue-router'
  import { ElMessage } from 'element-plus'
  import {
    fetchIntelliSopAllPlanTaskRuns,
    type IntelliSopTaskReportRow
  } from '@/api/intelligent-sop'
  import type { SopSendContentPiece } from '@/types/intelligent-sop'
  import {
    formatPlanRowDeptDisplay,
    matchesDeptFilter,
    splitDeptNames
  } from '@/utils/intelligent-sop-dept-filter'
  import { exportSopReportSheet, sopExportStamp } from '@/utils/intelligent-sop-export-sheet'
  import {
    SOP_LIST_SEND_OUTCOME_LABEL,
    SOP_OVERDUE_STATUS_LABEL,
    SOP_REVIEW_LIST_STATUS_LABEL,
    sopIsOverdue,
    sopOverdueStatus,
    sopOverdueStatusLabel,
    sopReviewListStatus,
    sopReviewListStatusLabel,
    sopSendOutcomeMatchesListFilterForReviewList,
    sopSendOutcomeListLabelForReviewList,
    type SopListSendOutcome,
    type SopOverdueStatus,
    type SopReviewListStatus
  } from '@/utils/intelligent-sop-send-outcome'
  import { ensureSendContentsWithMedia } from '@/utils/intelligent-sop-send-content'
  import { useClientPagination } from './composables/use-client-pagination'
  import SendContentDialog from './components/SendContentDialog.vue'
  import SopTextEllipsis from './components/SopTextEllipsis.vue'
  import ExecGroupTreePicker from './components/ExecGroupTreePicker.vue'

  defineOptions({ name: 'SopTaskReportPane' })

  const route = useRoute()
  const router = useRouter()
  const loading = ref(false)
  const list = ref<IntelliSopTaskReportRow[]>([])
  const contentVisible = ref(false)
  const contentPieces = ref<SopSendContentPiece[]>([])
  const filters = reactive({
    taskDateRange: null as [string, string] | null,
    termName: '',
    templateName: '',
    reviewStatus: '' as '' | SopReviewListStatus,
    sendStatus: '' as '' | SopListSendOutcome,
    overdueStatus: '' as '' | SopOverdueStatus,
    deptNames: [] as string[]
  })

  const displayList = computed(() =>
    list.value.filter((row) => {
      if (filters.taskDateRange?.length === 2) {
        const [from, to] = filters.taskDateRange
        const day = taskDate(row).slice(0, 10)
        if (day < from || day > to) return false
      }
      const termKw = filters.termName.trim()
      if (termKw && !termTipNames(row).some((n) => n.includes(termKw))) return false
      const tplKw = filters.templateName.trim()
      if (tplKw) {
        const name = row.planName || row.templateName || ''
        if (!name.includes(tplKw)) return false
      }
      if (filters.reviewStatus && sopReviewListStatus(row) !== filters.reviewStatus) return false
      if (filters.sendStatus && !sopSendOutcomeMatchesListFilterForReviewList(row, filters.sendStatus))
        return false
      if (filters.overdueStatus && sopOverdueStatus(row) !== filters.overdueStatus) return false
      if (!matchesDeptFilter(row.deptNameList || row.deptNames, filters.deptNames, row.deptScope)) {
        return false
      }
      return true
    })
  )

  const { page, pageSize, total, pagedList, onSizeChange } = useClientPagination(displayList)

  function taskRowKey(row: IntelliSopTaskReportRow) {
    return row.deptScope ? `${row.id}|${row.deptScope}` : row.id
  }

  function taskDate(row: IntelliSopTaskReportRow) {
    return row.serviceDate || row.scheduledAt.slice(0, 10)
  }

  function termTipNames(row: IntelliSopTaskReportRow) {
    if (row.termNames?.length) return row.termNames.filter(Boolean)
    if (row.termName) {
      return row.termName
        .split(/[、,，]/)
        .map((s) => s.trim())
        .filter(Boolean)
    }
    return [] as string[]
  }

  function formatTermNames(row: IntelliSopTaskReportRow) {
    const names = termTipNames(row)
    if (!names.length) return '—'
    if (names.length <= 2) return names.join('、')
    return `${names.slice(0, 2).join('、')} 等${names.length}个`
  }

  function reviewTagType(row: IntelliSopTaskReportRow) {
    const s = sopReviewListStatus(row)
    if (s === 'reviewed') return 'success'
    if (s === 'not_required') return 'info'
    if (s === 'cancelled') return 'info'
    return 'warning'
  }

  function sendOutcome(row: IntelliSopTaskReportRow) {
    return sopSendOutcomeListLabelForReviewList(row)
  }

  function openSendContent(row: IntelliSopTaskReportRow) {
    contentPieces.value = ensureSendContentsWithMedia(row.sendContents || [])
    contentVisible.value = true
  }

  function resetFilters() {
    filters.taskDateRange = null
    filters.termName = ''
    filters.templateName = ''
    filters.reviewStatus = ''
    filters.sendStatus = ''
    filters.overdueStatus = ''
    filters.deptNames = []
    const nextQuery: LocationQueryRaw = { ...route.query, tab: 'tasks' }
    delete nextQuery.termName
    delete nextQuery.templateName
    delete nextQuery.dept
    router.replace({ path: '/intelligent-sop/report', query: nextQuery })
  }

  function onExport() {
    if (!displayList.value.length) {
      ElMessage.warning('暂无数据可导出')
      return
    }
    const rows = displayList.value.map((row) => ({
      任务日期: taskDate(row),
      任务名称: row.taskName,
      审核状态: sopReviewListStatusLabel(row),
      发送状态: sopSendOutcomeListLabelForReviewList(row),
      是否逾期: sopOverdueStatusLabel(row),
      目标客户数: row.targetTotal,
      成功客户数: row.successCount,
      失败客户数: row.failCount,
      已失效客户数: row.expiredCount ?? 0,
      已取消客户数: row.cancelledCount ?? 0,
      期次名称: formatTermNames(row),
      SOP模板: row.planName || row.templateName || '—',
      执行组: formatPlanRowDeptDisplay(row),
      客户条件筛选: row.taskAudienceScope || '—',
      内容生成提醒时间: row.contentGenRemindAt || '—',
      计划发送时间: row.scheduledAt,
      审核时间: row.reviewedAt || '—',
      实际执行时间: row.endedAt || '—',
      取消发送时间: row.cancelledAt || '—'
    }))
    exportSopReportSheet(`执行报表-任务明细-${sopExportStamp()}.xlsx`, rows, '任务明细')
    ElMessage.success('已导出 Excel')
  }

  /** 路由 query 由报表跳转带入（期次名称 / SOP模板 / 执行组），做一次宽松读取 */
  function queryText(key: string) {
    const q = route.query as Record<string, unknown>
    return String(q[key] ?? '').trim()
  }

  function applyQueryFilters() {
    filters.termName = queryText('termName')
    filters.templateName = queryText('templateName')
    filters.deptNames = splitDeptNames(queryText('dept'))
  }

  function goRecipients(row: IntelliSopTaskReportRow) {
    const runIds = row.runIds?.length ? row.runIds : [row.id]
    router.push({
      path: `/intelligent-sop/plans/detail/${row.planId}/task/${runIds[0]}`,
      query: {
        from: 'report',
        runIds: runIds.join(','),
        // 按执行组拆行时带上部门，明细条数与行「目标客户数」保持一致
        ...(row.deptScope ? { dept: row.deptScope } : {})
      }
    })
  }

  async function load() {
    loading.value = true
    try {
      const res = await fetchIntelliSopAllPlanTaskRuns()
      list.value = res.data
    } finally {
      loading.value = false
    }
  }

  watch(
    () => [queryText('termName'), queryText('templateName'), queryText('dept'), queryText('tab')],
    () => {
      const tab = queryText('tab')
      if (tab && tab !== 'tasks') return
      applyQueryFilters()
    }
  )

  onMounted(async () => {
    applyQueryFilters()
    await load()
  })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .filter-card {
    margin-bottom: 12px;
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

  .term-cell {
    display: inline-block;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    vertical-align: bottom;
  }

  .term-tip {
    p {
      margin: 0;
      line-height: 1.6;
    }
  }

  .cell-muted {
    color: var(--el-text-color-placeholder);
  }
</style>
