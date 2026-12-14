<template>
  <div class="panel">
    <div class="list-toolbar">
      <NpTimeQuickFilter v-model="quickTime" />
      <ElButton size="small" :icon="Download" @click="onExport">导出列表</ElButton>
    </div>
    <div class="chart-row">
      <div class="chart-card">
        <div class="chart-title">拨打接通率趋势（Wiki 52663401）</div>
        <div ref="chartRef" class="chart-box" />
      </div>
    </div>
    <ElTable :data="pagedRows" border stripe size="small">
      <ElTableColumn prop="dialDate" label="拨打日期" width="110" fixed />
      <ElTableColumn v-if="dimension === 'center'" prop="centerName" label="中心" width="128" />
      <ElTableColumn
        v-if="dimension === 'dept' || dimension === 'group' || dimension === 'team' || dimension === 'staff'"
        prop="dept"
        label="部门"
        width="100"
      />
      <ElTableColumn v-if="dimension === 'group' || dimension === 'team'" prop="groupName" label="组" width="108" />
      <ElTableColumn v-if="dimension === 'team'" prop="teamName" label="小组" width="120" />
      <ElTableColumn v-if="dimension === 'staff'" prop="staff" label="员工" width="88" />
      <ElTableColumn prop="clueCount" label="拨打线索数" width="100" align="right" />
      <ElTableColumn prop="dialCount" label="拨打次数" width="92" align="right" />
      <ElTableColumn prop="connectCount" label="接通次数" width="92" align="right" />
      <ElTableColumn prop="talkMinutes" label="通话时长(m)" width="108" align="right" />
      <ElTableColumn label="接通率" width="88" align="right">
        <template #default="{ row }">{{ row.connectRate }}%</template>
      </ElTableColumn>
      <ElTableColumn prop="newClueAssigned" label="分配新线索" width="108" align="right" />
      <ElTableColumn prop="newClueDialed" label="拨打新线索" width="108" align="right" />
      <ElTableColumn label="新线索覆盖率" width="116" align="right">
        <template #default="{ row }">{{ row.newClueCoverage }}%</template>
      </ElTableColumn>
    </ElTable>
    <ElPagination
      v-model:current-page="page"
      v-model:page-size="pageSize"
      class="pager"
      :total="total"
      :page-sizes="[10, 20, 50]"
      layout="total, sizes, prev, pager, next"
      @size-change="onPageSizeChange"
    />
    <p class="hint">
      列表按顶部「看数」维度汇总（员工维度才展示员工列）；时间与组织继承顶部查询
    </p>
  </div>
</template>

<script setup lang="ts">
  import { Download } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { computed, inject, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
  import { echarts, type EChartsOption } from '@/utils/echarts'
  import type { NpDialRow, NpDialTrendPoint } from '@/types/new-purchase-wiki-modules'
  import { exportSheet } from '@/views/sales-data-center/retransfer-dashboard/export-sheet'
  import NpTimeQuickFilter from '../components/NpTimeQuickFilter.vue'
  import { NP_DASHBOARD_CTX } from '../composables/np-dashboard-context'
  import { aggregateDialByDimension } from './np-dial-display'
  import { filterDialRows } from './np-wiki-scope'
  import type { NpQuickTimePreset } from './np-time-quick'
  import { useNpPanelTable } from './use-np-panel-table'

  const props = defineProps<{
    rows: NpDialRow[]
    trend: NpDialTrendPoint[]
  }>()

  const ctx = inject(NP_DASHBOARD_CTX)
  const quickTime = ref<NpQuickTimePreset>('')

  const dimension = computed(() => ctx?.salesDimension.value ?? 'dept')

  const scopedRows = computed(() => {
    const filter = ctx?.appliedFilter.value
    const dim = dimension.value
    if (!filter) return props.rows
    return filterDialRows(props.rows, filter, dim, quickTime.value)
  })

  const displayRows = computed(() =>
    aggregateDialByDimension(scopedRows.value, dimension.value)
  )

  const { page, pageSize, filteredRows, pagedRows, total, onPageSizeChange } = useNpPanelTable(
    displayRows,
    { defaultPageSize: 10 }
  )

  const chartRef = ref<HTMLElement | null>(null)
  let chart: ReturnType<typeof echarts.init> | null = null

  const trendInRange = computed(() => {
    const dates = new Set(filteredRows.value.map((r) => r.dialDate.slice(5)))
    return props.trend.filter((d) => dates.has(d.date))
  })

  function render() {
    if (!chartRef.value) return
    if (!chart) chart = echarts.init(chartRef.value)
    const trend = trendInRange.value.length ? trendInRange.value : props.trend
    const option: EChartsOption = {
      grid: { left: 40, right: 16, top: 24, bottom: 28 },
      tooltip: { trigger: 'axis' },
      legend: { data: ['接通率', '拨打次数'], top: 0 },
      xAxis: { type: 'category', data: trend.map((d) => d.date) },
      yAxis: [
        { type: 'value', name: '%', axisLabel: { formatter: '{value}%' } },
        { type: 'value', name: '次', splitLine: { show: false } }
      ],
      series: [
        {
          name: '接通率',
          type: 'line',
          smooth: true,
          data: trend.map((d) => d.connectRate)
        },
        {
          name: '拨打次数',
          type: 'bar',
          yAxisIndex: 1,
          barMaxWidth: 28,
          data: trend.map((d) => d.dialCount)
        }
      ]
    }
    chart.setOption(option, true)
    chart.resize()
  }

  let resizeObs: ResizeObserver | null = null

  function onExport() {
    const dim = dimension.value
    const rows = filteredRows.value.map((r) => {
      const base: Record<string, string | number> = {
        拨打日期: r.dialDate,
        拨打线索数: r.clueCount,
        拨打次数: r.dialCount,
        接通次数: r.connectCount,
        通话时长分钟: r.talkMinutes,
        接通率: `${r.connectRate}%`,
        分配新线索: r.newClueAssigned,
        拨打新线索: r.newClueDialed,
        新线索覆盖率: `${r.newClueCoverage}%`
      }
      if (dim === 'center') base.中心 = r.centerName
      if (dim === 'dept' || dim === 'group' || dim === 'team' || dim === 'staff') {
        base.部门 = r.dept
      }
      if (dim === 'group' || dim === 'team') base.组 = r.groupName
      if (dim === 'team') base.小组 = r.teamName
      if (dim === 'staff') base.员工 = r.staff
      return base
    })
    if (!rows.length) {
      ElMessage.warning('当前筛选条件下无数据')
      return
    }
    exportSheet('新购看板-拨打数据.xlsx', rows)
    ElMessage.success('已导出拨打列表')
  }

  onMounted(async () => {
    await nextTick()
    render()
    if (chartRef.value) {
      resizeObs = new ResizeObserver(() => chart?.resize())
      resizeObs.observe(chartRef.value)
    }
  })

  watch([filteredRows, quickTime, dimension, () => ctx?.appliedFilter.value], async () => {
    await nextTick()
    render()
  })

  watch(
    () => ctx?.appliedFilter.value,
    () => {
      quickTime.value = ''
    }
  )

  onBeforeUnmount(() => {
    resizeObs?.disconnect()
    chart?.dispose()
    chart = null
  })
</script>

<style scoped lang="scss">
  .chart-row {
    margin-bottom: 12px;
  }

  .chart-card {
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 8px;
    padding: 12px;
  }

  .chart-title {
    font-size: 13px;
    font-weight: 600;
    margin-bottom: 8px;
  }

  .chart-box {
    height: 220px;
  }

  .list-toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 12px;
  }

  .pager {
    display: flex;
    justify-content: flex-end;
    margin-top: 12px;
  }

  .hint {
    margin: 8px 0 0;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
</style>