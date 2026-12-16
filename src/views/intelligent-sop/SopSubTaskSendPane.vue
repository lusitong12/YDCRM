<template>
  <div class="crm-list-page">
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
        <ElFormItem label="审核状态">
          <ElSelect
            v-model="filters.reviewStatus"
            clearable
            placeholder="全部"
            style="width: 120px"
          >
            <ElOption
              v-for="(label, value) in reviewStatusFilterOptions"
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
          <ElButton type="primary" @click="load">查询</ElButton>
          <ElButton @click="resetFilters">重置</ElButton>
        </ElFormItem>
      </ElForm>
    </ElCard>
    <ElCard shadow="never" class="table-card">
      <div class="table-toolbar">
        <ElButton type="danger" plain :disabled="!selected.length" @click="batchCancel">
          批量取消发送
        </ElButton>
        <ElButton :disabled="!filtered.length" @click="onExport">导出</ElButton>
        <span v-if="selected.length" class="picked">已选 {{ selected.length }} 条</span>
      </div>
      <ElTable
        v-loading="loading"
        :data="pagedList"
        height="100%"
        @selection-change="onSelectionChange"
      >
        <ElTableColumn type="selection" width="44" :selectable="canCancelRow" />
        <ElTableColumn prop="serviceDate" label="任务日期" width="112" />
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
        <ElTableColumn prop="templateName" label="SOP模板" min-width="140" show-overflow-tooltip />
        <ElTableColumn label="适用部门" min-width="160" show-overflow-tooltip>
          <template #default="{ row }">{{
            formatDeptNamesDisplay(row.deptNameList || row.deptNames)
          }}</template>
        </ElTableColumn>
        <ElTableColumn label="客户条件筛选" min-width="140">
          <template #default="{ row }">
            <SopTextEllipsis :text="row.taskAudienceScope" :max-chars="10" />
          </template>
        </ElTableColumn>
        <ElTableColumn prop="contentGenRemindAt" label="内容生成提醒时间" width="168" />
        <ElTableColumn prop="scheduledAt" label="计划发送时间" width="168" />
        <ElTableColumn prop="reviewedAt" label="审核时间" width="168" />
        <ElTableColumn prop="executedAt" label="实际执行时间" width="168" />
        <ElTableColumn label="取消发送时间" width="168">
          <template #default="{ row }">{{ row.cancelledAt || '—' }}</template>
        </ElTableColumn>
        <ElTableColumn label="更新时间" width="168">
          <template #default="{ row }">{{ row.updatedAt || '—' }}</template>
        </ElTableColumn>
        <ElTableColumn label="更新人" width="100" show-overflow-tooltip>
          <template #default="{ row }">{{ row.updater || '—' }}</template>
        </ElTableColumn>
        <ElTableColumn label="更新部门" min-width="120" show-overflow-tooltip>
          <template #default="{ row }">{{ row.updaterDept || '—' }}</template>
        </ElTableColumn>
        <ElTableColumn label="操作" width="140" fixed="right">
          <template #default="{ row }">
            <ElButton
              v-if="sopReviewListStatus(row) !== 'cancelled'"
              link
              type="primary"
              @click="openContent(row)"
            >
              {{ sopReviewListStatus(row) === 'pending' ? '审核' : '查看' }}
            </ElButton>
            <ElButton link type="primary" @click="goRecipients(row)">客户明细</ElButton>
          </template>
        </ElTableColumn>
      </ElTable>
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
      :readonly="contentReadonly"
      :contents="contentPieces"
      :allow-download="false"
      @confirm="confirmReview"
    />
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted, reactive, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import {
    cancelIntelliSopSubTaskSend,
    fetchIntelliSopSubTaskSendList,
    saveIntelliSopSubTaskReview
  } from '@/api/intelligent-sop'
  import type { IntelliSopSubTaskSendRow, SopSendContentPiece } from '@/types/intelligent-sop'
  import { SOP_EXEC_DEPT_OPTIONS } from '@/constants/intelligent-sop-exec-depts'
  import { formatDeptNamesDisplay, matchesDeptFilter } from '@/utils/intelligent-sop-dept-filter'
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

  /** 待审核发送列表不含无需审核任务，筛选项同步去掉 */
  const reviewStatusFilterOptions = Object.fromEntries(
    Object.entries(SOP_REVIEW_LIST_STATUS_LABEL).filter(([value]) => value !== 'not_required')
  ) as Record<Exclude<SopReviewListStatus, 'not_required'>, string>
  import {
    ensureSendContentsWithMedia,
    normalizeSendContentPiece
  } from '@/utils/intelligent-sop-send-content'
  import { useCrmRuntimeNotifyStore } from '@/store/modules/crm-runtime-notify'
  import { exportSopReportSheet, sopExportStamp } from '@/utils/intelligent-sop-export-sheet'
  import { useClientPagination } from './composables/use-client-pagination'
  import SendContentDialog from './components/SendContentDialog.vue'
  import SopTextEllipsis from './components/SopTextEllipsis.vue'

  defineOptions({ name: 'SopSubTaskSendPane' })

  const router = useRouter()
  const crmNotifyStore = useCrmRuntimeNotifyStore()
  const AUDIT_NUDGE_KEY = 'crm-notify-content-audit-nudged'
  const loading = ref(false)
  const list = ref<IntelliSopSubTaskSendRow[]>([])
  const selected = ref<IntelliSopSubTaskSendRow[]>([])
  const contentVisible = ref(false)
  const contentReadonly = ref(false)
  const contentPieces = ref<SopSendContentPiece[]>([])
  const reviewingId = ref('')
  const filters = reactive({
    taskDateRange: null as [string, string] | null,
    termName: '',
    reviewStatus: '' as '' | SopReviewListStatus,
    sendStatus: '' as '' | SopSendOutcome,
    overdueStatus: '' as '' | SopOverdueStatus,
    deptNames: [] as string[]
  })

  const filtered = computed(() =>
    list.value.filter((row) => {
      if (row.contentConfirmStatus === 'not_required' && row.status !== 'cancelled') return false
      if (filters.taskDateRange?.length === 2) {
        const [from, to] = filters.taskDateRange
        const day = (row.serviceDate || row.scheduledAt).slice(0, 10)
        if (day < from || day > to) return false
      }
      if (filters.termName) {
        const kw = filters.termName.trim()
        const hit = termTipNames(row).some((name) => name.includes(kw))
        if (!hit) return false
      }
      if (filters.reviewStatus && sopReviewListStatus(row) !== filters.reviewStatus) return false
      if (filters.sendStatus && sopSendOutcomeForReviewList(row) !== filters.sendStatus)
        return false
      if (filters.overdueStatus && sopOverdueStatus(row) !== filters.overdueStatus) return false
      if (!matchesDeptFilter(row.deptNameList || row.deptNames, filters.deptNames)) return false
      return true
    })
  )

  const { page, pageSize, total, pagedList, onSizeChange } = useClientPagination(filtered)

  function termTipNames(row: IntelliSopSubTaskSendRow) {
    if (row.termNames?.length) return row.termNames.filter(Boolean)
    if (row.termName) {
      return row.termName
        .split(/[、,，]/)
        .map((s) => s.trim())
        .filter(Boolean)
    }
    return [] as string[]
  }

  function formatTermNames(row: IntelliSopSubTaskSendRow) {
    const names = termTipNames(row)
    if (!names.length) return '—'
    if (names.length <= 2) return names.join('、')
    return `${names.slice(0, 2).join('、')} 等${names.length}个`
  }

  function reviewTagType(row: IntelliSopSubTaskSendRow) {
    const s = sopReviewListStatus(row)
    if (s === 'reviewed') return 'success'
    if (s === 'not_required') return ''
    if (s === 'cancelled') return 'info'
    return 'warning'
  }

  function sendOutcome(row: IntelliSopSubTaskSendRow) {
    return sopSendOutcomeLabelForReviewList(row)
  }

  function canCancelRow(row: IntelliSopSubTaskSendRow) {
    if (row.status === 'cancelled') return false
    const outcome = sopSendOutcomeForReviewList(row)
    return outcome === 'unsent'
  }

  function onSelectionChange(rows: IntelliSopSubTaskSendRow[]) {
    selected.value = rows
  }

  function resetFilters() {
    filters.taskDateRange = null
    filters.termName = ''
    filters.reviewStatus = ''
    filters.sendStatus = ''
    filters.overdueStatus = ''
    filters.deptNames = []
  }

  async function load() {
    loading.value = true
    try {
      const res = await fetchIntelliSopSubTaskSendList()
      list.value = res.data
      selected.value = []
      nudgePendingAuditOnce(res.data || [])
    } finally {
      loading.value = false
    }
  }

  /** 进入待审核发送且存在待办时，会话内弹一次 CRM 右下角提醒 */
  function nudgePendingAuditOnce(rows: IntelliSopSubTaskSendRow[]) {
    if (sessionStorage.getItem(AUDIT_NUDGE_KEY) === '1') return
    const pending = rows.find((r) => sopReviewListStatus(r) === 'pending')
    if (!pending) return
    sessionStorage.setItem(AUDIT_NUDGE_KEY, '1')
    crmNotifyStore.push({
      kind: 'content_audit',
      body: `今天 「${pending.taskName || 'SOP任务'}」待审核发送内容，请尽快完成内容审核，避免延误触达。`,
      metaLines: [
        pending.termName ? `期次：${pending.termName}` : `任务ID：${pending.id}`,
        '审核状态：待审核'
      ],
      detailPath: '/intelligent-sop/review-send'
    })
  }

  function openContent(row: IntelliSopSubTaskSendRow) {
    reviewingId.value = row.id
    /** 非待审核：操作「查看」，只读发送内容 */
    contentReadonly.value = sopReviewListStatus(row) !== 'pending'
    const raw = row.sendContents || []
    /** 仅「查看」补齐图/视频/文件演示；审核可写不注入样例，避免确认写回 */
    contentPieces.value = contentReadonly.value
      ? ensureSendContentsWithMedia(raw)
      : raw.map((item) => normalizeSendContentPiece({ ...item }))
    contentVisible.value = true
  }

  async function confirmReview(contents: SopSendContentPiece[]) {
    const row = list.value.find((item) => item.id === reviewingId.value)
    if (!row) return
    try {
      const res = await saveIntelliSopSubTaskReview(row.id, contents)
      row.sendContents = res.data.sendContents?.length
        ? res.data.sendContents.map((item) => ({ ...item }))
        : contents.map((item) => ({ ...item }))
      contentVisible.value = false
      ElMessage.success('已审核，本任务下所有期次已一并确认')
      await load()
    } catch (error) {
      ElMessage.error(error instanceof Error ? error.message : '审核失败')
    }
  }

  async function doCancel(ids: string[]) {
    if (!ids.length) return
    try {
      await ElMessageBox.confirm(
        `确定取消 ${ids.length} 条未发送任务？取消后不可恢复发送。`,
        '取消发送',
        { type: 'warning', confirmButtonText: '取消发送', cancelButtonText: '返回' }
      )
    } catch {
      return
    }
    try {
      const res = await cancelIntelliSopSubTaskSend(ids)
      ElMessage.success(`已取消 ${res.data.cancelled} 条`)
      await load()
    } catch (error) {
      ElMessage.error(error instanceof Error ? error.message : '取消失败')
    }
  }

  function batchCancel() {
    const ids = selected.value.filter(canCancelRow).map((r) => r.id)
    if (!ids.length) {
      ElMessage.warning('请选择可取消的未发送任务')
      return
    }
    void doCancel(ids)
  }

  function goRecipients(row: IntelliSopSubTaskSendRow) {
    const planId = row.planIds?.[0] || row.planId
    const runIds = row.runIds?.length ? row.runIds : [row.id]
    const taskRunId = runIds[0]
    router.push({
      path: `/intelligent-sop/plans/detail/${planId}/task/${taskRunId}`,
      query: {
        from: 'execution',
        runIds: runIds.join(',')
      }
    })
  }

  function onExport() {
    if (!filtered.value.length) {
      ElMessage.warning('暂无数据可导出')
      return
    }
    const rows = filtered.value.map((row) => ({
      任务日期: row.serviceDate || '',
      任务名称: row.taskName || '',
      审核状态: sopReviewListStatusLabel(row),
      发送状态: sopSendOutcomeLabelForReviewList(row),
      是否逾期: sopOverdueStatusLabel(row),
      目标客户数: row.targetTotal ?? '',
      成功客户数: row.successCount ?? '',
      失败客户数: row.failCount ?? '',
      期次名称: formatTermNames(row),
      SOP模板: row.templateName || '',
      适用部门: formatDeptNamesDisplay(row.deptNameList || row.deptNames),
      计划发送时间: row.scheduledAt || '',
      审核时间: row.reviewedAt || '',
      实际执行时间: row.executedAt || '',
      更新人: row.updater || '',
      更新部门: row.updaterDept || ''
    }))
    exportSopReportSheet(`待审核发布-${sopExportStamp()}.xlsx`, rows, '待审核发布')
    ElMessage.success('已导出 Excel')
  }

  defineExpose({ load })

  onMounted(load)
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .filter-card {
    margin-bottom: 12px;
  }

  .table-toolbar {
    display: flex;
    gap: 12px;
    align-items: center;
    margin-bottom: 10px;
  }

  .picked {
    font-size: 13px;
    color: var(--el-text-color-secondary);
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
