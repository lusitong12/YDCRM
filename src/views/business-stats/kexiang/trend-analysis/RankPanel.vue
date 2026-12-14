<template>
  <div class="rank-panel">
    <div class="rank-panel-title">{{ title }}</div>
    <div ref="chartRef" class="rank-chart" />
    <ElTable :data="list" size="small" max-height="260">
      <ElTableColumn prop="rank" label="排名" width="60" />
      <ElTableColumn label="名称" min-width="120">
        <template #default="{ row }">
          <span :class="{ current: row.isCurrent }">
            {{ row.name }}
            <span v-if="row.isCurrent">★</span>
          </span>
        </template>
      </ElTableColumn>
      <ElTableColumn prop="value" label="指标值" width="90" />
      <ElTableColumn prop="avg" label="均值" width="80" />
      <ElTableColumn label="对比差值" width="100">
        <template #default="{ row }">
          <span :class="row.diff > 0 ? 'up' : row.diff < 0 ? 'down' : ''">{{ row.diff }}</span>
        </template>
      </ElTableColumn>
    </ElTable>
  </div>
</template>

<script setup lang="ts">
  import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
  import type { RankItem } from '@/types/kexiang-report'
  import { echarts } from '@/utils/echarts'
  import { buildRankOption, ensureChart } from './chart-options'

  defineOptions({ name: 'KexiangRankPanel' })

  const props = defineProps<{ title: string; list: RankItem[]; color: string }>()
  const chartRef = ref<HTMLDivElement>()
  let chart: echarts.ECharts | null = null

  function render() {
    chart = ensureChart(chartRef.value, chart)
    chart?.setOption(buildRankOption(props.list, props.color))
  }

  watch(() => props.list, render, { deep: true })

  onMounted(render)
  onBeforeUnmount(() => chart?.dispose())

  defineExpose({ resize: () => chart?.resize() })
</script>

<style lang="scss" scoped>
  .rank-panel-title {
    font-size: 14px;
    margin-bottom: 8px;
  }

  .rank-chart {
    height: 220px;
    margin-bottom: 8px;
  }

  .current {
    color: var(--el-color-primary);
    font-weight: 600;
  }

  .up {
    color: #67c23a;
  }

  .down {
    color: #f56c6c;
  }
</style>
