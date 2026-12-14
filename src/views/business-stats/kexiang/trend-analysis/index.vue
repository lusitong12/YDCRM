<template>
  <!-- 客响报表-整体趋势分析：运营/高层大盘 -->
  <div class="business-stats-page kexiang-trend-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="80px">
        <ElFormItem label="服务部门">
          <ElSelect v-model="filterForm.deptId" placeholder="全部" clearable>
            <ElOption
              v-for="item in deptOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="员工姓名">
          <ElInput
            v-model="filterForm.employeeName"
            placeholder="模糊搜索"
            clearable
          />
        </ElFormItem>
        <ElFormItem label="期次名称">
          <ElSelect
            v-model="filterForm.periodName"
            placeholder="全部"
            filterable
            clearable
          >
            <ElOption v-for="item in periodOptions" :key="item" :label="item" :value="item" />
          </ElSelect>
        </ElFormItem>
        <div class="filter-time-inline">
          <span class="filter-time-label">时间</span>
          <div class="time-filter">
            <ElRadioGroup v-model="filterForm.timeType" @change="onTimeTypeChange">
              <ElRadioButton value="today">今日</ElRadioButton>
              <ElRadioButton value="7d">近7天</ElRadioButton>
              <ElRadioButton value="30d">近30天</ElRadioButton>
              <ElRadioButton value="custom">自定义</ElRadioButton>
            </ElRadioGroup>
            <ElDatePicker
              v-if="filterForm.timeType === 'custom'"
              v-model="filterForm.dateRange"
              type="daterange"
              value-format="YYYY-MM-DD"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              style="width: 260px"
            />
          </div>
        </div>
        <ElFormItem label=" ">
          <div class="filter-buttons">
            <ElButton type="primary" :icon="Search" @click="handleSearch">查询</ElButton>
            <ElButton @click="handleReset">重置</ElButton>
          </div>
        </ElFormItem>
      </ElForm>
    </ElCard>

    <MetricsCards :items="metricCards" :columns="4" />
    <div v-if="lastUpdateTime" class="update-tip">最近更新时间：{{ lastUpdateTime }}</div>

    <div class="charts-grid">
      <ElCard shadow="never" class="chart-card">
        <div class="chart-title">回复率 & 超时率趋势</div>
        <div ref="rateChartRef" class="chart-box" />
      </ElCard>
      <ElCard shadow="never" class="chart-card">
        <div class="chart-title">每日应回复数 vs 已回复数</div>
        <div ref="countChartRef" class="chart-box" />
      </ElCard>
      <ElCard shadow="never" class="chart-card">
        <div class="chart-title">
          超时分布
          <ElRadioGroup v-model="distDimension" size="small" @change="loadTimeoutDist">
            <ElRadioButton value="dept">部门</ElRadioButton>
            <ElRadioButton value="group">组</ElRadioButton>
            <ElRadioButton value="team">小组</ElRadioButton>
            <ElRadioButton value="employee">员工</ElRadioButton>
          </ElRadioGroup>
        </div>
        <div ref="distChartRef" class="chart-box" />
      </ElCard>
      <ElCard shadow="never" class="chart-card">
        <div class="chart-title">催办效果分析</div>
        <div ref="urgeChartRef" class="chart-box" />
      </ElCard>
    </div>

    <ElCard shadow="never" class="rank-card">
      <div class="rank-header">
        <span class="chart-title">排行榜 Top10</span>
        <ElRadioGroup v-model="rankDimension" @change="loadRanks">
          <ElRadioButton value="dept">部门</ElRadioButton>
          <ElRadioButton value="group">组</ElRadioButton>
          <ElRadioButton value="team">小组</ElRadioButton>
          <ElRadioButton value="employee">员工</ElRadioButton>
        </ElRadioGroup>
      </div>
      <div class="rank-body">
        <RankPanel ref="replyRankRef" title="回复率排名" :list="replyRankList" color="#409EFF" />
        <RankPanel
          ref="timeoutRankRef"
          title="超时率排名（越低越好）"
          :list="timeoutRankList"
          color="#F56C6C"
        />
      </div>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { Search } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
  import {
    fetchKexiangDeptOptions,
    fetchKexiangPeriodOptions,
    fetchRankList,
    fetchTimeoutDist,
    fetchTrendChart,
    fetchTrendMetrics,
    fetchUrgeEffect
  } from '@/api/kexiang-report'
  import type {
    EmployeeReplyMetrics,
    EmployeeStatDimension,
    KexiangDictItem,
    KexiangFilterQuery,
    RankItem,
    TimeoutDistItem,
    TrendPoint
  } from '@/types/kexiang-report'
  import {
    buildCountOption,
    buildDistOption,
    buildRateOption,
    buildUrgeOption,
    ensureChart
  } from './chart-options'
  import MetricsCards from '../components/MetricsCards.vue'
  import RankPanel from './RankPanel.vue'
  import { echarts } from '@/utils/echarts'

  defineOptions({ name: 'SalesDataCenterKexiangTrendAnalysis' })

  const deptOptions = ref<KexiangDictItem[]>([])
  const periodOptions = ref<string[]>([])
  const lastUpdateTime = ref('')
  const distDimension = ref<EmployeeStatDimension>('dept')
  const rankDimension = ref<EmployeeStatDimension>('employee')
  const replyRankList = ref<RankItem[]>([])
  const timeoutRankList = ref<RankItem[]>([])
  const replyRankRef = ref<{ resize: () => void } | null>(null)
  const timeoutRankRef = ref<{ resize: () => void } | null>(null)

  const rateChartRef = ref<HTMLDivElement>()
  const countChartRef = ref<HTMLDivElement>()
  const distChartRef = ref<HTMLDivElement>()
  const urgeChartRef = ref<HTMLDivElement>()

  let rateChart: echarts.ECharts | null = null
  let countChart: echarts.ECharts | null = null
  let distChart: echarts.ECharts | null = null
  let urgeChart: echarts.ECharts | null = null

  const metrics = reactive<EmployeeReplyMetrics>({
    totalResourceCount: 0,
    consultCustomerCount: 0,
    pendingCustomerCount: 0,
    timeoutCustomerCount: 0,
    timeoutRate: '0.0%',
    repliedCustomerCount: 0,
    replyRate: '0.0%',
    avgResponseDuration: '0分',
    noNeedReplyCount: 0,
    lastUpdateTime: '',
    timeoutEmployeeCount: 0,
    timeoutEmployeeRate: '0.0%',
    urgeRate: '0.0%'
  })

  const filterForm = reactive({
    deptId: '' as string,
    employeeName: '',
    periodName: '',
    timeType: 'today' as 'today' | '7d' | '30d' | 'custom',
    dateRange: [] as string[]
  })

  const metricCards = computed(() => [
    { label: '总资源数', value: metrics.totalResourceCount },
    { label: '咨询客户数', value: metrics.consultCustomerCount },
    { label: '待回复客户数', value: metrics.pendingCustomerCount },
    {
      label: '超时预警客户数',
      value: metrics.timeoutCustomerCount,
      sub: `超时率 ${metrics.timeoutRate}`
    },
    {
      label: '已回复客户数',
      value: metrics.repliedCustomerCount,
      sub: `回复率 ${metrics.replyRate}`
    },
    { label: '平均响应时长', value: metrics.avgResponseDuration },
    { label: '无需回复客户数', value: metrics.noNeedReplyCount },
    {
      label: '超时员工数',
      value: metrics.timeoutEmployeeCount,
      sub: `超时率 ${metrics.timeoutEmployeeRate}`
    },
    { label: '催办率', value: metrics.urgeRate }
  ])

  function formatDate(d: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  function getDateRange(): [string, string] {
    const today = new Date()
    const todayText = formatDate(today)
    if (filterForm.timeType === '7d') {
      const start = new Date(today)
      start.setDate(today.getDate() - 6)
      return [formatDate(start), todayText]
    }
    if (filterForm.timeType === '30d') {
      const start = new Date(today)
      start.setDate(today.getDate() - 29)
      return [formatDate(start), todayText]
    }
    if (filterForm.timeType === 'custom' && filterForm.dateRange?.length === 2) {
      return [filterForm.dateRange[0], filterForm.dateRange[1]]
    }
    return [todayText, todayText]
  }

  function buildQuery(): KexiangFilterQuery {
    const [dateStart, dateEnd] = getDateRange()
    return {
      deptId: filterForm.deptId || undefined,
      employeeName: filterForm.employeeName || undefined,
      periodName: filterForm.periodName || undefined,
      dateStart,
      dateEnd,
      timeType: filterForm.timeType
    }
  }

  function renderRateChart(points: TrendPoint[]) {
    rateChart = ensureChart(rateChartRef.value, rateChart)
    rateChart?.setOption(buildRateOption(points))
  }

  function renderCountChart(points: TrendPoint[]) {
    countChart = ensureChart(countChartRef.value, countChart)
    countChart?.setOption(buildCountOption(points))
  }

  function renderDistChart(list: TimeoutDistItem[]) {
    distChart = ensureChart(distChartRef.value, distChart)
    distChart?.setOption(buildDistOption(list))
  }

  function renderUrgeChart(before: number, after: number) {
    urgeChart = ensureChart(urgeChartRef.value, urgeChart)
    urgeChart?.setOption(buildUrgeOption(before, after))
  }

  async function loadMetrics() {
    try {
      const res = await fetchTrendMetrics(buildQuery())
      Object.assign(metrics, res.data)
      lastUpdateTime.value = res.data.lastUpdateTime
    } catch (error: any) {
      ElMessage.error(error.message || '指标加载失败')
    }
  }

  async function loadCharts() {
    try {
      const [trendRes, urgeRes] = await Promise.all([
        fetchTrendChart(buildQuery()),
        fetchUrgeEffect()
      ])
      await nextTick()
      renderRateChart(trendRes.data)
      renderCountChart(trendRes.data)
      const before = urgeRes.data.find((i) => i.name === '催办前')?.beforeRate || 0
      const after = urgeRes.data.find((i) => i.name === '催办后')?.afterRate || 0
      renderUrgeChart(before, after)
    } catch (error: any) {
      ElMessage.error(error.message || '图表加载失败')
    }
  }

  async function loadTimeoutDist() {
    try {
      const res = await fetchTimeoutDist({ ...buildQuery(), dimension: distDimension.value })
      await nextTick()
      renderDistChart(res.data)
    } catch (error: any) {
      ElMessage.error(error.message || '超时分布加载失败')
    }
  }

  async function loadRanks() {
    try {
      const [replyRes, timeoutRes] = await Promise.all([
        fetchRankList({ ...buildQuery(), dimension: rankDimension.value, rankType: 'reply' }),
        fetchRankList({ ...buildQuery(), dimension: rankDimension.value, rankType: 'timeout' })
      ])
      replyRankList.value = replyRes.data
      timeoutRankList.value = timeoutRes.data
    } catch (error: any) {
      ElMessage.error(error.message || '排行榜加载失败')
    }
  }

  async function refreshAll() {
    await loadMetrics()
    await loadCharts()
    await loadTimeoutDist()
    await loadRanks()
  }

  function handleSearch() {
    if (
      filterForm.timeType === 'custom' &&
      (!filterForm.dateRange || filterForm.dateRange.length < 2)
    ) {
      ElMessage.warning('请选择自定义时间范围')
      return
    }
    refreshAll()
  }

  function handleReset() {
    filterForm.deptId = ''
    filterForm.employeeName = ''
    filterForm.periodName = ''
    filterForm.timeType = 'today'
    filterForm.dateRange = []
    distDimension.value = 'dept'
    rankDimension.value = 'employee'
    refreshAll()
  }

  function onTimeTypeChange() {
    if (filterForm.timeType !== 'custom') filterForm.dateRange = []
  }

  function handleResize() {
    rateChart?.resize()
    countChart?.resize()
    distChart?.resize()
    urgeChart?.resize()
    replyRankRef.value?.resize()
    timeoutRankRef.value?.resize()
  }

  onMounted(async () => {
    try {
      const [deptRes, periodRes] = await Promise.all([
        fetchKexiangDeptOptions(),
        fetchKexiangPeriodOptions()
      ])
      deptOptions.value = deptRes.data
      periodOptions.value = periodRes.data
    } catch (error: any) {
      ElMessage.error(error.message || '字典加载失败')
    }
    await refreshAll()
    window.addEventListener('resize', handleResize)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('resize', handleResize)
    rateChart?.dispose()
    countChart?.dispose()
    distChart?.dispose()
    urgeChart?.dispose()
  })
</script>

<style lang="scss" scoped>
  @use '../../styles/page.scss';

  .kexiang-trend-page {
    overflow: auto;
  }

  .update-tip {
    margin-top: -8px;
    margin-bottom: 8px;
    text-align: right;
    font-size: 13px;
    color: var(--el-text-color-secondary);
  }

  .time-filter {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
  }

  .charts-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
    flex-shrink: 0;
  }

  .chart-card,
  .rank-card {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;
  }

  .chart-title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 15px;
    font-weight: 600;
    margin-bottom: 8px;
  }

  .chart-box {
    height: 260px;
  }

  .rank-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }

  .rank-body {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
  }
</style>
