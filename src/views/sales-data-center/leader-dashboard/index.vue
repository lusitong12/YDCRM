<template>
  <!-- 销售数据中心 · 领导销售看板（组织驾驶舱 + 例会数据 V2） -->
  <div v-loading="loading" class="crm-list-page leader-dashboard-page">
    <ElScrollbar class="page-scroll">
      <div class="scroll-inner">
        <DashboardRoleBar v-model="demoRole" mode="leader" @change="onDemoRoleChange" />
        <ElCard shadow="never" class="filter-card">
          <ElForm :model="filterForm" class="filter-form-content" label-width="70px">
            <ElFormItem label="组织维度">
              <ElRadioGroup v-model="filterForm.dimension" @change="onDimensionChange">
                <ElRadioButton value="dept">部门</ElRadioButton>
                <ElRadioButton value="group">组</ElRadioButton>
                <ElRadioButton value="team">小组</ElRadioButton>
                <ElRadioButton value="staff">员工</ElRadioButton>
              </ElRadioGroup>
            </ElFormItem>
            <ElFormItem label="部门">
              <ElSelect
                v-model="filterForm.deptId"
                clearable
                filterable
                placeholder="全部"
                @change="onDeptChange"
              >
                <ElOption
                  v-for="item in deptOptions"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
                />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="员工">
              <ElSelect
                v-model="filterForm.salesId"
                clearable
                filterable
                placeholder="全部"
              >
                <ElOption
                  v-for="item in salesOptions"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
                />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="期次">
              <ElSelect
                v-model="filterForm.termId"
                clearable
                filterable
                placeholder="全部（整体）"
              >
                <ElOption
                  v-for="item in termOptions"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
                />
              </ElSelect>
            </ElFormItem>
            <div class="filter-time-inline">
              <span class="filter-time-label">时间</span>
              <ElRadioGroup v-model="filterForm.period">
                <ElRadioButton value="today">今日</ElRadioButton>
                <ElRadioButton value="7d">近7天</ElRadioButton>
                <ElRadioButton value="14d">近14天</ElRadioButton>
              </ElRadioGroup>
            </div>
            <ElFormItem label=" ">
              <div class="filter-buttons">
                <ElButton type="primary" :icon="Search" @click="loadData">查询</ElButton>
                <ElButton @click="handleReset">重置</ElButton>
              </div>
            </ElFormItem>
          </ElForm>
          <div v-if="data" class="update-tip">
            数据更新时间：{{ data.updateTime }}
            （{{ filterForm.termId ? '当前期次' : '整体汇总' }}；进线请在模块内单独选期次）
          </div>
        </ElCard>

        <ElAlert
          v-if="noAccess"
          type="warning"
          show-icon
          :closable="false"
          title="当前账号无下级组织，无法查看领导仪表盘"
          description="将为您跳转新购销售看板。"
        />

        <template v-else-if="data">
          <!-- 1. 进线独立模块 -->
          <InboundModule
            v-if="hasInboundPeriod"
            :overview="inboundBoard.overview"
            :rows="inboundBoard.wecomRows"
            :period-options="inboundPeriodOptions"
            :period-id="inboundFilter.periodId"
            :receive-status="inboundFilter.receiveStatus"
            @reload="onInboundReload"
          />
          <ElEmpty v-else description="暂无进线中期次，进线模块缺省" />

          <!-- 2. 组织转化路径（不按班级维度） -->
          <KpiCards title="一眼看懂 · 组织业务地图" :items="data.heroKpis" />
          <div class="work-guidance">
            <span class="label">工作指导</span>
            {{ data.orgGuidance }}
          </div>
          <LeaderWeeklySection />
          <div class="two-col">
            <FunnelBoard :steps="data.funnel" @drill="onFunnelDrill" />
            <div class="stack">
              <StructureCards :structure="data.structure" :pool="data.poolStructure" />
            </div>
          </div>
          <KpiCards title="过程 / 质量指标" :items="data.moreKpis" dense />
          <PipelineBoard :stages="data.pipeline" :forecast="data.forecast" />
          <DashboardMetricRankBoard variant="leader" />
          <RankTables :top="data.rankTop" :bottom="data.rankBottom" @drill="onRankDrill" />

          <DetailCustomerTable
            title="待推进客户明细（组织）"
            :rows="data.detailCustomers"
            @open-star="openStar"
          />
          <FocusCustomers :rows="data.focusCustomers" @open-star="openStar" />
          <StrategyLinks />
        </template>
      </div>
    </ElScrollbar>

    <BehaviorStarDrawer v-model="starOpen" :customer-id="starCustomerId" />
  </div>
</template>

<script setup lang="ts">
  import { Search } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { onMounted, onUnmounted, reactive, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import {
    fetchNpbBoard,
    fetchNpbDefaultPeriodId,
    fetchNpbDeptOptions,
    fetchNpbPeriodOptions,
    fetchNpbSalesOptions
  } from '@/api/new-purchase-board'
  import { fetchDashboardPeriodOptions, fetchLeaderDashboard } from '@/api/sales-dashboard'
  import type {
    NpbBoardData,
    NpbDictItem,
    NpbPeriodOption,
    ReceiveStatus
  } from '@/types/new-purchase-board'
  import type {
    DashboardPeriod,
    DashboardPeriodOption,
    FunnelStep,
    LeaderDashboardData,
    OrgDimension,
    RankRow
  } from '@/types/sales-dashboard'
  import DashboardRoleBar from '@/views/sales-data-center/components/DashboardRoleBar.vue'
  import {
    applyLeaderRoleScope,
    suggestedLeaderRoute,
    type DashboardDemoRole
  } from '@/views/sales-data-center/composables/useDashboardRoleDemo'
  import BehaviorStarDrawer from '@/views/sales-data-center/components/BehaviorStarDrawer.vue'
  import DetailCustomerTable from '@/views/sales-data-center/components/DetailCustomerTable.vue'
  import InboundModule from '@/views/sales-data-center/components/InboundModule.vue'
  import KpiCards from '@/views/sales-data-center/personal-dashboard/components/KpiCards.vue'
  import FocusCustomers from './components/FocusCustomers.vue'
  import FunnelBoard from './components/FunnelBoard.vue'
  import PipelineBoard from './components/PipelineBoard.vue'
  import DashboardMetricRankBoard from '@/views/sales-data-center/components/DashboardMetricRankBoard.vue'
  import RankTables from './components/RankTables.vue'
  import StrategyLinks from './components/StrategyLinks.vue'
  import StructureCards from './components/StructureCards.vue'
  import LeaderWeeklySection from './LeaderWeeklySection.vue'

  defineOptions({ name: 'SalesDataCenterLeaderSalesBoard' })

  const router = useRouter()
  const loading = ref(false)
  const noAccess = ref(false)
  const data = ref<LeaderDashboardData | null>(null)
  const termOptions = ref<DashboardPeriodOption[]>([])
  const inboundPeriodOptions = ref<NpbPeriodOption[]>([])
  const deptOptions = ref<NpbDictItem[]>([])
  const salesOptions = ref<NpbDictItem[]>([])
  const starOpen = ref(false)
  const starCustomerId = ref('')
  const demoRole = ref<DashboardDemoRole>('manager')
  const hasInboundPeriod = ref(false)
  const defaultInboundPeriodId = ref('')
  let requestId = 0
  let inboundRequestId = 0
  let noAccessTimer: number | null = null

  const emptyInboundBoard = (): NpbBoardData => ({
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

  const inboundBoard = reactive<NpbBoardData>(emptyInboundBoard())
  const inboundFilter = reactive<{
    periodId: string
    receiveStatus: ReceiveStatus | ''
  }>({
    periodId: '',
    receiveStatus: ''
  })

  const filterForm = reactive<{
    period: DashboardPeriod
    deptId: string | null
    salesId: string | null
    termId: string | null
    dimension: OrgDimension
    orgId: string | null
  }>({
    period: 'today',
    deptId: null,
    salesId: null,
    termId: null,
    dimension: 'team',
    orgId: null
  })

  const nextDimension: Record<OrgDimension, OrgDimension | null> = {
    dept: 'group',
    group: 'team',
    team: 'staff',
    staff: null
  }

  async function loadSalesOptions() {
    const res = await fetchNpbSalesOptions(filterForm.deptId || undefined)
    salesOptions.value = res.data
  }

  async function onDeptFilterChange() {
    filterForm.salesId = null
    try {
      await loadSalesOptions()
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '员工选项加载失败')
    }
  }

  async function loadOptions() {
    const [termRes, inboundPeriodRes, defaultInbound, deptRes] = await Promise.all([
      fetchDashboardPeriodOptions(),
      fetchNpbPeriodOptions(),
      fetchNpbDefaultPeriodId(),
      fetchNpbDeptOptions()
    ])
    termOptions.value = termRes.data
    inboundPeriodOptions.value = inboundPeriodRes.data
    defaultInboundPeriodId.value = defaultInbound.data
    inboundFilter.periodId = defaultInbound.data
    hasInboundPeriod.value = Boolean(defaultInbound.data)
    deptOptions.value = deptRes.data
    await loadSalesOptions()
  }

  async function loadInbound() {
    if (!inboundFilter.periodId) {
      hasInboundPeriod.value = false
      Object.assign(inboundBoard, emptyInboundBoard())
      return
    }
    const id = ++inboundRequestId
    try {
      const res = await fetchNpbBoard(
        {
          periodId: inboundFilter.periodId,
          deptId: '',
          salesId: '',
          receiveStatus: inboundFilter.receiveStatus
        },
        'employee'
      )
      if (id !== inboundRequestId) return
      Object.assign(inboundBoard, res.data)
      hasInboundPeriod.value = true
    } catch (error: unknown) {
      if (id !== inboundRequestId) return
      Object.assign(inboundBoard, emptyInboundBoard())
      ElMessage.error(error instanceof Error ? error.message : '进线数据加载失败')
    }
  }

  function onInboundReload(payload: { periodId: string; receiveStatus: ReceiveStatus | '' }) {
    inboundFilter.periodId = payload.periodId
    inboundFilter.receiveStatus = payload.receiveStatus
    loadInbound()
  }

  async function loadData() {
    const id = ++requestId
    loading.value = true
    noAccess.value = false
    if (noAccessTimer) {
      clearTimeout(noAccessTimer)
      noAccessTimer = null
    }
    try {
      const res = await fetchLeaderDashboard({
        period: filterForm.period,
        termId: filterForm.termId,
        deptId: filterForm.deptId,
        salesId: filterForm.salesId,
        dimension: filterForm.dimension,
        orgId: filterForm.orgId
      })
      if (id !== requestId) return
      if (!res.data.hasSubordinates) {
        noAccess.value = true
        data.value = null
        noAccessTimer = window.setTimeout(() => {
          router.replace('/sales-data-center/new-purchase-dashboard')
        }, 1200)
        return
      }
      data.value = res.data
      await loadInbound()
    } catch (error: unknown) {
      if (id !== requestId) return
      ElMessage.error(error instanceof Error ? error.message : '加载失败')
    } finally {
      if (id === requestId) loading.value = false
    }
  }

  function handleReset() {
    filterForm.period = 'today'
    filterForm.deptId = null
    filterForm.salesId = null
    filterForm.termId = null
    filterForm.dimension = 'team'
    filterForm.orgId = null
    demoRole.value = 'manager'
    applyLeaderRoleScope(demoRole.value, filterForm)
    loadSalesOptions()
    loadData()
  }

  async function onDemoRoleChange(role: DashboardDemoRole) {
    const allowed = applyLeaderRoleScope(role, filterForm)
    if (!allowed) {
      const path = suggestedLeaderRoute(role)
      if (path) router.push(path)
      return
    }
    await loadSalesOptions()
    loadData()
  }

  function onDimensionChange() {
    filterForm.orgId = null
  }

  function onDeptChange() {
    onDeptFilterChange()
  }

  function isSafeInternalPath(path: string) {
    return path.startsWith('/') && !path.startsWith('//') && !path.includes('://')
  }

  function pushInternal(link: string) {
    if (!isSafeInternalPath(link.split('?')[0] || '')) {
      ElMessage.warning('无效跳转地址')
      return
    }
    const [p, q] = link.split('?')
    if (!q) {
      router.push(p)
      return
    }
    const query: Record<string, string> = {}
    q.split('&').forEach((pair) => {
      const [k, v] = pair.split('=')
      if (k) query[k] = v || ''
    })
    router.push({ path: p, query })
  }

  function onFunnelDrill(step: FunnelStep) {
    if (!step.link) return
    pushInternal(step.link)
  }

  function onRankDrill(row: RankRow) {
    const next = nextDimension[filterForm.dimension]
    if (!next) {
      ElMessage.info('已到员工维度，可查看重点客户行为')
      return
    }
    filterForm.dimension = next
    filterForm.orgId = row.id
    loadData()
  }

  function openStar(customerId: string) {
    starCustomerId.value = customerId
    starOpen.value = true
  }

  onMounted(async () => {
    try {
      applyLeaderRoleScope(demoRole.value, filterForm)
      await loadOptions()
      await loadData()
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '初始化失败')
    }
  })

  onUnmounted(() => {
    if (noAccessTimer) {
      clearTimeout(noAccessTimer)
      noAccessTimer = null
    }
  })
</script>

<style scoped lang="scss">
  @use '@/styles/crm-list-page.scss';

  .leader-dashboard-page {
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

  .filter-card {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;

    :deep(.el-card__body) {
      padding: 12px 20px;
    }
  }

  .filter-form-content {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    align-items: center;

    :deep(.el-form-item) {
      margin-bottom: 0;
    }
  }

  .filter-buttons {
    .el-button:not(:first-child) {
      margin-left: 12px;
    }
  }

  .update-tip {
    margin-top: 8px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .work-guidance {
    padding: 8px 10px;
    border-radius: 8px;
    background: var(--el-fill-color-light);
    color: var(--el-text-color-regular);
    font-size: 12px;
    line-height: 1.5;

    .label {
      display: inline-block;
      margin-right: 8px;
      padding: 0 6px;
      border-radius: 4px;
      background: var(--el-color-primary);
      color: #fff;
      font-size: 11px;
      font-weight: 600;
    }
  }

  .two-col {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 16px;
    align-items: stretch;
  }

  .stack {
    min-width: 0;
    height: 100%;
  }

  @media (max-width: 1200px) {
    .two-col {
      grid-template-columns: 1fr;
    }
  }
</style>
