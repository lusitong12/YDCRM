<template>
  <div class="panel">
    <div class="toolbar">
      <ElRadioGroup v-model="slotFilter" size="small">
        <ElRadioButton value="">全部课节</ElRadioButton>
        <ElRadioButton value="16点直播">16点直播</ElRadioButton>
        <ElRadioButton value="16点录播">16点录播</ElRadioButton>
        <ElRadioButton value="19点伪直">19点伪直</ElRadioButton>
        <ElRadioButton value="19点录播">19点录播</ElRadioButton>
      </ElRadioGroup>
      <div class="toolbar-right">
        <NpTimeQuickFilter v-model="quickTime" />
        <ElButton size="small" :icon="Download" @click="onExportTable">导出列表</ElButton>
        <ElButton size="small" @click="onExportComments">导出直播评论</ElButton>
      </div>
    </div>
    <div class="chart-row">
      <div class="chart-card">
        <div class="chart-title">课节到课率对比（16159694）</div>
        <div ref="chartRef" class="chart-box">
          <p v-if="chartEmpty" class="chart-empty">当前筛选无课节，请切换「周期内」或课型</p>
        </div>
      </div>
    </div>
    <ElTable
      :data="pagedRows"
      border
      stripe
      size="small"
      highlight-current-row
      class="watch-table"
      @row-click="onRow"
    >
      <ElTableColumn prop="courseDate" label="开课日期" width="112" fixed />
      <ElTableColumn prop="term" label="班次" width="120" />
      <ElTableColumn prop="lesson" label="课次" width="80" />
      <ElTableColumn prop="slot" label="课型" width="100" />
      <ElTableColumn prop="inbound" label="进线量" width="88" align="right" />
      <ElTableColumn prop="attend" label="到课人数" width="96" align="right" />
      <ElTableColumn label="到课率" width="88" align="right">
        <template #default="{ row }">{{ row.attendRate }}%</template>
      </ElTableColumn>
      <ElTableColumn label="80%完播" width="88" align="right">
        <template #default="{ row }">{{ row.finish80Rate }}%</template>
      </ElTableColumn>
      <ElTableColumn label="峰值人数" width="100" align="right">
        <template #default="{ row }">
          <ElButton
            v-if="row.peakCount && row.slot === '16点直播'"
            link
            type="primary"
            @click.stop="openPeak(row)"
          >
            {{ row.peakCount }}
          </ElButton>
          <span v-else>{{ row.peakCount ?? '—' }}</span>
        </template>
      </ElTableColumn>
      <ElTableColumn label="课上下单率" width="100" align="right">
        <template #default="{ row }">{{ row.liveOrderRate }}%</template>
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
    <p class="hint">开课日期范围继承顶部统计月份；快捷时间为周期内切片</p>
  </div>
</template>

<script setup lang="ts">
  import { Download } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { computed, inject, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
  import { echarts, type EChartsOption } from '@/utils/echarts'
  import type { NpWatchLessonRow, NpWatchSlot } from '@/types/new-purchase-wiki-modules'
  import { exportSheet } from '@/views/sales-data-center/retransfer-dashboard/export-sheet'
  import NpTimeQuickFilter from '../components/NpTimeQuickFilter.vue'
  import { NP_DASHBOARD_CTX } from '../composables/np-dashboard-context'
  import { filterWatchRows } from './np-wiki-scope'
  import type { NpQuickTimePreset } from './np-time-quick'
  import { useNpPanelTable } from './use-np-panel-table'

  const props = defineProps<{ rows: NpWatchLessonRow[] }>()

  const ctx = inject(NP_DASHBOARD_CTX)
  const slotFilter = ref<NpWatchSlot | ''>('16点直播')
  const quickTime = ref<NpQuickTimePreset>('')

  const timeScoped = computed(() => {
    const filter = ctx?.appliedFilter.value
    if (!filter) return props.rows
    return filterWatchRows(props.rows, filter, quickTime.value)
  })

  const slotFiltered = computed(() => {
    if (!slotFilter.value) return timeScoped.value
    return timeScoped.value.filter((row) => row.slot === slotFilter.value)
  })

  const { page, pageSize, filteredRows, pagedRows, total, onPageSizeChange } = useNpPanelTable(
    slotFiltered,
    { defaultPageSize: 10 }
  )

  const chartRef = ref<HTMLElement | null>(null)
  let chart: ReturnType<typeof echarts.init> | null = null

  /** 柱图优先用当前分页源，无数据时回退周期内同课型（避免快捷时间为空图） */
  const chartRows = computed(() => {
    const list = filteredRows.value
    if (list.length) return list.slice(0, 16)
    const scoped = slotFilter.value
      ? timeScoped.value.filter((r) => r.slot === slotFilter.value)
      : timeScoped.value
    return scoped.slice(0, 16)
  })

  const chartEmpty = computed(() => chartRows.value.length === 0)

  const barSource = computed(() => {
    const list = chartRows.value
    return {
      labels: list.map((r) => `${r.lesson}·${r.courseDate.slice(5)}`),
      attend: list.map((r) => r.attendRate),
      finish: list.map((r) => r.finish80Rate)
    }
  })

  function openPeak(row: NpWatchLessonRow) {
    if (row.slot !== '16点直播') {
      ElMessage.warning('按渠道细分时仅汇总峰值可下钻（Wiki 规则示意）')
      return
    }
    ctx?.openPeakMinute(row)
  }

  function onRow(row: NpWatchLessonRow) {
    if (row.slot === '16点直播' && row.peakCount) openPeak(row)
  }

  function onExportComments() {
    const row = filteredRows.value[0]
    if (!row) {
      ElMessage.warning('无可导出课程')
      return
    }
    ctx?.exportLiveComments({ term: row.term, lesson: row.lesson })
  }

  function onExportTable() {
    const rows = filteredRows.value.map((r) => ({
      开课日期: r.courseDate,
      班次: r.term,
      课次: r.lesson,
      课型: r.slot,
      进线量: r.inbound,
      到课人数: r.attend,
      到课率: `${r.attendRate}%`,
      完播80: `${r.finish80Rate}%`,
      峰值人数: r.peakCount ?? '',
      课上下单率: `${r.liveOrderRate}%`
    }))
    if (!rows.length) {
      ElMessage.warning('当前筛选条件下无数据')
      return
    }
    exportSheet('新购看板-看课行为.xlsx', rows)
    ElMessage.success('已导出看课列表')
  }

  function render() {
    if (!chartRef.value) return
    if (!chart) chart = echarts.init(chartRef.value)
    if (chartEmpty.value) {
      chart.clear()
      chart.resize()
      return
    }
    const option: EChartsOption = {
      color: ['#409EFF', '#67C23A'],
      grid: { left: 48, right: 16, top: 36, bottom: 56 },
      tooltip: { trigger: 'axis', valueFormatter: (v) => `${v}%` },
      legend: { data: ['到课率', '80%完播率'], top: 0 },
      xAxis: {
        type: 'category',
        data: barSource.value.labels,
        axisLabel: { rotate: 28, fontSize: 11 }
      },
      yAxis: { type: 'value', max: 100, axisLabel: { formatter: '{value}%' } },
      series: [
        {
          name: '到课率',
          type: 'bar',
          data: barSource.value.attend,
          barMaxWidth: 28,
          label: { show: true, position: 'top', formatter: '{c}%', fontSize: 10 }
        },
        {
          name: '80%完播率',
          type: 'bar',
          data: barSource.value.finish,
          barMaxWidth: 28,
          label: { show: true, position: 'top', formatter: '{c}%', fontSize: 10 }
        }
      ]
    }
    chart.setOption(option, true)
    chart.resize()
  }

  let resizeObs: ResizeObserver | null = null

  onMounted(async () => {
    await nextTick()
    render()
    if (chartRef.value) {
      resizeObs = new ResizeObserver(() => chart?.resize())
      resizeObs.observe(chartRef.value)
    }
  })

  watch([barSource, chartEmpty, slotFilter, quickTime, () => ctx?.appliedFilter.value], async () => {
    await nextTick()
    render()
  })

  watch(
    () => ctx?.appliedFilter.value,
    () => {
      quickTime.value = ''
    }
  )

  watch(slotFilter, () => {
    page.value = 1
  })

  onBeforeUnmount(() => {
    resizeObs?.disconnect()
    chart?.dispose()
    chart = null
  })
</script>

<style scoped lang="scss">
  .toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 12px;
  }

  .toolbar-right {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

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
    position: relative;
    height: 260px;
  }

  .chart-empty {
    position: absolute;
    inset: 0;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0;
    font-size: 13px;
    color: var(--el-text-color-secondary);
    pointer-events: none;
  }

  .watch-table {
    cursor: pointer;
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