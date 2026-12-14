<template>
  <ElCard shadow="never" class="module-card">
    <template #header>
      <div class="hdr">
        <span class="title">C · 课次矩阵（种草 / 理念 / 售卖）</span>
        <div class="hdr-tools">
          <ElButton size="small" link type="primary" @click="openStageDrill('watch')">看课行为</ElButton>
          <ElButton size="small" link @click="openStageDrill('customer')">客户明细</ElButton>
          <ElSelect
            v-model="classPick"
            size="small"
            class="class-pick"
            @change="emit('class-change', classPick)"
          >
            <ElOption v-for="c in classNames" :key="c" :label="c" :value="c" />
          </ElSelect>
        </div>
      </div>
    </template>
    <ElTabs v-model="stageTab">
      <ElTabPane label="种草" name="grass" />
      <ElTabPane label="理念期" name="concept" />
      <ElTabPane label="售卖期" name="sell" />
    </ElTabs>

    <ElEmpty v-if="!activeCells.length" description="暂无课次数据" class="matrix-empty" />

    <template v-else>
      <div class="chart-controls">
        <ElSelect
          v-model="selectedMetricNames"
          multiple
          collapse-tags
          collapse-tags-tooltip
          filterable
          placeholder="显示指标"
          size="small"
          class="metric-select"
        >
          <ElOption v-for="m in metricSeries" :key="m.name" :label="m.name" :value="m.name" />
        </ElSelect>
        <ElButton link size="small" type="primary" @click="selectAllMetrics">全选</ElButton>
        <ElButton link size="small" @click="selectCoreMetrics">核心</ElButton>
        <ElCheckbox v-model="trendLineMode" size="small">趋势折线</ElCheckbox>
      </div>
      <p class="chart-hint">下拉多选指标；折线按课次看走势；点击柱条可下钻单课，右上角入口为当前阶段汇总</p>
      <ElEmpty v-if="!visibleMetrics.length" description="请至少选择一个指标" class="matrix-empty" />
      <div v-else ref="chartHostRef" class="matrix-chart" :style="{ height: `${chartHeight}px` }" />
    </template>
  </ElCard>
</template>

<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
  import { echarts, type EChartsOption } from '@/utils/echarts'
  import type { UpgradeClassStatus } from '@/types/upgrade-wiki-metrics'
  import type { UpgradeLessonCell } from '@/types/upgrade-dashboard'

  const props = defineProps<{
    classNames: string[]
    grass: UpgradeLessonCell[]
    concept: UpgradeLessonCell[]
    sell: UpgradeLessonCell[]
    classStatus: UpgradeClassStatus | '全部'
    focusLessonKey?: string
  }>()

  type StageTab = 'grass' | 'concept' | 'sell'

  const STAGE_DRILL_LABEL: Record<StageTab, string> = {
    grass: '种草阶段',
    concept: '理念期',
    sell: '售卖期'
  }

  interface MetricSeries {
    name: string
    color: string
    pick: (c: UpgradeLessonCell) => number | undefined
  }

  const emit = defineEmits<{
    drill: [payload: { type: 'watch' | 'customer'; className: string; cell: UpgradeLessonCell; stage: StageTab }]
    'class-change': [string]
  }>()

  const classPick = ref(props.classNames[0] ?? '量化六13班')
  const stageTab = ref<StageTab>('sell')
  const trendLineMode = ref(false)

  const CORE_BY_STAGE: Record<StageTab, string[]> = {
    grass: ['到课', '80%完课'],
    concept: ['到课', '80%完课', '一次理念', '二次理念'],
    sell: ['到课', '80%完课', '报价', '下单', '支付', '课次开通']
  }

  const selectedByStage = reactive<Record<StageTab, string[]>>({
    grass: [...CORE_BY_STAGE.grass],
    concept: [...CORE_BY_STAGE.concept],
    sell: ['到课', '80%完课', '报价', '下单', '支付', '课次开通', '当天开通', '自然日开通']
  })

  function metricNamesForStage(stage: StageTab) {
    if (stage === 'grass') return ['到课', '80%完课']
    if (stage === 'concept') return ['到课', '80%完课', '一次理念', '二次理念']
    return ['到课', '80%完课', '报价', '下单', '支付', '课次开通', '当天开通', '自然日开通']
  }

  const selectedMetricNames = computed({
    get: () => selectedByStage[stageTab.value],
    set: (names: string[]) => {
      selectedByStage[stageTab.value] = names
    }
  })

  const visibleMetrics = computed(() =>
    metricSeries.value.filter((m) => selectedByStage[stageTab.value].includes(m.name))
  )

  function selectAllMetrics() {
    selectedByStage[stageTab.value] = metricSeries.value.map((m) => m.name)
  }

  function selectCoreMetrics() {
    const core = CORE_BY_STAGE[stageTab.value]
    const names = metricSeries.value.map((m) => m.name)
    selectedByStage[stageTab.value] = core.filter((n) => names.includes(n))
  }

  function ensureStageSelection(tab: StageTab) {
    const available = new Set(metricNamesForStage(tab))
    const kept = selectedByStage[tab].filter((n) => available.has(n))
    selectedByStage[tab] = kept.length ? kept : [...available]
  }

  const activeCells = computed(() => {
    if (stageTab.value === 'grass') return props.grass
    if (stageTab.value === 'concept') return props.concept
    return props.sell
  })

  const metricSeries = computed((): MetricSeries[] => {
    const attend = (c: UpgradeLessonCell) => c.attendRate
    const finish = (c: UpgradeLessonCell) => c.finish80Rate
    const base: MetricSeries[] = [
      { name: '到课', color: '#409eff', pick: attend },
      { name: '80%完课', color: '#10b981', pick: finish }
    ]
    if (stageTab.value === 'concept') {
      return [
        ...base,
        { name: '一次理念', color: '#79bbff', pick: (c) => c.onceConceptRate },
        { name: '二次理念', color: '#337ecc', pick: (c) => c.twiceConceptRate }
      ]
    }
    if (stageTab.value === 'sell') {
      return [
        ...base,
        { name: '报价', color: '#e6a23c', pick: (c) => c.quoteRate },
        { name: '下单', color: '#f59e0b', pick: (c) => c.orderRate },
        { name: '支付', color: '#67c23a', pick: (c) => c.afterClassPayRate },
        { name: '课次开通', color: '#909399', pick: (c) => c.lessonOpenRate },
        { name: '当天开通', color: '#a6a9ad', pick: (c) => c.dayOpenRate },
        { name: '自然日开通', color: '#73767a', pick: (c) => c.naturalOpenRate }
      ]
    }
    return base
  })

  const chartHeight = computed(() => {
    const n = activeCells.value.length
    const extra = stageTab.value === 'sell' ? 40 : stageTab.value === 'concept' ? 20 : 0
    return Math.min(420, Math.max(260, 230 + extra + Math.max(0, n - 4) * 10))
  })

  const chartHostRef = ref<HTMLElement>()
  let chart: ReturnType<typeof echarts.init> | null = null
  let resizeObs: ResizeObserver | null = null
  let clickBound = false

  const chartOption = computed(() => {
    const cells = activeCells.value
    const metrics = visibleMetrics.value
    const labels = cells.map((c) => c.lessonLabel)
    const focusIdx = props.focusLessonKey ? cells.findIndex((c) => c.lessonKey === props.focusLessonKey) : -1
    const barMax = metrics.length > 4 ? 14 : 28
    const lineMode = trendLineMode.value

    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: lineMode ? 'line' : 'shadow' },
        formatter(params) {
          const items = Array.isArray(params) ? params : [params]
          return items.map((p) => `${p.marker}${p.seriesName}: ${p.value}%`).join('<br/>')
        }
      },
      legend: {
        show: metrics.length > 1,
        ...(metrics.length > 5 ? { type: 'scroll' as const } : {}),
        data: metrics.map((m) => m.name),
        top: 0
      },
      grid: { left: 8, right: 8, bottom: 8, top: metrics.length > 1 ? 48 : 28, containLabel: true },
      xAxis: {
        type: 'category',
        data: labels.map((label, index) => (index === focusIdx ? `{focus|${label}}` : label)),
        axisLabel: {
          interval: 0,
          rotate: labels.length > 6 ? 22 : 0,
          rich: {
            focus: { fontWeight: 'bold', color: '#409eff' }
          }
        }
      },
      yAxis: {
        type: 'value',
        max: 100,
        axisLabel: { formatter: '{value}%' },
        splitLine: { lineStyle: { type: 'dashed', opacity: 0.35 } }
      },
      series: metrics.map((metric) => {
        const data = cells.map((c) => {
          const value = metric.pick(c) ?? 0
          const weak = c.weak && (metric.name === '到课' || metric.name === '课次开通')
          const color = weak ? '#f56c6c' : metric.color
          return lineMode ? { value, itemStyle: { color } } : { value, itemStyle: { color } }
        })
        if (lineMode) {
          return {
            name: metric.name,
            type: 'line' as const,
            smooth: true,
            symbolSize: 8,
            lineStyle: { width: 2, color: metric.color },
            label: { show: true, formatter: '{c}%', fontSize: 10 },
            data
          }
        }
        return {
          name: metric.name,
          type: 'bar' as const,
          barGap: '15%',
          barMaxWidth: barMax,
          label: { show: true, position: 'top', formatter: '{c}%', fontSize: 10 },
          data
        }
      })
    } as EChartsOption
  })

  function bindChartClick() {
    if (!chart || clickBound) return
    chart.on('click', (params) => {
      if (params.componentType !== 'series') return
      const idx = params.dataIndex
      if (typeof idx !== 'number') return
      const cell = activeCells.value[idx]
      if (cell) emitDrill('watch', cell)
    })
    clickBound = true
  }

  function renderChart() {
    if (!chartHostRef.value || !activeCells.value.length) return
    if (!chart) {
      chart = echarts.init(chartHostRef.value)
      bindChartClick()
    }
    chart.setOption(chartOption.value, true)
    chart.resize()
  }

  function onResize() {
    chart?.resize()
  }

  function disposeChartInstance() {
    chart?.dispose()
    chart = null
    clickBound = false
  }

  function disposeChart() {
    resizeObs?.disconnect()
    resizeObs = null
    window.removeEventListener('resize', onResize)
    disposeChartInstance()
  }

  function defaultTab(status: UpgradeClassStatus | '全部') {
    if (status === '理念期') return 'concept'
    if (status === '售卖期' || status === '已完班') return 'sell'
    return 'concept'
  }

  watch(
    () => props.classStatus,
    (s) => {
      stageTab.value = defaultTab(s)
    },
    { immediate: true }
  )

  watch(
    () => props.classNames,
    (list) => {
      if (list.length && !list.includes(classPick.value)) classPick.value = list[0]!
    },
    { immediate: true }
  )

  watch(
    () => props.focusLessonKey,
    (key) => {
      if (!key) return
      if (props.sell.some((c) => c.lessonKey === key)) stageTab.value = 'sell'
      else if (props.concept.some((c) => c.lessonKey === key)) stageTab.value = 'concept'
      else if (props.grass.some((c) => c.lessonKey === key)) stageTab.value = 'grass'
    }
  )

  watch([chartOption, activeCells, chartHeight, selectedMetricNames, trendLineMode], () => {
    if (activeCells.value.length) {
      renderChart()
    } else {
      disposeChart()
    }
  })

  watch(stageTab, (tab) => {
    ensureStageSelection(tab)
    disposeChartInstance()
    if (activeCells.value.length) {
      requestAnimationFrame(() => renderChart())
    }
  })

  onMounted(() => {
    ensureStageSelection(stageTab.value)
    if (activeCells.value.length) renderChart()
    resizeObs = new ResizeObserver(onResize)
    if (chartHostRef.value) resizeObs.observe(chartHostRef.value)
    window.addEventListener('resize', onResize)
  })

  onBeforeUnmount(() => {
    disposeChart()
  })

  function emitDrill(type: 'watch' | 'customer', cell: UpgradeLessonCell) {
    emit('drill', { type, className: classPick.value, cell, stage: stageTab.value })
  }

  function openStageDrill(type: 'watch' | 'customer') {
    const first = activeCells.value[0]
    if (!first) return
    const cell: UpgradeLessonCell = {
      ...first,
      lessonKey: `stage-${stageTab.value}`,
      lessonLabel: STAGE_DRILL_LABEL[stageTab.value]
    }
    emitDrill(type, cell)
  }
</script>

<style scoped lang="scss">
  .module-card {
    border: none !important;
    border-radius: 12px;
  }

  .hdr {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
  }

  .title {
    font-weight: 600;
  }

  .hdr-tools {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    gap: 4px 8px;
    margin-left: auto;
  }

  .class-pick {
    width: 148px;
  }

  .chart-controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 10px;
    margin-bottom: 8px;
  }

  .metric-select {
    width: min(320px, 100%);
    flex: 1;
    min-width: 180px;
  }

  .chart-hint {
    margin: 0 0 8px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .matrix-chart {
    width: 100%;
    min-width: 0;
  }

  .matrix-empty {
    padding: 24px 0;
  }
</style>