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
              v-for="(label, value) in SOP_SEND_OUTCOME_LABEL"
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
          <ElTableColumn label="适用部门" min-width="160" show-overflow-tooltip>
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
          <ElTableColumn label="更新时间" width="168">
            <template #default="{ row }">{{ row.updatedAt || '—' }}</template>
          </ElTableColumn>
          <ElTableColumn label="更新人" width="100" show-overflow-tooltip>
            <template #default="{ row }">{{ row.updater || '—' }}</template>
          </ElTableColumn>
          <ElTableColumn label="发送内容" width="100">
            <template #default="{ row }">
              <ElButton link type="primary" @click="openSendContent(row)">查看</ElButton>
            </template>
          </ElTableColumn>
          <ElTableColumn label="操作" width="100" fixed="right">
            <template #default="{ row }">
              <ElButton link type="primary" @click="goRecipients(row)">客户明细</ElButton>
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
    <SendContentDialog v-model="contentVisible" :readonly="true" :contents="contentPieces" />
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted, reactive, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { ElMessage } from 'element-plus'
  import {
    fetchIntelliSopAllPlanTaskRuns,
    type IntelliSopTaskReportRow
  } from '@/api/intelligent-sop'
  import { SOP_EXEC_DEPT_OPTIONS } from '@/constants/intelligent-sop-exec-depts'
  import type { SopSendContentPiece } from '@/types/intelligent-sop'
  import {
    formatPlanRowDeptDisplay,
    matchesDeptFilter,
    splitDeptNames
  } from '@/utils/intelligent-sop-dept-filter'
  import { exportSopReportSheet, sopExportStamp } from '@/utils/intelligent-sop-export-sheet'
  import {
    SOP_OVERDUE_STATUS_LABEL,
    SOP_REVIEW_LIST_STATUS_LABEL,
    SOP_SEND_OUTCOME_LABEL,
    sopIsOverdue,
    sopOverdueStatus,
    sopOverdueStatusLabel,
    sopReviewListStatus,
    sopReviewListStatusLabel,
    sopSendOutcomeForReviewList,
    sopSendOutcomeLabelForReviewList,
    type SopOverdueStatus,
    type SopReviewListStatus,
    type SopSendOutcome
  } from '@/utils/intelligent-sop-send-outcome'
  import { ensureSendContentsWithMedia } from '@/utils/intelligent-sop-send-content'
  import { useClientPagination } from './composables/use-client-pagination'
  import SendContentDialog from './components/SendContentDialog.vue'
  import SopTextEllipsis from './components/SopTextEllipsis.vue'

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
    sendStatus: '' as '' | SopSendOutcome,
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
      if (filters.sendStatus && sopSendOutcomeForReviewList(row) !== filters.sendStatus)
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
    if (s === 'not_required') return ''
    if (s === 'cancelled') return 'info'
    return 'warning'
  }

  function sendOutcome(row: IntelliSopTaskReportRow) {
    return sopSendOutcomeLabelForReviewList(row)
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
    const nextQuery = { ...route.query, tab: 'tasks' as string }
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
      发送状态: sopSendOutcomeLabelForReviewList(row),
      是否逾期: sopOverdueStatusLabel(row),
      目标客户数: row.targetTotal,
      成功客户数: row.successCount,
      失败客户数: row.failCount,
      期次名称: formatTermNames(row),
      SOP模板: row.planName || row.templateName || '—',
      适用部门: formatPlanRowDeptDisplay(row),
      客户条件筛选: row.taskAudienceScope || '—',
      内容生成提醒时间: row.contentGenRemindAt || '—',
      计划发送时间: row.scheduledAt,
      审核时间: row.reviewedAt || '—',
      实际执行时间: row.endedAt || '—',
      取消发送时间: row.cancelledAt || '—',
      更新时间: row.updatedAt || '—',
      更新人: row.updater || '—'
    }))
    exportSopReportSheet(`执行报表-任务明细-${sopExportStamp()}.xlsx`, rows, '任务明细')
    ElMessage.success('已导出 Excel')
  }

  function applyQueryFilters() {
    filters.termName = String(route.query.termName || '').trim()
    filters.templateName = String(route.query.templateName || '').trim()
    filters.deptNames = splitDeptNames(String(route.query.dept || '').trim())
  }

  function goRecipients(row: IntelliSopTaskReportRow) {
    const runIds = row.runIds?.length ? row.runIds : [row.id]
    router.push({
      path: `/intelligent-sop/plans/detail/${row.planId}/task/${runIds[0]}`,
      query: { from: 'report', runIds: runIds.join(',') }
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
    () => [route.query.termName, route.query.templateName, route.query.dept, route.query.tab],
    () => {
      if (String(route.query.tab || '') !== 'tasks' && route.query.tab != null) return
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
</style>
