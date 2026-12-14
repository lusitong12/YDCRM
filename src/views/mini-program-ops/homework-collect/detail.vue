<template>
  <div v-loading="loading" class="crm-list-page collect-detail">
    <ElCard class="breadcrumb-card" shadow="never">
      <div class="breadcrumb-content">
        <ElButton text @click="handleBack">
          <ElIcon><ArrowLeft /></ElIcon>
          返回批改台
        </ElButton>
        <span class="divider">|</span>
        <span class="page-info">{{ pageTitle }}</span>
        <ElTag v-if="task" size="small" :type="taskStatusTagType(task.status)" class="task-status-tag">
          {{ TASK_STATUS_LABEL[task.status] }}
        </ElTag>
      </div>
      <button
        v-if="task && criteriaSummary"
        type="button"
        class="criteria-inline"
        @click="criteriaVisible = true"
      >
        <span class="criteria-inline__label">本次作业要求</span>
        <span class="criteria-inline__text">{{ criteriaSummary }}</span>
        <ElIcon class="criteria-inline__icon"><ArrowRight /></ElIcon>
      </button>
    </ElCard>

    <ElDialog v-model="criteriaVisible" title="本次作业要求" width="560px">
      <HomeworkCriteriaPanel
        v-if="task"
        :kind="task.kind"
        :strategy-names="task.strategyNames"
        :pass-return-threshold="task.passReturnThreshold"
        :reward-enabled="task.rewardEnabled"
        :reward-threshold="task.rewardThreshold"
        :review-mode="task.reviewMode"
        :reward-dispatch-mode="task.rewardDispatchMode"
        :publish-contents="task.publishContents"
        :correct-answers="task.correctAnswers"
        :wecom-text="task.wecomText"
        :survey-channel="task.surveyChannel"
        :external-survey-id="task.externalSurveyId"
        :external-survey-name="task.externalSurveyName"
        :show-title="false"
        size="small"
      />
    </ElDialog>

    <ElCard shadow="never" class="filter-card">
      <ElForm :model="query" class="filter-form-content" label-width="100px">
        <ElFormItem v-if="isWecomTask" label="客户">
          <ElInput
            v-model="query.customerKeyword"
            clearable
            placeholder="请输入客户ID/昵称/姓名查询"
            class="customer-keyword-input customer-keyword-input--full"
          />
        </ElFormItem>
        <ElFormItem v-else label="客户">
          <ElInput
            v-model="query.customerKeyword"
            clearable
            placeholder="请输入关键词"
            class="customer-keyword-input"
          >
            <template #prepend>
              <ElSelect v-model="query.customerKeywordType" class="keyword-type-select">
                <ElOption label="客户ID" value="customerId" />
                <ElOption label="姓名/昵称" value="nameNickname" />
              </ElSelect>
            </template>
          </ElInput>
        </ElFormItem>
        <ElFormItem label="客户操作状态">
          <ElSelect v-model="query.actionStatus" clearable placeholder="请选择客户操作状态">
            <ElOption
              v-for="(label, value) in COLLECT_ACTION_LABEL"
              :key="value"
              :label="label"
              :value="value"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="批改结果">
          <ElSelect v-model="query.reviewStatus" clearable placeholder="请选择批改结果">
            <ElOption
              v-for="(label, value) in COLLECT_REVIEW_FILTER_LABEL"
              :key="value"
              :label="label"
              :value="value"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem v-if="task?.rewardEnabled" label="奖励状态">
          <ElSelect v-model="query.rewardStatus" clearable placeholder="请选择奖励状态">
            <ElOption
              v-for="(label, value) in COLLECT_REWARD_STATUS_FILTER_LABEL"
              :key="value"
              :label="label"
              :value="value"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="服务部门">
          <ElSelect
            v-model="query.serviceDeptName"
            clearable
            filterable
            placeholder="请选择服务部门"
          >
            <ElOption v-for="item in serviceDeptOptions" :key="item" :label="item" :value="item" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="服务销售人员">
          <ElSelect
            v-model="query.serviceSalesName"
            clearable
            filterable
            placeholder="请选择服务销售姓名"
          >
            <ElOption
              v-for="item in serviceSalesOptions"
              :key="item"
              :label="item"
              :value="item"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem v-if="task?.kind === 'strategy'" label="收益" class="return-range-item">
          <div class="return-range">
            <ElInputNumber
              v-model="query.returnMin"
              :controls="false"
              :min="0"
              placeholder="下限"
            />
            <span class="return-sep">~</span>
            <ElInputNumber
              v-model="query.returnMax"
              :controls="false"
              :min="0"
              placeholder="上限"
            />
            <span class="return-unit">%</span>
          </div>
        </ElFormItem>
        <ElFormItem label=" ">
          <div class="filter-buttons">
            <ElButton type="primary" :icon="Search" @click="handleSearch">查询</ElButton>
            <ElButton @click="handleReset">重置</ElButton>
            <ElButton
              v-if="canSend"
              type="success"
              :disabled="!sendableSelectedIds.length"
              @click="onBatchSend"
            >
              发送作业
            </ElButton>
            <ElButton
              v-if="canReviewTask"
              type="primary"
              :disabled="!reviewSelectedIds.length"
              @click="openReview([...reviewSelectedIds])"
            >
              批改
            </ElButton>
          </div>
        </ElFormItem>
      </ElForm>
    </ElCard>

    <ElCard shadow="never" class="table-card">
      <div class="table-toolbar">
        <ElButton
          v-if="isSurveyExternalTask"
          type="primary"
          link
          @click="goSurveyStats"
        >
          选项分布分析
        </ElButton>
        <ElButton :icon="Download" :loading="exporting" @click="handleExport">导出</ElButton>
      </div>
      <div class="table-container">
        <ElTable
          :data="list"
          height="100%"
          style="width: 100%"
          @selection-change="onSelectionChange"
        >
          <ElTableColumn
            v-if="canSend || canReviewTask"
            type="selection"
            width="48"
            :selectable="rowSelectable"
          />
          <ElTableColumn type="index" label="序号" width="60" :index="tableIndex" />
          <ElTableColumn label="客户姓名" min-width="100">
            <template #default="{ row }">{{ formatCollectCustomerName(row) }}</template>
          </ElTableColumn>
          <ElTableColumn label="客户昵称" min-width="100">
            <template #default="{ row }">{{ formatCollectCustomerNickname(row) }}</template>
          </ElTableColumn>
          <ElTableColumn label="客户操作状态" min-width="120">
            <template #default="{ row }">
              <ElPopover placement="top" width="300" trigger="hover" :disabled="!actionTimeline(row).length">
                <template #reference>
                  <ElTag size="small" :type="actionTagType(row)" class="action-tag">
                    {{ COLLECT_ACTION_LABEL[collectActionStatus(row)] }}
                  </ElTag>
                </template>
                <div class="action-timeline">
                  <div
                    v-for="(item, index) in actionTimeline(row)"
                    :key="`${item.label}-${item.time}-${index}`"
                    class="action-timeline__item"
                  >
                    <span class="action-timeline__label">{{ item.label }}</span>
                    <span class="action-timeline__time">{{ item.time }}</span>
                    <div v-if="item.detail" class="action-timeline__detail">{{ item.detail }}</div>
                  </div>
                </div>
              </ElPopover>
            </template>
          </ElTableColumn>
          <ElTableColumn label="操作时间" min-width="170">
            <template #default="{ row }">{{ collectLatestCustomerActionTime(row) }}</template>
          </ElTableColumn>
          <ElTableColumn v-if="isWecomTask" label="客户回答" min-width="90">
            <template #default="{ row }">{{ row.customerAnswer || '—' }}</template>
          </ElTableColumn>
          <ElTableColumn v-if="isSurveyExternalTask" label="问卷回收" min-width="100">
            <template #default="{ row }">
              <ElTag size="small" :type="row.submitTime ? 'success' : 'info'">
                {{ row.submitTime ? '已回收' : '未回收' }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn label="批改结果" min-width="100">
            <template #default="{ row }">
              <ElTag size="small" :type="verdictTagType(row)">
                {{ formatCollectVerdict(row) }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn label="批改时间" min-width="170">
            <template #default="{ row }">{{ row.reviewTime || '—' }}</template>
          </ElTableColumn>
          <ElTableColumn
            v-if="isStrategyTask"
            prop="totalReturn"
            label="策略累计收益"
            min-width="130"
          />
          <ElTableColumn v-if="task?.rewardEnabled" label="奖励达标" min-width="100">
            <template #default="{ row }">{{ rewardReachText(row) }}</template>
          </ElTableColumn>
          <ElTableColumn v-if="task?.rewardEnabled" label="奖励状态" min-width="100">
            <template #default="{ row }">
              <ElTag size="small" :type="rewardStatusTagType(row)">
                {{ rewardStatusText(row) }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn v-if="task?.rewardEnabled" label="奖励内容" min-width="160">
            <template #default="{ row }">
              <template v-if="listRewardFiles(row).length">
                <a
                  v-for="file in listRewardFiles(row)"
                  :key="file.name"
                  class="reward-link"
                  href="javascript:void(0)"
                >
                  {{ file.name }}
                </a>
              </template>
              <span v-else>—</span>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="serviceDeptName" label="服务部门" min-width="120">
            <template #default="{ row }">{{ row.serviceDeptName || '—' }}</template>
          </ElTableColumn>
          <ElTableColumn prop="serviceSalesName" label="服务销售人员" min-width="120">
            <template #default="{ row }">{{ row.serviceSalesName || '—' }}</template>
          </ElTableColumn>
          <ElTableColumn label="操作" min-width="220" fixed="right">
            <template #default="{ row }">
              <ElButton link type="primary" @click="openDetail(row)">查看提交</ElButton>
              <ElButton
                v-if="canSend && canResendCollect(row)"
                link
                type="success"
                @click="onSend(row)"
              >
                发送作业
              </ElButton>
              <ElButton
                v-if="canReviewTask && canReview(row)"
                link
                type="primary"
                @click="openReview([row.id])"
              >
                批改
              </ElButton>
            </template>
          </ElTableColumn>
        </ElTable>
      </div>
      <div class="pagination-container">
        <ElPagination
          v-model:current-page="query.page"
          v-model:page-size="query.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="loadList"
          @current-change="loadList"
        />
      </div>
    </ElCard>

    <ElDialog v-model="detailVisible" title="提交详情" width="620px">
      <template v-if="current">
        <ElDescriptions :column="1" border>
        <ElDescriptionsItem label="客户ID">{{ current.studentId }}</ElDescriptionsItem>
        <ElDescriptionsItem label="客户姓名">
          {{ formatCollectCustomerName(current) }}
        </ElDescriptionsItem>
        <ElDescriptionsItem label="客户昵称">
          {{ formatCollectCustomerNickname(current) }}
        </ElDescriptionsItem>
        <ElDescriptionsItem label="服务销售人员">
          {{ current.serviceSalesName || '—' }}
        </ElDescriptionsItem>
        <ElDescriptionsItem label="服务部门">
          {{ current.serviceDeptName || '—' }}
        </ElDescriptionsItem>
        <ElDescriptionsItem v-if="current.kind === 'strategy'" label="来源平台">
          {{ formatCollectSourcePlatform(current) }}
        </ElDescriptionsItem>
        <ElDescriptionsItem v-if="current.kind === 'strategy'" label="客户回测策略">
          {{ current.strategyName || '—' }}
        </ElDescriptionsItem>
        <ElDescriptionsItem v-if="current.kind === 'strategy'" label="所选策略因子">
          {{ current.strategyFactors || '—' }}
        </ElDescriptionsItem>
        <ElDescriptionsItem v-if="current.kind === 'strategy'" label="策略累计收益">
          {{ current.totalReturn || '—' }}
        </ElDescriptionsItem>
        <ElDescriptionsItem
          v-if="current.submitTime && task?.rewardEnabled"
          label="奖励达标"
        >
          {{ rewardReachText(current) }}
        </ElDescriptionsItem>
        <ElDescriptionsItem v-if="task?.rewardEnabled && (current.submitTime || current.reviewTime)" label="奖励状态">
          {{ rewardStatusText(current) }}
        </ElDescriptionsItem>
        <ElDescriptionsItem
          v-if="task?.rewardEnabled && listRewardFiles(current).length"
          label="奖励内容"
        >
          <a
            v-for="file in listRewardFiles(current)"
            :key="file.name"
            class="reward-link"
            href="javascript:void(0)"
          >
            {{ file.name }}
          </a>
        </ElDescriptionsItem>
        <template v-if="current.kind === 'survey' && current.surveyAnswers?.length">
          <ElDescriptionsItem label="回收答卷">
            <SurveyAnswerPreview :answers="current.surveyAnswers" />
          </ElDescriptionsItem>
        </template>
        <ElDescriptionsItem
          v-if="current.kind === 'wecom' && current.submitTime"
          label="客户回答"
        >
          {{ current.customerAnswer || '—' }}
        </ElDescriptionsItem>
        <ElDescriptionsItem
          v-if="current.kind === 'wecom' && current.submitTime"
          label="答题匹配"
        >
          {{ formatCollectAnswerMatch(current) }}
        </ElDescriptionsItem>
        <ElDescriptionsItem v-if="current.kind === 'wecom' && current.wecomReply" label="企微原文">
          {{ current.wecomReply }}
        </ElDescriptionsItem>
        <ElDescriptionsItem label="发送时间">{{ current.wecomSentTime || '—' }}</ElDescriptionsItem>
        <ElDescriptionsItem v-if="current.kind !== 'wecom'" label="打开时间">
          {{ current.openTime || '—' }}
        </ElDescriptionsItem>
        <ElDescriptionsItem label="提交时间">{{ current.submitTime || '—' }}</ElDescriptionsItem>
        <ElDescriptionsItem label="批改时间">
          {{ current.reviewTime || '—' }}
        </ElDescriptionsItem>
        <ElDescriptionsItem v-if="current.submitTime || current.reviewTime" label="批改结果">
          {{ formatCollectVerdict(current) }}
        </ElDescriptionsItem>
        <template v-if="current.reviewTime">
          <ElDescriptionsItem label="发给客户消息">
            {{ current.replyMessage || current.rejectReason || '—' }}
          </ElDescriptionsItem>
          <ElDescriptionsItem
            v-if="current.kind === 'strategy' && current.reviewPass === true"
            label="达标标记"
          >
            {{ current.reached ? '本次作业达标' : '本次作业未达标' }}
          </ElDescriptionsItem>
          <ElDescriptionsItem
            v-if="
              (current.kind === 'strategy' && current.reviewPass === true && current.reached) ||
              (current.kind === 'wecom' && current.reviewPass === true && current.rewardSent)
            "
            label="奖励"
          >
            <template v-if="detailRewardFiles(current).length">
              <a
                v-for="file in detailRewardFiles(current)"
                :key="file.name"
                class="reward-link"
                href="javascript:void(0)"
              >
                {{ file.name }}
              </a>
            </template>
            <span v-else>—</span>
          </ElDescriptionsItem>
          <ElDescriptionsItem v-if="current.reviewPass === false" label="重新发布">
            {{ current.republished ? '是' : '否' }}
          </ElDescriptionsItem>
        </template>
      </ElDescriptions>
      </template>
    </ElDialog>

    <CollectReviewDialog
      v-model="reviewVisible"
      :ids="reviewIds"
      :preview-rows="reviewPreviewRows"
      :task-kind="task?.kind"
      :reward-enabled="task?.rewardEnabled"
      :reward-dispatch-mode="task?.rewardDispatchMode"
      :review-mode="task?.reviewMode"
      :pass-return-threshold="task?.passReturnThreshold"
      :reward-threshold="task?.rewardThreshold"
      :rule-reward-files="task?.rewardFiles || []"
      :saving="reviewSaving"
      @submit="onReviewSubmit"
    />
  </div>
</template>

<script setup lang="ts">
  import { ArrowLeft, ArrowRight, Download, Search } from '@element-plus/icons-vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { computed, onMounted, reactive, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import {
    batchReviewHomeworkCollect,
    batchSendHomeworkCollect,
    exportHomeworkCollectList,
    fetchHomeworkCollectList,
    fetchHomeworkTask,
    reviewHomeworkCollect,
    sendHomeworkCollect
  } from '@/api/mini-program-ops'
  import {
    COLLECT_ACTION_LABEL,
    COLLECT_REVIEW_FILTER_LABEL,
    COLLECT_REWARD_STATUS_FILTER_LABEL,
    TASK_STATUS_LABEL,
    type CollectActionStatus,
    type CollectReviewFilter,
    type CollectRewardStatusFilter,
    canResendCollect,
    collectActionStatus,
    collectCustomerActionTimelineForKind,
    collectLatestCustomerActionTime,
    formatCollectAnswerMatch,
    formatCollectCustomerName,
    formatCollectCustomerNickname,
    formatCollectRewardReachStatus,
    formatCollectVerdict,
    formatCollectRewardStatus,
    collectRewardStatusTagType,
    getCollectCorrectAnswers,
    formatCollectSourcePlatform,
    formatHomeworkCriteriaSummary,
    type CollectQuery,
    type CollectRow,
    type HomeworkContentFile,
    type HomeworkTask,
    type TaskStatus
  } from '@/types/mini-program-ops'
  import { downloadCollectCsv } from './collect-export'
  import CollectReviewDialog from '../components/CollectReviewDialog.vue'
  import HomeworkCriteriaPanel from '../components/HomeworkCriteriaPanel.vue'
  import SurveyAnswerPreview from '../components/SurveyAnswerPreview.vue'
  import { isExternalSurveyTask } from '@/types/mini-program-ops-format'

  defineOptions({ name: 'TeachingOpsHomeworkCollectDetail' })

  const route = useRoute()
  const router = useRouter()
  const loading = ref(false)
  const exporting = ref(false)
  const task = ref<HomeworkTask | null>(null)
  const list = ref<CollectRow[]>([])
  const total = ref(0)
  const detailVisible = ref(false)
  const criteriaVisible = ref(false)
  const current = ref<CollectRow | null>(null)
  const reviewVisible = ref(false)
  const reviewSaving = ref(false)
  const reviewIds = ref<number[]>([])
  const taskId = computed(() => Number(route.params.taskId))
  const isWecomTask = computed(() => task.value?.kind === 'wecom')
  const isStrategyTask = computed(() => task.value?.kind === 'strategy')
  const isSurveyExternalTask = computed(() =>
    isExternalSurveyTask(task.value?.kind, task.value?.surveyChannel)
  )

  function goSurveyStats() {
    if (!taskId.value) return
    router.push(`/teaching-ops/homework-analytics/survey/${taskId.value}`)
  }

  const SERVICE_DEPT_OPTIONS = ['业务一部', '销售运营部', '综合部']

  const query = reactive({
    page: 1,
    pageSize: 10,
    customerKeywordType: 'nameNickname' as 'customerId' | 'nameNickname' | 'all',
    customerKeyword: '',
    serviceDeptName: '',
    serviceSalesName: '',
    actionStatus: '' as CollectActionStatus | '',
    reviewStatus: '' as CollectReviewFilter,
    rewardStatus: '' as CollectRewardStatusFilter,
    returnMin: undefined as number | undefined,
    returnMax: undefined as number | undefined
  })

  const serviceDeptOptions = computed(() => {
    const set = new Set(SERVICE_DEPT_OPTIONS)
    list.value.forEach((row) => {
      if (row.serviceDeptName) set.add(row.serviceDeptName)
    })
    return [...set]
  })

  const serviceSalesOptions = computed(() => {
    const set = new Set<string>()
    list.value.forEach((row) => {
      if (row.serviceSalesName) set.add(row.serviceSalesName)
    })
    return [...set]
  })

  /** 进行中：可发送作业 */
  const canSend = computed(() => task.value?.status === 'published')
  /** 仅进行中的作业可批改；已截止不可批改 */
  const canReviewTask = computed(() => task.value?.status === 'published')

  const selectedRows = ref<CollectRow[]>([])
  const sendableSelectedIds = computed(() =>
    selectedRows.value.filter((row) => canResendCollect(row)).map((row) => row.id)
  )
  const reviewSelectedIds = computed(() =>
    selectedRows.value.filter((row) => canReview(row)).map((row) => row.id)
  )
  const reviewPreviewRows = computed(() =>
    list.value.filter((row) => reviewIds.value.includes(row.id))
  )

  const pageTitle = computed(() => {
    if (!task.value) return '—'
    const t = task.value
    if (t.scopeMode === 'term_type' && t.termType) return `${t.termType}-${t.lessonName}`
    const term = t.termName || t.termNames?.join('、') || '—'
    return `${term}-${t.lessonName}`
  })

  const criteriaSummary = computed(() => {
    if (!task.value) return ''
    const t = task.value
    return formatHomeworkCriteriaSummary({
      kind: t.kind,
      strategyNames: t.strategyNames,
      passReturnThreshold: t.passReturnThreshold,
      rewardEnabled: t.rewardEnabled,
      rewardThreshold: t.rewardThreshold,
      reviewMode: t.reviewMode,
      rewardDispatchMode: t.rewardDispatchMode,
      publishContents: t.publishContents,
      correctAnswers: t.correctAnswers,
      wecomText: t.wecomText
    })
  })

  function effectiveRewardThreshold(row: CollectRow) {
    return row.snapshotRewardThreshold ?? task.value?.rewardThreshold
  }

  function rowCorrectAnswers(row: CollectRow) {
    return getCollectCorrectAnswers(row, task.value ?? undefined)
  }

  function rewardReachText(row: CollectRow) {
    return formatCollectRewardReachStatus(
      row,
      effectiveRewardThreshold(row),
      rowCorrectAnswers(row)
    )
  }

  function rewardStatusText(row: CollectRow) {
    return formatCollectRewardStatus(
      row,
      task.value?.rewardEnabled,
      effectiveRewardThreshold(row),
      rowCorrectAnswers(row)
    )
  }

  function tableIndex(index: number) {
    return (query.page - 1) * query.pageSize + index + 1
  }

  function taskStatusTagType(status: TaskStatus) {
    if (status === 'closed') return 'info'
    if (status === 'published') return 'success'
    return 'info'
  }

  function verdictTagType(row: CollectRow) {
    const verdict = formatCollectVerdict(row)
    if (verdict === '正确') return 'success'
    if (verdict === '不正确' || verdict === '已逾期') return 'danger'
    if (verdict === '待批改') return 'warning'
    return 'info'
  }

  function rewardStatusTagType(row: CollectRow) {
    return collectRewardStatusTagType(
      row,
      task.value?.rewardEnabled,
      effectiveRewardThreshold(row),
      rowCorrectAnswers(row)
    )
  }

  function actionTagType(row: CollectRow) {
    const status = collectActionStatus(row)
    if (status === 'completed') return 'warning'
    if (status === 'unsent') return 'info'
    if (status === 'opened') return 'primary'
    return 'primary'
  }

  function actionTimeline(row: CollectRow) {
    return collectCustomerActionTimelineForKind(row)
  }

  function canReview(row: CollectRow) {
    return row.status === 'submitted' || row.status === 'rejected'
  }

  function rowSelectable(row: CollectRow) {
    return canResendCollect(row) || canReview(row)
  }

  function handleBack() {
    router.back()
  }

  function openDetail(row: CollectRow) {
    current.value = row
    detailVisible.value = true
  }

  function onSelectionChange(rows: CollectRow[]) {
    selectedRows.value = rows
  }

  function openReview(ids: number[]) {
    if (!ids.length) {
      ElMessage.warning('请选择要批改的记录')
      return
    }
    reviewIds.value = ids
    reviewVisible.value = true
  }

  function listRewardFiles(row: CollectRow) {
    if (row.rewardFiles?.length) return row.rewardFiles
    if (row.rewardSent && row.replyFiles?.length) return row.replyFiles
    return []
  }

  function detailRewardFiles(row: CollectRow) {
    return listRewardFiles(row)
  }

  async function onSend(row: CollectRow) {
    try {
      await ElMessageBox.confirm(
        `确认向「${formatCollectCustomerName(row)}」发送作业？将按策略发布内容自动下发。`,
        '发送作业',
        { type: 'info' }
      )
      await sendHomeworkCollect(row.id)
      ElMessage.success('已发送作业')
      loadList()
    } catch (error: unknown) {
      if (error === 'cancel' || error === 'close') return
      ElMessage.error(error instanceof Error ? error.message : '发送失败')
    }
  }

  async function onBatchSend() {
    if (!sendableSelectedIds.value.length) {
      ElMessage.warning('请选择可发送的记录（客户未提交前）')
      return
    }
    try {
      await ElMessageBox.confirm(
        `确认向已选 ${sendableSelectedIds.value.length} 名客户发送作业？将按策略发布内容自动下发。`,
        '发送作业',
        { type: 'info' }
      )
      await batchSendHomeworkCollect(sendableSelectedIds.value)
      ElMessage.success('已发送作业')
      selectedRows.value = []
      loadList()
    } catch (error: unknown) {
      if (error === 'cancel' || error === 'close') return
      ElMessage.error(error instanceof Error ? error.message : '发送失败')
    }
  }

  async function onReviewSubmit(payload: {
    pass: boolean
    message?: string
    rewardFiles?: HomeworkContentFile[]
    republish?: boolean
  }) {
    reviewSaving.value = true
    try {
      const ids = reviewIds.value
      const extras = payload.pass
        ? { rewardFiles: payload.rewardFiles }
        : { republish: !!payload.republish }
      if (ids.length === 1) {
        await reviewHomeworkCollect(ids[0], payload.pass, payload.message, undefined, undefined, extras)
      } else {
        await batchReviewHomeworkCollect(
          ids,
          payload.pass,
          payload.message,
          undefined,
          undefined,
          extras
        )
      }
      const tip = payload.pass
        ? payload.rewardFiles?.length
          ? '已批改为正确并附带奖励素材'
          : '已批改为正确'
        : payload.republish
          ? '已批改为不正确，作业已重新发布'
          : '已批改为不正确，已发送消息给客户'
      ElMessage.success(tip)
      reviewVisible.value = false
      selectedRows.value = []
      loadList()
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '操作失败')
    } finally {
      reviewSaving.value = false
    }
  }

  function buildQueryParams(): CollectQuery {
    const keyword = query.customerKeyword.trim()
    const keywordType = isWecomTask.value
      ? keyword
        ? 'all'
        : ''
      : keyword
        ? query.customerKeywordType
        : ''
    return {
      page: query.page,
      pageSize: query.pageSize,
      taskId: taskId.value,
      customerKeywordType: keywordType,
      customerKeyword: keyword,
      serviceDeptName: query.serviceDeptName || '',
      serviceSalesName: query.serviceSalesName || '',
      actionStatus: query.actionStatus,
      reviewStatus: query.reviewStatus,
      rewardStatus: query.rewardStatus,
      returnMin: query.returnMin ?? '',
      returnMax: query.returnMax ?? ''
    }
  }

  function handleSearch() {
    query.page = 1
    loadList()
  }

  function handleReset() {
    query.page = 1
    query.customerKeywordType = isWecomTask.value ? 'all' : 'nameNickname'
    query.customerKeyword = ''
    query.serviceDeptName = ''
    query.serviceSalesName = ''
    query.actionStatus = ''
    query.reviewStatus = ''
    query.rewardStatus = ''
    query.returnMin = undefined
    query.returnMax = undefined
    loadList()
  }

  async function handleExport() {
    if (!taskId.value) return
    exporting.value = true
    try {
      const res = await exportHomeworkCollectList(buildQueryParams())
      const rows = res.data
      if (!rows.length) {
        ElMessage.warning('当前筛选无数据可导出')
        return
      }
      const title = task.value?.title || '作业明细'
      downloadCollectCsv(
        rows,
        `${title}-客户明细.csv`,
        task.value?.kind,
        task.value?.rewardThreshold,
        task.value?.passReturnThreshold,
        task.value?.rewardEnabled,
        task.value ?? undefined
      )
      ElMessage.success(`已导出 ${rows.length} 条`)
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '导出失败')
    } finally {
      exporting.value = false
    }
  }

  async function loadList() {
    if (!taskId.value) return
    loading.value = true
    try {
      const taskRes = await fetchHomeworkTask(taskId.value)
      task.value = taskRes.data
      if (taskRes.data.kind === 'wecom') {
        query.customerKeywordType = 'all'
      }
      const listRes = await fetchHomeworkCollectList(buildQueryParams())
      list.value = listRes.data.records
      total.value = listRes.data.total
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '加载失败')
    } finally {
      loading.value = false
    }
  }

  onMounted(loadList)
  watch(() => route.params.taskId, loadList)
</script>

<style scoped lang="scss">
  @use '@/styles/crm-list-page';

  .collect-detail {
    min-height: 0;

    .table-card {
      flex: 1;
      min-height: 0;
    }
  }

  .breadcrumb-card {
    flex-shrink: 0;
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;

    :deep(.el-card__body) {
      display: flex;
      flex-direction: column;
      gap: 8px;
      align-items: stretch;
      min-height: 60px;
      padding: 12px 20px;
    }
  }

  .breadcrumb-content {
    display: flex;
    gap: 12px;
    align-items: center;
    width: 100%;
    min-height: 36px;
  }

  .divider {
    color: var(--el-border-color);
  }

  .page-info {
    font-size: 15px;
    font-weight: 600;
  }

  .task-status-tag {
    flex-shrink: 0;
  }

  .criteria-inline {
    display: flex;
    gap: 8px;
    align-items: center;
    width: 100%;
    padding: 0;
    margin: 0;
    font: inherit;
    text-align: left;
    cursor: pointer;
    background: transparent;
    border: none;

    &:hover .criteria-inline__text,
    &:hover .criteria-inline__icon {
      color: var(--el-color-primary);
    }
  }

  .criteria-inline__label {
    flex-shrink: 0;
    font-size: 13px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }

  .criteria-inline__text {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    font-size: 13px;
    color: var(--el-text-color-secondary);
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .criteria-inline__icon {
    flex-shrink: 0;
    font-size: 14px;
    color: var(--el-text-color-secondary);
  }

  .action-tag {
    cursor: default;
  }

  .action-timeline {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .action-timeline__item {
    display: flex;
    flex-direction: column;
    gap: 2px;
    font-size: 12px;
    line-height: 1.4;
  }

  .action-timeline__label {
    color: var(--el-text-color-primary);
    font-weight: 600;
  }

  .action-timeline__time {
    color: var(--el-text-color-secondary);
  }

  .action-timeline__detail {
    color: var(--el-text-color-regular);
    word-break: break-all;
  }

  .customer-keyword-input {
    width: 280px;

    :deep(.keyword-type-select) {
      width: 115px;
    }

    &--full {
      width: 100%;
      max-width: 360px;
    }
  }

  .table-toolbar {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 12px;
  }

  .return-range-item {
    :deep(.el-form-item__content) {
      flex: none !important;
      width: auto !important;
    }
  }

  .reward-link {
    display: block;
    color: var(--el-color-primary);
    text-decoration: none;
    line-height: 1.8;

    &:hover {
      text-decoration: underline;
    }
  }

  .detail-section-title {
    font-size: 14px;
    font-weight: 600;
    margin-bottom: 8px;
    color: var(--el-text-color-primary);
  }

  .return-range {
    display: inline-flex;
    align-items: center;
    gap: 8px;

    .el-input-number {
      width: 100px;
    }

    .return-sep,
    .return-unit {
      color: var(--el-text-color-secondary);
      white-space: nowrap;
    }
  }
</style>
