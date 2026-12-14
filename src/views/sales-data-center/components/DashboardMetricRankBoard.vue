<template>
  <ElCard shadow="never" class="section-card">
    <div class="section-header">
      <span class="section-title">多维度排行榜</span>
      <div class="header-actions">
        <ElSelect v-model="activeMetric" size="small" style="width: 140px" @change="renderCharts">
          <ElOption v-for="m in metricOptions" :key="m.key" :label="m.label" :value="m.key" />
        </ElSelect>
        <ElRadioGroup v-model="dimension" size="small" @change="renderCharts">
          <ElRadioButton value="staff">员工</ElRadioButton>
          <ElRadioButton value="team">小组</ElRadioButton>
          <ElRadioButton value="group">组</ElRadioButton>
          <ElRadioButton v-if="variant === 'leader'" value="dept">部门</ElRadioButton>
        </ElRadioGroup>
      </div>
    </div>
    <p class="meta-line hint-click">点击柱状条可下钻日业绩明细（新购看板）</p>
    <p class="meta-line">
      {{ activeDef.label }} · {{ dimensionLabel }}均值 {{ rankData.avg }}{{ activeDef.unit }}； 共
      {{ namesCount }} 个{{ dimensionLabel }}
      <span v-if="highlightName">；当前关注：{{ highlightName }}</span>
    </p>
    <div class="chart-grid">
      <div class="chart-pane">
        <div class="pane-title">优秀 Top10</div>
        <div ref="topRef" class="chart-box" />
      </div>
      <div class="chart-pane">
        <div class="pane-title">待提升 Bottom10</div>
        <div ref="bottomRef" class="chart-box" />
      </div>
    </div>
  </ElCard>
</template>

<script setup lang="ts">
  import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
  import { echarts, type EChartsOption } from '@/utils/echarts'
  import {
    buildMetricRankLists,
    METRIC_DEFS,
    type DashboardRankVariant,
    type MetricRankDimension,
    type MetricRankRow
  } from '../composables/metric-rank-mock'

  const emit = defineEmits<{
    'bar-click': [payload: { name: string; pane: 'top' | 'bottom' }]
  }>()

  const props = withDefaults(
    defineProps<{
      variant: DashboardRankVariant
      highlightName?: string
      orgNames?: Partial<Record<MetricRankDimension, string[]>>
      rateBias?: number
    }>(),
    { highlightName: '张三', rateBias: 1 }
  )

  defineOptions({ name: 'DashboardMetricRankBoard' })

  const metricOptions = computed(() => METRIC_DEFS[props.variant])
  const activeMetric = ref(metricOptions.value[0]?.key ?? 'deal')
  const dimension = ref<MetricRankDimension>(props.variant === 'leader' ? 'group' : 'staff')

  const rankData = computed(() =>
    buildMetricRankLists(
      props.variant,
      activeMetric.value,
      dimension.value,
      props.highlightName,
      props.orgNames?.[dimension.value],
      props.rateBias
    )
  )
  const activeDef = computed(() => rankData.value.def)

  const dimensionLabel = computed(() => {
    const map: Record<MetricRankDimension, string> = {
      staff: '员工',
      team: '小组',
      group: '组',
      dept: '部门'
    }
    return map[dimension.value]
  })

  const namesCount = computed(() => {
    const scoped = props.orgNames?.[dimension.value]
    if (scoped?.length) return scoped.length
    if (dimension.value === 'staff') return 12
    if (dimension.value === 'team') return 6
    if (dimension.value === 'group') return 4
    return 3
  })

  const topRef = ref<HTMLElement>()
  const bottomRef = ref<HTMLElement>()
  let topChart: ReturnType<typeof echarts.init> | null = null
  let bottomChart: ReturnType<typeof echarts.init> | null = null
  let resizeObs: ResizeObserver | null = null

  function horizontalBarOption(rows: MetricRankRow[], color: string): EChartsOption {
    const ordered = [...rows].reverse()
    return {
      grid: { left: 72, right: 48, top: 8, bottom: 8 },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const list = params as Array<{ name: string; value: number; seriesName: string }>
          const p = list[0]
          if (!p) return ''
          const row = rows.find((r) => r.name === p.name)
          const diff = row ? row.diff : 0
          return `${p.name}<br/>${activeDef.value.label}：${p.value}${activeDef.value.unit}<br/>较均值：${diff >= 0 ? '+' : ''}${diff}`
        }
      },
      xAxis: { type: 'value', splitLine: { lineStyle: { type: 'dashed' } } },
      yAxis: {
        type: 'category',
        data: ordered.map((r) => r.name),
        axisLabel: { width: 64, overflow: 'truncate' }
      },
      series: [
        {
          type: 'bar',
          barMaxWidth: 14,
          data: ordered.map((r) => ({
            value: r.value,
            itemStyle: {
              color: r.highlighted ? '#409eff' : color,
              borderRadius: [0, 4, 4, 0]
            }
          })),
          label: {
            show: true,
            position: 'right',
            formatter: (p: { value: number }) => `${p.value}${activeDef.value.unit}`,
            fontSize: 11
          }
        }
      ]
    }
  }

  function renderCharts() {
    if (!topRef.value || !bottomRef.value) return
    if (!topChart) topChart = echarts.init(topRef.value)
    if (!bottomChart) bottomChart = echarts.init(bottomRef.value)
    topChart.setOption(horizontalBarOption(rankData.value.top, '#10b981'), true)
    bottomChart.setOption(horizontalBarOption(rankData.value.bottom, '#f56c6c'), true)
    topChart.off('click')
    bottomChart.off('click')
    topChart.on('click', (params) => {
      if (params.componentType === 'series' && params.name) {
        emit('bar-click', { name: String(params.name), pane: 'top' })
      }
    })
    bottomChart.on('click', (params) => {
      if (params.componentType === 'series' && params.name) {
        emit('bar-click', { name: String(params.name), pane: 'bottom' })
      }
    })
  }

  function onResize() {
    topChart?.resize()
    bottomChart?.resize()
  }

  watch(
    () => [props.variant, props.highlightName, rankData.value],
    async () => {
      await nextTick()
      renderCharts()
    },
    { deep: true }
  )

  onMounted(async () => {
    await nextTick()
    renderCharts()
    resizeObs = new ResizeObserver(() => onResize())
    if (topRef.value) resizeObs.observe(topRef.value)
    if (bottomRef.value) resizeObs.observe(bottomRef.value)
    window.addEventListener('resize', onResize)
  })

  onBeforeUnmount(() => {
    resizeObs?.disconnect()
    window.removeEventListener('resize', onResize)
    topChart?.dispose()
    bottomChart?.dispose()
  })
</script>

<style scoped lang="scss">
  .section-card {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;

    :deep(.el-card__body) {
      padding: 16px 20px;
    }
  }

  .section-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 8px;
  }

  .section-title {
    font-size: 15px;
    font-weight: 600;
  }

  .header-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
  }

  .hint-click {
    margin-bottom: 4px;
    font-size: 12px;
    color: var(--el-color-primary);
  }

  .meta-line {
    margin: 0 0 12px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .chart-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
  }

  .pane-title {
    margin-bottom: 4px;
    font-size: 13px;
    font-weight: 500;
    color: var(--el-text-color-regular);
  }

  .chart-box {
    height: 280px;
  }

  @media (max-width: 1200px) {
    .chart-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
