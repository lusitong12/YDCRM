<template>
  <ElTableColumn
    align="center"
    :label-class-name="`${toneClass} np-header-group-row${termBlockStart ? ' np-term-block-group' : ''}${inboundPairStart ? ' np-inbound-pair-start' : ''}${inboundPairEnd ? ' np-inbound-pair-end' : ''}`"
  >
    <template #header>
      <StatColumnHeader :label="label" :tip="groupTip" />
    </template>
    <template v-if="compactHeader">
      <ElTableColumn
        v-for="(col, index) in metricColumns"
        :key="col.prop"
        :prop="col.prop"
        min-width="88"
        align="right"
        sortable="custom"
        :class-name="columnClass(index)"
        :label-class-name="`${columnClass(index)} np-header-metric-row`"
      >
        <template #header>
          <StatColumnHeader :label="col.label" :tip="col.tip" />
        </template>
        <template #default="{ row }">{{ col.format(resolveSlice(row), row) }}</template>
      </ElTableColumn>
    </template>
    <ElTableColumn v-else align="center" :label-class-name="`${toneClass} np-header-scope-row`">
      <template #header>
        <StatColumnHeader :label="scopeLabel" :tip="scopeTip" />
      </template>
      <ElTableColumn
        v-for="(col, index) in metricColumns"
        :key="col.prop"
        :prop="col.prop"
        min-width="88"
        align="right"
        sortable="custom"
        :class-name="columnClass(index)"
        :label-class-name="`${columnClass(index)} np-header-metric-row`"
      >
        <template #header>
          <StatColumnHeader :label="col.label" :tip="col.tip" />
        </template>
        <template #default="{ row }">{{ col.format(resolveSlice(row), row) }}</template>
      </ElTableColumn>
    </ElTableColumn>
  </ElTableColumn>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { PERIOD_ONLY_SCOPE_TIP } from '@/constants/new-purchase-metric-tips'
  import StatColumnHeader from './StatColumnHeader.vue'
  import { buildSingleScopePerfColumns } from './perf-metric-column-defs'
  import type { DimensionStatRow, ResourceMetricSlice } from '@/types/new-purchase-dimension-stats'

  const props = defineProps<{
    label: string
    prefix: 'total' | 'fresh' | 'stock' | 'repeat' | 'freshRepeat'
    groupTip: string
    showDeleteRate?: boolean
    /** 综合数据：退款 + 目标R / 周期综合R（Wiki 52659487） */
    showWikiRefundR?: boolean
    sliceFromRow?: (row: DimensionStatRow) => ResourceMetricSlice
    /** 二级表头：默认「周期数据」；完班块用「完班数据」 */
    scopeLabel?: string
    scopeTip?: string
    /** 完班口径区块首列，左侧加分割强调 */
    termBlockStart?: boolean
    /** 排序/导出用字段路径，如 fresh.period */
    metricPropPrefix?: string
    /** 新资源 / 重复进线 / 合并 列组视觉成组 */
    inboundPairStart?: boolean
    inboundPairEnd?: boolean
    /** 按月份等综合/库存：组头下直接挂指标列，不展示「周期数据」行 */
    compactHeader?: boolean
  }>()

  const scopeLabel = computed(() => props.scopeLabel ?? '周期数据')
  const scopeTip = computed(() => props.scopeTip ?? PERIOD_ONLY_SCOPE_TIP)

  function resolveSlice(row: DimensionStatRow): ResourceMetricSlice {
    if (props.sliceFromRow) return props.sliceFromRow(row)
    if (props.prefix === 'stock') return row.stock
    return row.total
  }

  const toneClass = computed(() => `np-metric-tone--${props.prefix}`)

  function columnClass(index: number) {
    const tone = toneClass.value
    if (index === 0) {
      const start = `${tone} np-metric-tone-start`
      if (props.termBlockStart) return `${start} np-term-block-start`
      if (props.inboundPairStart) return `${start} np-inbound-pair-start`
      return start
    }
    return tone
  }

  const metricColumns = computed(() =>
    buildSingleScopePerfColumns(props.prefix, {
      showDeleteRate: props.showDeleteRate,
      showWikiRefundR: props.showWikiRefundR,
      propPrefix: props.metricPropPrefix
    })
  )
</script>

