<template>
  <!-- 销售数据中心 · 新购看板：筛选置顶 → 一眼决策 → 业绩主表 + 过程模块 + 进线 -->
  <div v-loading="loading" class="crm-list-page np-dashboard-page">
    <ElScrollbar class="page-scroll">
      <div class="scroll-inner">
        <BoardFilters
          :model="filterForm"
          :terms="termOptions"
          :channels="channelOptions"
          :centers="centerOptions"
          :depts="deptOptions"
          :groups="groupOptions"
          :teams="teamOptions"
          :staffs="staffOptions"
          :dimension="salesDimension"
          :channel-enabled="channelFilterEnabled"
          @update:dimension="onSalesDimension"
          @patch="onFilterPatch"
          @search="handleSearch"
          @reset="handleReset"
        />
        <BoardLeaderInsight
          v-if="!statsPrototype"
          :items="leaderInsightItems"
          :weak-hint="leaderWeakHint"
        />
        <DimensionStats v-model:dimension="salesDimension" :filter="appliedFilter" />
        <NewPurchaseWikiModules v-if="!statsPrototype" :data="wikiData" />
        <NewPurchaseAuxSection v-if="!statsPrototype" :data="wikiData" />

        <InboundModule
          v-if="!statsPrototype && hasInboundPeriod"
          :overview="board.overview"
          :rows="board.wecomRows"
          :period-options="inboundPeriodOptions"
          :period-id="inboundFilter.periodId"
          :receive-status="inboundFilter.receiveStatus"
          @reload="onInboundReload"
        />
        <ElEmpty v-else-if="!statsPrototype" description="暂无进线中期次，进线模块缺省" />
      </div>
    </ElScrollbar>

    <NpDrillLayer ref="drillRef" @star="openStar" />
    <BehaviorStarDrawer v-model="starOpen" :customer-id="starCustomerId" />
  </div>
</template>

<script setup lang="ts">
  import { ElMessage } from 'element-plus'
  import dayjs from 'dayjs'
  import { computed, onMounted, provide, reactive, ref } from 'vue'
  import { useRoute } from 'vue-router'
  import { fetchDimensionStatOptions } from '@/api/new-purchase-dimension-stats'
  import {
    fetchNpbBoard,
    fetchNpbDefaultPeriodId,
    fetchNpbPeriodOptions
  } from '@/api/new-purchase-board'
  import type { NpbBoardData, NpbPeriodOption, ReceiveStatus } from '@/types/new-purchase-board'
  import type {
    DimensionCenterItem,
    DimensionDeptItem,
    DimensionDictItem,
    DimensionGroupItem,
    DimensionStaffItem,
    DimensionTeamItem,
    DimensionTermItem,
    PageStatFilter,
    SalesDimension
  } from '@/types/new-purchase-dimension-stats'
  import { applyInboundScope } from '@/views/sales-data-center/new-purchase-dashboard/board-scope'
  import BoardFilters from '@/views/sales-data-center/new-purchase-dashboard/components/BoardFilters.vue'
  import DimensionStats from '@/views/sales-data-center/new-purchase-dashboard/components/DimensionStats.vue'
  import InboundModule from '@/views/sales-data-center/components/InboundModule.vue'
  import BoardLeaderInsight from '@/views/sales-data-center/components/BoardLeaderInsight.vue'
  import { listNpLiveCommentsMock } from '@/mock/new-purchase-drill'
  import { getNpWikiModulesMock } from '@/mock/new-purchase-wiki-modules'
  import type { NpWikiModulesData } from '@/types/new-purchase-wiki-modules'
  import BehaviorStarDrawer from '@/views/sales-data-center/components/BehaviorStarDrawer.vue'
  import { exportSheet } from '@/views/sales-data-center/retransfer-dashboard/export-sheet'
  import { NP_DASHBOARD_CTX } from './composables/np-dashboard-context'
  import NpDrillLayer from './NpDrillLayer.vue'
  import NewPurchaseAuxSection from './NewPurchaseAuxSection.vue'
  import NewPurchaseWikiModules from './NewPurchaseWikiModules.vue'

  const wikiData = ref<NpWikiModulesData>(getNpWikiModulesMock())
  const drillRef = ref<InstanceType<typeof NpDrillLayer> | null>(null)
  const starOpen = ref(false)
  const starCustomerId = ref('')

  defineOptions({ name: 'SalesDataCenterNewPurchaseDashboard' })

  const leaderInsightItems = [
    { label: '本月业绩', value: '¥286万', sub: '环比 +8.2%' },
    { label: '综合开发率', value: '19.6%', sub: '目标 22%', alert: true },
    { label: 'R 值', value: '1.94', sub: '新购口径' },
    { label: '库存开发率', value: '17.2%', sub: '弱于新资源', alert: true }
  ]
  const leaderWeakHint = '建议：优先盯库存列开发率与售卖期弱节次（16:00/19:00 订单）；人均拨打低于部门均值时做日清。'

  const route = useRoute()
  /** 原型截图：仅展示筛选 + 业绩指标（?prototype=stats） */
  const statsPrototype = computed(() => route.query.prototype === 'stats')

  const inboundLoading = ref(false)
  const optionsLoading = ref(false)
  const loading = computed(() => optionsLoading.value || inboundLoading.value)
  const hasInboundPeriod = ref(false)
  const termOptions = ref<DimensionTermItem[]>([])
  const channelOptions = ref<DimensionDictItem[]>([])
  const inboundPeriodOptions = ref<NpbPeriodOption[]>([])
  const centerOptions = ref<DimensionCenterItem[]>([])
  const deptOptions = ref<DimensionDeptItem[]>([])
  const groupOptions = ref<DimensionGroupItem[]>([])
  const teamOptions = ref<DimensionTeamItem[]>([])
  const staffOptions = ref<DimensionStaffItem[]>([])
  const defaultPeriodId = ref('')
  const salesDimension = ref<SalesDimension>('staff')

  function monthToDateRange(ym: string): { startDate: string; endDate: string } {
    const [y, m] = ym.split('-').map(Number)
    const mm = String(m).padStart(2, '0')
    const lastDay = new Date(y, m, 0).getDate()
    return {
      startDate: `${y}-${mm}-01`,
      endDate: `${y}-${mm}-${String(lastDay).padStart(2, '0')}`
    }
  }

  const defaultMonth = dayjs().format('YYYY-MM')
  const defaultMonthRange = monthToDateRange(defaultMonth)

  const filterForm = reactive<PageStatFilter>({
    queryScope: 'by_date_range',
    centerId: null,
    deptId: null,
    groupId: null,
    teamId: null,
    staffId: null,
    termId: null,
    statMonth: defaultMonth,
    startDate: defaultMonthRange.startDate,
    endDate: defaultMonthRange.endDate,
    statCaliber: 'overall',
    showChannelDimension: false,
    distinguishTerm: false,
    termStatus: null
  })

  const channelFilterEnabled = computed(() => true)
  const appliedFilter = ref<PageStatFilter>({ ...filterForm })

  const scopeEcho = computed(() => {
    const f = appliedFilter.value
    const mode = f.queryScope === 'by_term' ? '按期次统计' : '按月份统计'
    const month = f.statMonth ? `月份 ${f.statMonth}` : ''
    const termName = f.termId
      ? termOptions.value.find((item) => item.id === f.termId)?.name
      : ''
    const termPart = termName ? `期次 ${termName}` : ''
    const centerName = f.centerId
      ? centerOptions.value.find((item) => item.id === f.centerId)?.name
      : ''
    const centerPart = centerName ? `中心 ${centerName}` : ''
    const deptName = f.deptId
      ? deptOptions.value.find((item) => item.id === f.deptId)?.name
      : ''
    const deptPart = deptName ? `部门 ${deptName}` : ''
    const rangePart =
      f.startDate && f.endDate ? `时间 ${f.startDate} ~ ${f.endDate}` : ''
    const staffName = f.staffId
      ? staffOptions.value.find((item) => item.id === f.staffId)?.name
      : ''
    const staffPart = staffName ? `员工 ${staffName}` : ''
    const dimMap: Record<SalesDimension, string> = {
      center: '中心',
      dept: '部门',
      group: '组',
      team: '小组',
      staff: '员工'
    }
    return [
      mode,
      month,
      termPart,
      rangePart,
      centerPart,
      deptPart,
      staffPart,
      `看数 ${dimMap[salesDimension.value]}`
    ]
      .filter(Boolean)
      .join(' · ')
  })

  function openStar(customerId: string) {
    starCustomerId.value = customerId
    starOpen.value = true
  }

  provide(NP_DASHBOARD_CTX, {
    appliedFilter,
    salesDimension,
    scopeEcho,
    openPeakMinute: (row) => drillRef.value?.openPeak(row),
    openConvertDrill: (payload) => drillRef.value?.openConvert(payload.segment, payload.stepLabel),
    openCoreLockDetail: (date) => drillRef.value?.openCoreLock(date),
    exportLiveComments: ({ term, lesson }) => {
      const rows = listNpLiveCommentsMock(term, lesson).map((item) => ({
        班次: item.term,
        开课日期: item.courseDate,
        直播时间: item.liveTime,
        课次: item.lesson,
        讲师: item.lecturer,
        归属业务员: item.staff,
        用户昵称: item.nickname,
        评论内容: item.content
      }))
      exportSheet(`新购直播评论-${term}-${lesson}.xlsx`, rows)
      ElMessage.success('已导出直播评论（Wiki 16159694 表头）')
    },
    openBehaviorStar: openStar,
    openRankDaily: (staffName, metricLabel) => drillRef.value?.openRankDaily(staffName, metricLabel)
  })

  const inboundFilter = reactive<{
    periodId: string
    receiveStatus: ReceiveStatus | ''
  }>({
    periodId: '',
    receiveStatus: ''
  })

  const emptyBoard = (): NpbBoardData => ({
    overview: {
      receiveStatus: '',
      showReceiveStatus: false,
      inboundTimeRange: '',
      inboundStatus: '',
      inboundStartTime: '',
      inboundEndTime: '',
      actualCount: 0,
      targetCount: 0,
      progressPercent: 0
    },
    wecomRows: [],
    metrics: {
      deleteCount: 0,
      deleteRate: 0,
      bubbleCount: 0,
      bubbleRate: 0,
      addCount: 0,
      addRate: 0,
      notAddCount: 0
    },
    ranks: {
      deleteRate: {
        avg: 0,
        totalCount: 0,
        unitLabel: '员工',
        currentName: '',
        currentRank: null,
        avgTip: '',
        list: []
      },
      bubbleRate: {
        avg: 0,
        totalCount: 0,
        unitLabel: '员工',
        currentName: '',
        currentRank: null,
        avgTip: '',
        list: []
      }
    },
    customers: []
  })

  const board = reactive<NpbBoardData>(emptyBoard())
  let inboundRequestId = 0

  function publishFilter() {
    appliedFilter.value = { ...filterForm }
  }

  function onSalesDimension(value: SalesDimension) {
    salesDimension.value = value
  }

  function onFilterPatch(partial: Partial<PageStatFilter>) {
    Object.assign(filterForm, partial)
    filterForm.distinguishTerm = filterForm.queryScope === 'by_term'
    if (filterForm.queryScope === 'by_term') {
      applyDefaultTermFilter()
    } else {
      filterForm.termId = null
    }
  }

  async function loadPageOptions() {
    optionsLoading.value = true
    try {
      const [statRes, inboundPeriodRes, defaultRes] = await Promise.all([
        fetchDimensionStatOptions(),
        fetchNpbPeriodOptions(),
        fetchNpbDefaultPeriodId()
      ])
      termOptions.value = statRes.data.terms
      channelOptions.value = statRes.data.channels
      centerOptions.value = statRes.data.centers
      deptOptions.value = statRes.data.depts
      groupOptions.value = statRes.data.groups
      teamOptions.value = statRes.data.teams
      staffOptions.value = statRes.data.staffs
      inboundPeriodOptions.value = inboundPeriodRes.data
      defaultPeriodId.value = defaultRes.data
      inboundFilter.periodId = defaultRes.data
      hasInboundPeriod.value = Boolean(defaultRes.data)
    } finally {
      optionsLoading.value = false
    }
  }

  async function loadInbound() {
    if (!inboundFilter.periodId) {
      hasInboundPeriod.value = false
      Object.assign(board, emptyBoard())
      return
    }
    const id = ++inboundRequestId
    inboundLoading.value = true
    try {
      const res = await fetchNpbBoard(
        {
          periodId: inboundFilter.periodId,
          deptId: '',
          salesId: '',
          receiveStatus: ''
        },
        'employee'
      )
      if (id !== inboundRequestId) return
      Object.assign(
        board,
        applyInboundScope(
          res.data,
          staffOptions.value,
          deptOptions.value,
          appliedFilter.value,
          inboundFilter.periodId,
          inboundFilter.receiveStatus
        )
      )
      hasInboundPeriod.value = true
    } catch (error: unknown) {
      if (id !== inboundRequestId) return
      ElMessage.error(error instanceof Error ? error.message : '进线数据加载失败')
    } finally {
      if (id === inboundRequestId) inboundLoading.value = false
    }
  }

  function onInboundReload(payload: { periodId: string; receiveStatus: ReceiveStatus | '' }) {
    inboundFilter.periodId = payload.periodId
    inboundFilter.receiveStatus = payload.receiveStatus
    loadInbound()
  }

  function handleSearch() {
    publishFilter()
    loadInbound()
    wikiData.value = getNpWikiModulesMock()
  }

  function handleReset() {
    const ym = dayjs().format('YYYY-MM')
    const range = monthToDateRange(ym)
    filterForm.queryScope = 'by_date_range'
    filterForm.centerId = null
    filterForm.deptId = null
    filterForm.groupId = null
    filterForm.teamId = null
    filterForm.staffId = null
    filterForm.termId = null
    filterForm.statMonth = ym
    filterForm.startDate = range.startDate
    filterForm.endDate = range.endDate
    filterForm.statCaliber = 'overall'
    filterForm.showChannelDimension = false
    filterForm.distinguishTerm = false
    filterForm.termStatus = null
    salesDimension.value = 'staff'
    handleSearch()
  }

  function termsMatchingFilter() {
    let list = termOptions.value
    if (filterForm.statMonth) {
      list = list.filter((item) => item.anchorMonth === filterForm.statMonth)
    }
    if (filterForm.termStatus) {
      list = list.filter((item) => item.courseStatus === filterForm.termStatus)
    }
    return list
  }

  function applyDefaultTermFilter() {
    if (filterForm.queryScope !== 'by_term') return
    const list = termsMatchingFilter()
    if (!filterForm.termId || !list.some((item) => item.id === filterForm.termId)) {
      filterForm.termId = list[0]?.id ?? null
    }
  }

  onMounted(async () => {
    try {
      await loadPageOptions()
      applyDefaultTermFilter()
      publishFilter()
      if (statsPrototype.value) return
      await loadInbound()
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '初始化失败')
    }
  })
</script>

<style scoped lang="scss">
  @use '@/styles/crm-list-page.scss';

  .np-dashboard-page {
    min-height: 0;
  }

  .page-scroll {
    flex: 1;
    min-height: 0;
  }

  .scroll-inner {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding-bottom: 20px;
  }
</style>