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
        <ExecGroupTreePicker
          v-model="deptFilter"
          placeholder="全部"
          style="width: 240px"
        />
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
          <p class="metric-label">
            <span>{{ card.label }}</span>
            <ElTooltip placement="top" :show-after="150" popper-class="sop-metric-tip-popper">
              <template #content>
                <span class="tooltip-pre">{{ card.hint }}</span>
              </template>
              <ElIcon class="metric-tip" :size="14">
                <QuestionFilled />
              </ElIcon>
            </ElTooltip>
          </p>
          <p class="metric-value">{{ card.value }}</p>
        </div>
      </div>

      <div class="section-head team-head">
        <h3 class="section-title">表现趋势</h3>
        <ElTooltip placement="top" :show-after="150" popper-class="sop-metric-tip-popper">
          <template #content><span class="tooltip-pre">{{ trendHint }}</span></template>
          <ElIcon class="head-tip"><QuestionFilled /></ElIcon>
        </ElTooltip>
      </div>
      <div class="chart-grid">
        <ElCard v-for="metric in barMetrics" :key="metric" shadow="never" class="chart-card">
          <div :ref="(el) => setChartEl(metric, el)" class="trend-chart" />
        </ElCard>
      </div>

      <div class="section-head team-head">
        <h3 class="section-title">团队任务情况对比</h3>
        <ElTooltip placement="top" :show-after="150" popper-class="sop-metric-tip-popper">
          <template #content><span class="tooltip-pre">{{ TEAM_COMPARE_HINT }}</span></template>
          <ElIcon class="head-tip"><QuestionFilled /></ElIcon>
        </ElTooltip>
        <ElButton
          class="head-export"
          size="small"
          :disabled="!teamRows.length"
          @click="onExportTeamCompare"
        >
          导出
        </ElButton>
      </div>
      <SopExecTeamCompareTable :rows="teamRows" />
    </template>
    <ElEmpty v-else-if="!loading" description="请选择统计日期并查询" />
  </div>
</template>

<script setup lang="ts">
  import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
  import { ElMessage } from 'element-plus'
  import { QuestionFilled } from '@element-plus/icons-vue'
  import { fetchIntelliSopExecOverview } from '@/api/intelligent-sop'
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
  import ExecGroupTreePicker from './components/ExecGroupTreePicker.vue'

  defineOptions({ name: 'SopExecOverviewPane' })

  type DatePreset = 'today' | 'yesterday' | 'last7' | 'month'

  const barMetrics: SopExecBarMetricKey[] = ['taskCount', 'executedRate', 'overdueExecutedRate']
  /** 团队任务情况对比标题「?」气泡口径（原常驻说明文案） */
  const TEAM_COMPARE_HINT = '按执行组汇总；表现趋势对比上一等长统计区间的执行率'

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

  /** 团队任务情况对比表的导出字段（与列表 15 列一致） */
  function buildTeamExportRows() {
    return teamRows.value.map((row) => ({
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
      发送失效客户率: formatRate(row.customerExpiredRate),
      表现趋势: formatTrendLabel(row)
    }))
  }

  function assertExportable() {
    if (teamRows.value.length) return true
    ElMessage.warning('暂无数据可导出')
    return false
  }

  function onExport() {
    if (!assertExportable()) return
    exportSopReportSheet(
      `执行报表-执行总览-${sopExportStamp()}.xlsx`,
      buildTeamExportRows(),
      '执行总览'
    )
    ElMessage.success('已导出 Excel')
  }

  /** 团队任务情况对比标题右侧的就近导出：只导出该对比表 */
  function onExportTeamCompare() {
    if (!assertExportable()) return
    exportSopReportSheet(
      `执行报表-团队任务情况对比-${sopExportStamp()}.xlsx`,
      buildTeamExportRows(),
      '团队任务情况对比'
    )
    ElMessage.success('已导出 Excel')
  }

  const cards = computed(() => {
    if (!summary.value) return []
    const s = summary.value
    return [
      {
        key: 'generated',
        label: '已生成任务数',
        value: String(s.generated),
        hint: '统计区间内任务生成总量（含无需审核、待审核、待执行、已执行、已取消）。'
      },
      {
        key: 'notRequired',
        label: '无需审核数',
        value: String(s.notRequired),
        hint: '模板内全部内容块均标记「无需审核」的任务数；此类任务到点可直发，不计入审核分母。'
      },
      {
        key: 'reviewed',
        label: '已审核',
        value: String(s.reviewed),
        hint: '已完成审核的任务数：已执行（确认发送，含准时 / 逾期）与已取消均视为审核闭环；无需审核的任务不计入。'
      },
      {
        key: 'reviewedRate',
        label: '审核率',
        value: formatRate(s.reviewedRate),
        hint: '计算：已审核 ÷（已生成任务数 − 无需审核数）× 100%，保留一位小数；分母为 0 时展示「—」。'
      },
      {
        key: 'pendingReview',
        label: '待审核',
        value: String(s.pendingReview),
        hint: '需要审核但尚未完成审核的任务数 = 已生成任务数 − 无需审核数 − 已审核。'
      },
      {
        key: 'pendingExecute',
        label: '待执行',
        value: String(s.pendingExecute),
        hint: '尚未执行的任务数 = 待发送（未到计划发送时间 / 已到点未执行）+ 逾期待执行。'
      },
      {
        key: 'overduePendingExecute',
        label: '逾期待执行数',
        value: String(s.overduePendingExecute),
        hint: '已过计划发送时间但仍未执行的任务数，是「待执行」的子集。'
      },
      {
        key: 'cancelled',
        label: '取消任务数',
        value: String(s.cancelled),
        hint: '发送状态为「已取消」的任务数；取消后不再恢复发送，不计入逾期判定。'
      },
      {
        key: 'executed',
        label: '已执行',
        value: String(s.executed),
        hint: '实际已发送的任务数，含准时执行与逾期执行。'
      },
      {
        key: 'executedRate',
        label: '执行率',
        value: formatRate(s.executedRate),
        hint: '计算：已执行 ÷ 已生成任务数 × 100%，保留一位小数；分母为 0 时展示「—」。'
      },
      {
        key: 'overdueExecuted',
        label: '逾期执行',
        value: String(s.overdueExecuted),
        hint: '实际执行时间晚于计划发送时间的任务数，是「已执行」的子集。'
      },
      {
        key: 'overdueExecutedRate',
        label: '逾期执行率',
        value: formatRate(s.overdueExecutedRate),
        hint: '计算：逾期执行 ÷ 已执行 × 100%，保留一位小数；已执行为 0 时展示「—」。'
      },
      {
        key: 'customerCoverageRate',
        label: '发送覆盖客户率',
        value: formatRate(s.customerCoverageRate),
        hint: '计算：已执行任务的发送成功客户数 ÷ 应发送客户数 × 100%，保留一位小数；分母为 0 时展示「—」。'
      },
      {
        key: 'customerFailRate',
        label: '发送失败客户率',
        value: formatRate(s.customerFailRate),
        hint: '计算：已执行任务的发送失败客户数 ÷ 应发送客户数 × 100%，保留一位小数；分母为 0 时展示「—」。'
      },
      {
        key: 'customerExpiredRate',
        label: '发送失效客户率',
        value: formatRate(s.customerExpiredRate),
        hint: '计算：已执行任务的已失效客户数 ÷ 应发送客户数 × 100%，保留一位小数。已失效客户为动态复核期（至发送前 10 分钟）不再满足圈选条件、标记「已失效」且不发送的客户；分母为 0 时展示「—」。'
      }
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
    align-items: center;
  }

  .team-head {
    margin-top: 8px;
  }

  .section-title {
    margin: 0;
    font-size: 14px;
    font-weight: 600;
  }

  .head-tip {
    font-size: 14px;
    color: var(--el-text-color-placeholder);
    cursor: help;

    &:hover {
      color: var(--el-color-primary);
    }
  }

  .head-export {
    margin-left: auto;
  }

  .cards {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 10px;
  }

  .metric {
    padding: 12px 14px;
    background: var(--el-fill-color-lighter);
    border-radius: 8px;

    &-label {
      display: flex;
      align-items: center;
      gap: 4px;
      margin: 0 0 6px;
      font-size: 12px;
      color: var(--el-text-color-secondary);
    }

    &-tip {
      color: var(--el-text-color-placeholder);
      cursor: help;
      flex: none;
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

<style lang="scss">
.sop-metric-tip-popper {
  max-width: 320px;
  line-height: 1.7;

  .tooltip-pre {
    white-space: normal;
  }
}
</style>
