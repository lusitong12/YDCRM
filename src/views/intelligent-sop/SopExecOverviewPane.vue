<template>
  <div class="overview">
    <ElForm :inline="true" class="filter-form">
      <ElFormItem label="统计日期">
        <ElRadioGroup v-model="preset" @change="onPresetChange">
          <ElRadioButton value="today">今日</ElRadioButton>
          <ElRadioButton value="yesterday">昨日</ElRadioButton>
          <ElRadioButton value="last7">近7天</ElRadioButton>
          <ElRadioButton value="month">月度</ElRadioButton>
        </ElRadioGroup>
      </ElFormItem>
      <ElFormItem v-if="preset === 'month'" label="统计月份">
        <ElDatePicker
          v-model="monthValue"
          type="month"
          value-format="YYYY-MM"
          placeholder="选择月份"
          :clearable="false"
          style="width: 160px"
          @change="onMonthChange"
        />
      </ElFormItem>
      <ElFormItem label="执行组">
        <ElSelect
          v-model="deptFilter"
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
        <ElButton type="primary" :loading="loading" @click="load">查询</ElButton>
        <ElButton :disabled="!teamRows.length" @click="onExport">导出</ElButton>
      </ElFormItem>
    </ElForm>

    <template v-if="summary">
      <div class="section-head">
        <h3 class="section-title">整体情况</h3>
      </div>
      <div class="cards">
        <div v-for="card in cards" :key="card.key" class="metric">
          <p class="metric-label">{{ card.label }}</p>
          <p class="metric-value">{{ card.value }}</p>
        </div>
      </div>

      <div class="section-head team-head">
        <h3 class="section-title">表现趋势</h3>
        <p class="section-hint">{{ trendHint }}</p>
      </div>
      <div class="chart-grid">
        <ElCard v-for="metric in barMetrics" :key="metric" shadow="never" class="chart-card">
          <div :ref="(el) => setChartEl(metric, el)" class="trend-chart" />
        </ElCard>
      </div>

      <div class="section-head team-head">
        <h3 class="section-title">团队任务情况对比</h3>
        <p class="section-hint">按执行组汇总；表现趋势对比上一等长统计区间的执行率</p>
      </div>
      <SopExecTeamCompareTable :rows="teamRows" />
    </template>
    <ElEmpty v-else-if="!loading" description="请选择统计日期并查询" />
  </div>
</template>

<script setup lang="ts">
  import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
  import { ElMessage } from 'element-plus'
  import { fetchIntelliSopExecOverview } from '@/api/intelligent-sop'
  import { SOP_EXEC_DEPT_OPTIONS } from '@/constants/intelligent-sop-exec-depts'
  import type { SopExecOverviewData } from '@/types/intelligent-sop'
  import { echarts } from '@/utils/echarts'
  import { buildExecBarChartOption } from '@/utils/intelligent-sop-exec-trend-chart'
  import {
    buildRecentPeriods,
    formatRate,
    formatTrendLabel,
    monthDateRange,
    periodDeptBarTrend,
    rangeSummary,
    teamRowsByDept,
    type SopExecBarMetricKey,
    type SopExecPeriodKind,
    type SopExecTeamRow
  } from '@/utils/intelligent-sop-exec-report'
  import { exportSopReportSheet, sopExportStamp } from '@/utils/intelligent-sop-export-sheet'
  import SopExecTeamCompareTable from './components/SopExecTeamCompareTable.vue'

  defineOptions({ name: 'SopExecOverviewPane' })

  type DatePreset = 'today' | 'yesterday' | 'last7' | 'month'

  const barMetrics: SopExecBarMetricKey[] = ['taskCount', 'executedRate', 'overdueExecutedRate']

  const loading = ref(false)
  const data = ref<SopExecOverviewData | null>(null)
  const dateRange = ref<[string, string] | null>(null)
  const preset = ref<DatePreset>('last7')
  const monthValue = ref('')
  const deptFilter = ref<string[]>([])
  const chartEls = reactive<Partial<Record<SopExecBarMetricKey, HTMLDivElement>>>({})
  const charts: Partial<Record<SopExecBarMetricKey, ReturnType<typeof echarts.init>>> = {}
  const observers: Partial<Record<SopExecBarMetricKey, ResizeObserver>> = {}
  const periodKind = computed<SopExecPeriodKind>(() => {
    if (preset.value === 'last7') return 'week'
    if (preset.value === 'month') return 'month'
    return 'day'
  })

  const trendHint = computed(() => {
    if (periodKind.value === 'day')
      return '横轴=执行组；本周期 vs 上周期（日）各团队任务数 / 执行率 / 逾期执行率'
    if (periodKind.value === 'week')
      return '横轴=执行组；本周期 vs 上周期（近7天段）各团队任务数 / 执行率 / 逾期执行率'
    return '横轴=执行组；本周期 vs 上周期（月）各团队任务数 / 执行率 / 逾期执行率'
  })

  const scopedData = computed((): SopExecOverviewData | null => {
    if (!data.value) return null
    if (!deptFilter.value.length) return data.value
    return {
      ...data.value,
      tasks: data.value.tasks.filter((item) =>
        deptFilter.value.includes(item.deptName || '未分配部门')
      )
    }
  })

  const summary = computed(() => {
    if (!scopedData.value || !dateRange.value?.length) return null
    const [from, to] = dateRange.value
    return rangeSummary(scopedData.value, from, to)
  })

  const teamRows = computed(() => {
    if (!scopedData.value || !dateRange.value?.length) return [] as SopExecTeamRow[]
    const [from, to] = dateRange.value
    return teamRowsByDept(scopedData.value, from, to)
  })

  const barTrend = computed(() => {
    if (!scopedData.value || !dateRange.value?.length) return null
    const [, to] = dateRange.value
    const anchor = periodKind.value === 'month' ? monthValue.value || to.slice(0, 7) : to
    const periods = buildRecentPeriods(periodKind.value, anchor, 2).map((p, idx) => ({
      ...p,
      label: idx === 0 ? '上周期' : '本周期'
    }))
    return periodDeptBarTrend(scopedData.value, periods)
  })

  function onExport() {
    if (!teamRows.value.length) {
      ElMessage.warning('暂无数据可导出')
      return
    }
    const rows = teamRows.value.map((row) => ({
      执行组: row.deptName,
      已生成: row.generated,
      无需审核数: row.notRequired,
      已审核: row.reviewed,
      审核率: formatRate(row.reviewedRate),
      待审核: row.pendingReview,
      待执行: row.pendingExecute,
      逾期待执行数: row.overduePendingExecute,
      取消任务数: row.cancelled,
      已执行: row.executed,
      执行率: formatRate(row.executedRate),
      逾期执行率: formatRate(row.overdueExecutedRate),
      发送覆盖客户率: formatRate(row.customerCoverageRate),
      发送失败客户率: formatRate(row.customerFailRate),
      表现趋势: formatTrendLabel(row)
    }))
    exportSopReportSheet(`执行报表-执行总览-${sopExportStamp()}.xlsx`, rows, '执行总览')
    ElMessage.success('已导出 Excel')
  }

  const cards = computed(() => {
    if (!summary.value) return []
    const s = summary.value
    return [
      { key: 'generated', label: '已生成任务数', value: String(s.generated) },
      { key: 'notRequired', label: '无需审核数', value: String(s.notRequired) },
      { key: 'reviewed', label: '已审核', value: String(s.reviewed) },
      { key: 'reviewedRate', label: '审核率', value: formatRate(s.reviewedRate) },
      { key: 'pendingReview', label: '待审核', value: String(s.pendingReview) },
      { key: 'pendingExecute', label: '待执行', value: String(s.pendingExecute) },
      {
        key: 'overduePendingExecute',
        label: '逾期待执行数',
        value: String(s.overduePendingExecute)
      },
      { key: 'cancelled', label: '取消任务数', value: String(s.cancelled) },
      { key: 'executed', label: '已执行', value: String(s.executed) },
      { key: 'executedRate', label: '执行率', value: formatRate(s.executedRate) },
      { key: 'overdueExecuted', label: '逾期执行', value: String(s.overdueExecuted) },
      {
        key: 'overdueExecutedRate',
        label: '逾期执行率',
        value: formatRate(s.overdueExecutedRate)
      },
      {
        key: 'customerCoverageRate',
        label: '发送覆盖客户率',
        value: formatRate(s.customerCoverageRate)
      },
      { key: 'customerFailRate', label: '发送失败客户率', value: formatRate(s.customerFailRate) }
    ]
  })

  function setChartEl(metric: SopExecBarMetricKey, el: unknown) {
    const node = el as HTMLDivElement | null
    if (node) chartEls[metric] = node
    else delete chartEls[metric]
  }

  function renderCharts() {
    if (!summary.value || !barTrend.value) return
    for (const metric of barMetrics) {
      const el = chartEls[metric]
      if (!el) continue
      if (!charts[metric]) charts[metric] = echarts.init(el)
      charts[metric]!.setOption(buildExecBarChartOption(barTrend.value, metric), true)
      charts[metric]!.resize()
      if (!observers[metric]) {
        observers[metric] = new ResizeObserver(() => charts[metric]?.resize())
        observers[metric]!.observe(el)
      }
    }
  }

  function shiftDay(base: string, delta: number) {
    const d = new Date(base.slice(0, 10).replace(/-/g, '/'))
    d.setDate(d.getDate() + delta)
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  }

  function applyPreset(today: string, kind: DatePreset) {
    if (kind === 'today') {
      dateRange.value = [today, today]
      return
    }
    if (kind === 'yesterday') {
      const y = shiftDay(today, -1)
      dateRange.value = [y, y]
      return
    }
    if (kind === 'last7') {
      dateRange.value = [shiftDay(today, -6), today]
      return
    }
    const ym = monthValue.value || today.slice(0, 7)
    monthValue.value = ym
    dateRange.value = monthDateRange(ym)
  }

  function onPresetChange(val: string | number | boolean | undefined) {
    const kind = String(val || 'last7') as DatePreset
    const today = data.value?.today
    if (!today) return
    if (kind === 'month' && !monthValue.value) monthValue.value = today.slice(0, 7)
    applyPreset(today, kind)
  }

  function onMonthChange() {
    if (!monthValue.value) return
    dateRange.value = monthDateRange(monthValue.value)
  }

  async function load() {
    loading.value = true
    try {
      const res = await fetchIntelliSopExecOverview()
      data.value = res.data
      if (!monthValue.value) monthValue.value = res.data.today.slice(0, 7)
      applyPreset(res.data.today, preset.value)
      await nextTick()
      renderCharts()
    } finally {
      loading.value = false
    }
  }

  watch([barTrend, summary], async () => {
    await nextTick()
    renderCharts()
  })

  onMounted(load)

  onBeforeUnmount(() => {
    for (const metric of barMetrics) {
      observers[metric]?.disconnect()
      charts[metric]?.dispose()
      delete observers[metric]
      delete charts[metric]
    }
  })
</script>

<style lang="scss" scoped>
  .overview {
    display: flex;
    flex-direction: column;
    gap: 16px;
    min-height: 320px;
  }

  .filter-form {
    flex-shrink: 0;
  }

  .section-head {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 16px;
    align-items: baseline;
  }

  .team-head {
    margin-top: 8px;
  }

  .section-title {
    margin: 0;
    font-size: 14px;
    font-weight: 600;
  }

  .section-hint {
    margin: 0;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .cards {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 10px;
  }

  .metric {
    padding: 12px 14px;
    background: var(--el-fill-color-lighter);
    border-radius: 8px;

    &-label {
      margin: 0 0 6px;
      font-size: 12px;
      color: var(--el-text-color-secondary);
    }

    &-value {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      line-height: 1.2;
    }
  }

  .chart-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
  }

  .chart-card {
    :deep(.el-card__body) {
      padding: 12px 16px;
    }
  }

  .trend-chart {
    width: 100%;
    height: 280px;
  }

  @media (max-width: 1200px) {
    .chart-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
