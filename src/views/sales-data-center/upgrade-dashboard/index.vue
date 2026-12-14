<template>
  <div v-loading="loading" class="crm-list-page upgrade-dashboard-page">
    <ElScrollbar class="page-scroll">
      <div class="scroll-inner">
        <UpgradeFilterBar
          :model="filter"
          :dimension="salesDimension"
          :centers="orgOptions.centers"
          :depts="orgOptions.depts"
          :groups="orgOptions.groups"
          :teams="orgOptions.teams"
          :staffs="orgOptions.staffs"
          @update:model="onFilterModel"
          @update:dimension="onSalesDimension"
          @search="handleSearch"
          @reset="handleReset"
        />
        <BoardLeaderInsight :items="board.insight" :weak-hint="board.weakHint" />
        <UpgradeDimensionStats v-model:dimension="salesDimension" :filter="appliedFilter" />
        <UpgradeClassOverview :rows="board.classes" />
        <UpgradePerfComplete :rows="board.perf" @orders="onOrders" />
        <UpgradeLessonMatrix
          :class-names="matrixClassNames"
          :grass="board.grassLessons"
          :concept="board.conceptLessons"
          :sell="board.sellLessons"
          :class-status="appliedFilter.classStatus"
          :focus-lesson-key="focusLessonKey"
          @drill="onLessonDrill"
        />
        <UpgradeConceptStreak :rows="board.streak" @streak="onStreakDrill" />
        <UpgradeRankSection
          :total="board.rankTotal"
          :by-star="board.rankByStar"
          :renew="board.rankRenew"
          :rank-staff-names="rankStaffNames"
          @rank-drill="onRankDrill"
        />
        <UpgradeExpertPanel :rows="board.wikiRows" :core-only="appliedFilter.coreOnly" />
      </div>
    </ElScrollbar>
    <UpgradeDrillLayer ref="drillRef" />
  </div>
</template>

<script setup lang="ts">
  import { ElMessage } from 'element-plus'
  import { computed, onMounted, ref } from 'vue'
  import { fetchDimensionStatOptions } from '@/api/new-purchase-dimension-stats'
  import { listScopedOrgNamesMock } from '@/mock/new-purchase-dimension-stats'
  import { fetchUpgradeBoard } from '@/api/upgrade-dashboard'
  import type {
    DimensionCenterItem,
    DimensionDeptItem,
    DimensionGroupItem,
    DimensionStaffItem,
    DimensionTeamItem,
    PageStatFilter,
    SalesDimension
  } from '@/types/new-purchase-dimension-stats'
  import type { UpgradeBoardFilter, UpgradeBoardPayload, UpgradeLessonCell } from '@/types/upgrade-dashboard'
  import BoardLeaderInsight from '@/views/sales-data-center/components/BoardLeaderInsight.vue'
  import UpgradeFilterBar from './components/UpgradeFilterBar.vue'
  import UpgradeDimensionStats from './components/UpgradeDimensionStats.vue'
  import UpgradeClassOverview from './components/UpgradeClassOverview.vue'
  import UpgradePerfComplete from './components/UpgradePerfComplete.vue'
  import UpgradeLessonMatrix from './components/UpgradeLessonMatrix.vue'
  import UpgradeConceptStreak from './components/UpgradeConceptStreak.vue'
  import UpgradeRankSection from './components/UpgradeRankSection.vue'
  import UpgradeExpertPanel from './components/UpgradeExpertPanel.vue'
  import UpgradeDrillLayer from './UpgradeDrillLayer.vue'

  defineOptions({ name: 'SalesDataCenterUpgradeDashboard' })

  const defaultFilter = (): UpgradeBoardFilter => ({
    roundTypes: ['三升六'],
    classNames: [],
    sellRangeStart: '2025-09-01',
    sellRangeEnd: '2025-09-10',
    classStatus: '售卖期',
    classRoles: [],
    coreOnly: true,
    centerId: null,
    deptId: null,
    groupId: null,
    teamId: null,
    staffId: null
  })

  const filter = ref<UpgradeBoardFilter>(defaultFilter())
  const appliedFilter = ref<UpgradeBoardFilter>(defaultFilter())
  const salesDimension = ref<SalesDimension>('dept')
  const board = ref<UpgradeBoardPayload>({
    insight: [],
    weakHint: '',
    classes: [],
    perf: [],
    grassLessons: [],
    conceptLessons: [],
    sellLessons: [],
    streak: [],
    rankTotal: [],
    rankByStar: [],
    rankRenew: [],
    wikiRows: []
  })
  const loading = ref(false)
  const focusLessonKey = ref<string | undefined>('售卖3')
  const drillRef = ref<InstanceType<typeof UpgradeDrillLayer>>()

  const orgOptions = ref<{
    centers: DimensionCenterItem[]
    depts: DimensionDeptItem[]
    groups: DimensionGroupItem[]
    teams: DimensionTeamItem[]
    staffs: DimensionStaffItem[]
  }>({
    centers: [],
    depts: [],
    groups: [],
    teams: [],
    staffs: []
  })

  const matrixClassNames = computed(() => {
    const fromFilter = appliedFilter.value.classNames
    if (fromFilter.length) return fromFilter
    return board.value.classes.map((c) => c.className)
  })

  function toPageStatFilter(f: UpgradeBoardFilter): PageStatFilter {
    return {
      queryScope: 'by_date_range',
      centerId: f.centerId,
      deptId: f.deptId,
      groupId: f.groupId,
      teamId: f.teamId,
      staffId: f.staffId,
      termId: null,
      statMonth: null,
      startDate: f.sellRangeStart,
      endDate: f.sellRangeEnd,
      statCaliber: 'overall',
      showChannelDimension: false,
      distinguishTerm: false,
      termStatus: null
    }
  }

  const rankStaffNames = computed(() => {
    const scoped = listScopedOrgNamesMock(toPageStatFilter(appliedFilter.value))
    return scoped.staff.length ? scoped.staff : undefined
  })

  function onFilterModel(next: UpgradeBoardFilter) {
    filter.value = next
  }

  function onSalesDimension(value: SalesDimension) {
    salesDimension.value = value
  }

  async function loadBoard() {
    loading.value = true
    try {
      const res = await fetchUpgradeBoard(appliedFilter.value)
      board.value = res.data
    } catch {
      ElMessage.error('看板数据加载失败，请稍后重试')
    } finally {
      loading.value = false
    }
  }

  function validateFilter(): boolean {
    const f = filter.value
    const hasClass = f.classNames.length > 0
    const hasRange = Boolean(f.sellRangeStart && f.sellRangeEnd)
    if (!hasClass && !hasRange) {
      ElMessage.warning('班次与售卖周期不能同时为空')
      return false
    }
    if (!f.roundTypes.length) {
      ElMessage.warning('请至少选择一种轮次类别')
      return false
    }
    return true
  }

  function handleSearch() {
    if (!validateFilter()) return
    appliedFilter.value = { ...filter.value }
    loadBoard()
  }

  function handleReset() {
    filter.value = defaultFilter()
    appliedFilter.value = defaultFilter()
    salesDimension.value = 'dept'
    loadBoard()
  }

  function onLessonDrill(payload: {
    type: 'watch' | 'customer'
    className: string
    cell: UpgradeLessonCell
    stage: 'grass' | 'concept' | 'sell'
  }) {
    if (payload.type === 'watch') drillRef.value?.openWatch(payload.className, payload.cell, payload.stage)
    else drillRef.value?.openCustomer(payload.className, payload.cell, payload.stage)
  }

  function onStreakDrill(label: string, _lessons: number, resourceType: string) {
    drillRef.value?.openStreak(label, resourceType)
  }

  function onRankDrill(staffName: string) {
    drillRef.value?.openRankDaily(staffName)
  }

  function onOrders() {
    ElMessage.info('订单管理路由待对接，请从业务菜单进入（原型占位）')
  }

  onMounted(async () => {
    try {
      const opt = await fetchDimensionStatOptions()
      orgOptions.value = {
        centers: opt.data.centers,
        depts: opt.data.depts,
        groups: opt.data.groups,
        teams: opt.data.teams,
        staffs: opt.data.staffs
      }
    } catch {
      ElMessage.warning('组织选项加载失败，筛选可能不完整')
    }
    appliedFilter.value = { ...filter.value }
    loadBoard()
  })
</script>

<style scoped lang="scss">
  @use '@/styles/crm-list-page.scss';

  .upgrade-dashboard-page {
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