<template>
  <div class="crm-list-page plan-detail">
    <ElPageHeader @back="goBack">
      <template #content>执行情况</template>
    </ElPageHeader>

    <div v-if="plan" class="summary-row">
      <div class="stat-card">
        <div class="k">执行状态</div>
        <ElTag :type="phaseTagType(plan.instancePhase)">
          {{ phaseLabel(plan.instancePhase) }}
        </ElTag>
      </div>
      <div class="stat-card">
        <div class="k">已完成/总任务</div>
        <div class="v">{{ completedTasks }}/{{ plan.totalTasks }}</div>
      </div>
      <div class="stat-card">
        <div class="k">目标总数</div>
        <div class="v">{{ plan.targetTotal }}</div>
      </div>
      <div class="stat-card">
        <div class="k">触达成功</div>
        <div class="v success">{{ plan.successCount }}</div>
      </div>
      <div class="stat-card">
        <div class="k">触达失败</div>
        <div class="v danger">{{ plan.failCount }}</div>
      </div>
      <div class="stat-card">
        <div class="k">已失效</div>
        <div class="v expired">{{ plan.expiredCount ?? 0 }}</div>
      </div>
      <div class="stat-card">
        <div class="k">取消任务数</div>
        <div class="v">{{ plan.cancelledTaskCount ?? 0 }}</div>
      </div>
    </div>

    <ElCard shadow="never" class="table-card">
      <template #header>子任务发送统计</template>
      <ElForm :inline="true" class="filter-form mb8">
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
        <ElFormItem>
          <ElButton @click="resetTaskFilters">重置</ElButton>
        </ElFormItem>
      </ElForm>
      <ElTable :data="pagedList" height="480">
        <ElTableColumn label="任务日期" width="112">
          <template #default="{ row }">{{ taskDate(row) }}</template>
        </ElTableColumn>
        <ElTableColumn prop="taskName" label="任务名称" min-width="140" show-overflow-tooltip />
        <ElTableColumn label="审核状态" width="96">
          <template #default="{ row }">{{ confirmLabel(row.contentConfirmStatus) }}</template>
        </ElTableColumn>
        <ElTableColumn label="发送状态" width="96">
          <template #default="{ row }">{{ sopSendOutcomeListLabel(row) }}</template>
        </ElTableColumn>
        <ElTableColumn label="生成时归属期" width="160" show-overflow-tooltip>
          <template #default="{ row }">
            <span :class="{ muted: !row.lockedTermName }">{{ row.lockedTermName || '—' }}</span>
          </template>
        </ElTableColumn>
        <ElTableColumn prop="targetTotal" label="目标客户数" width="100" align="center" />
        <ElTableColumn prop="successCount" label="成功客户数" width="100" align="center" />
        <ElTableColumn prop="failCount" label="失败客户数" width="100" align="center" />
        <ElTableColumn label="已失效客户数" width="110" align="center">
          <template #default="{ row }">
            <span :class="{ muted: !row.expiredCount }">{{ row.expiredCount ?? 0 }}</span>
          </template>
        </ElTableColumn>
        <ElTableColumn label="已取消客户数" width="110" align="center">
          <template #default="{ row }">
            <span :class="{ muted: !row.cancelledCount }">{{ row.cancelledCount ?? 0 }}</span>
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
        <ElTableColumn label="操作" width="100" fixed="right" class-name="op-col-nowrap">
          <template #default="{ row }">
            <ElButton link type="primary" @click="goRecipients(row.id)">明细</ElButton>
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
      :readonly="true"
      :contents="contentPieces"
      :allow-download="false"
    />
  </div>
</template>

<script setup lang="ts">
  defineOptions({ name: 'IntelligentSopPlanDetailPane' })

  import { computed, onMounted, reactive, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { fetchIntelliSopPlanDetail } from '@/api/intelligent-sop'
  import type {
    IntelliSopPlanInstance,
    IntelliSopPlanTaskRun,
    SopContentConfirmStatus,
    SopInstancePhase,
    SopSendContentPiece
  } from '@/types/intelligent-sop'
  import {
    SOP_CONTENT_CONFIRM_STATUS_LABEL,
    SOP_INSTANCE_PHASE_LABEL
  } from '@/types/intelligent-sop'
  import {
    SOP_LIST_SEND_OUTCOME_LABEL,
    sopSendOutcomeMatchesListFilter,
    sopSendOutcomeListLabel,
    type SopListSendOutcome
  } from '@/utils/intelligent-sop-send-outcome'
  import { useClientPagination } from './composables/use-client-pagination'
  import SendContentDialog from './components/SendContentDialog.vue'
  import SopTextEllipsis from './components/SopTextEllipsis.vue'

  const route = useRoute()
  const router = useRouter()
  const plan = ref<IntelliSopPlanInstance | null>(null)
  const taskRuns = ref<IntelliSopPlanTaskRun[]>([])
  const contentVisible = ref(false)
  const contentPieces = ref<SopSendContentPiece[]>([])
  const filters = reactive({
    taskDateRange: null as [string, string] | null,
    sendStatus: '' as '' | SopListSendOutcome
  })

  const completedTasks = computed(() => taskRuns.value.filter((r) => r.endedAt !== '—').length)

  const filteredTaskRuns = computed(() =>
    taskRuns.value.filter((row) => {
      if (filters.taskDateRange?.length === 2) {
        const [from, to] = filters.taskDateRange
        const day = row.serviceDate || row.scheduledAt.slice(0, 10)
        if (day < from || day > to) return false
      }
      if (filters.sendStatus && !sopSendOutcomeMatchesListFilter(row, filters.sendStatus))
        return false
      return true
    })
  )

  const { page, pageSize, total, pagedList, onSizeChange } = useClientPagination(filteredTaskRuns)

  function phaseLabel(phase: SopInstancePhase) {
    return SOP_INSTANCE_PHASE_LABEL[phase]
  }

  function phaseTagType(phase: SopInstancePhase) {
    if (phase === 'disabled') return 'info'
    if (phase === 'not_started') return 'info'
    if (phase === 'in_progress') return 'warning'
    return 'success'
  }

  function taskDate(row: IntelliSopPlanTaskRun) {
    return row.serviceDate || row.scheduledAt.slice(0, 10)
  }

  function confirmLabel(status?: SopContentConfirmStatus) {
    return status ? SOP_CONTENT_CONFIRM_STATUS_LABEL[status] : '—'
  }

  function openSendContent(row: IntelliSopPlanTaskRun) {
    contentPieces.value = (row.sendContents || []).map((item) => ({ ...item }))
    contentVisible.value = true
  }

  function resetTaskFilters() {
    filters.taskDateRange = null
    filters.sendStatus = ''
  }

  function goBack() {
    router.push({ path: '/intelligent-sop/report', query: { tab: 'overview' } })
  }

  function goRecipients(taskRunId: string) {
    const planId = String(route.params.id)
    router.push(`/intelligent-sop/plans/detail/${planId}/task/${taskRunId}`)
  }

  async function load() {
    const id = String(route.params.id)
    const res = await fetchIntelliSopPlanDetail(id)
    plan.value = res.data.plan
    const audience = res.data.plan.audienceRule || '—'
    taskRuns.value = res.data.taskRuns.map((run) => ({
      ...run,
      taskAudienceScope: run.taskAudienceScope || audience
    }))
  }

  onMounted(load)
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .plan-detail {
    overflow: auto;
  }

  .summary-row {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 12px;
    margin: 12px 0;
  }

  .stat-card {
    background: var(--el-bg-color-overlay);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 10px;
    padding: 12px 14px;
    min-width: 0;

    .k {
      font-size: 12px;
      color: var(--el-text-color-secondary);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .v {
      margin-top: 6px;
      font-size: 20px;
      font-weight: 600;

      &.success {
        color: var(--el-color-success);
      }

      &.danger {
        color: var(--el-color-danger);
      }

      &.expired {
        color: var(--el-color-info);
      }
    }
  }

  .danger {
    color: var(--el-color-danger);
  }

  .muted {
    color: var(--el-text-color-placeholder);
  }

  .mb8 {
    margin-bottom: 8px;
  }
</style>
