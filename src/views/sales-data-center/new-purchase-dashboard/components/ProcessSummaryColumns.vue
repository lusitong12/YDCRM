<template>
  <ElTableColumn align="center" label-class-name="np-process-summary-group">
    <template #header>
      <StatColumnHeader :label="groupLabel" :tip="groupTip" />
    </template>
    <ElTableColumn
      v-for="col in columns"
      :key="col.prop"
      :prop="col.prop"
      :min-width="col.width"
      align="right"
      sortable="custom"
      label-class-name="np-header-metric-row"
    >
      <template #header>
        <StatColumnHeader :label="col.label" :tip="col.tip" />
      </template>
      <template #default="{ row }">{{ col.format(row) }}</template>
    </ElTableColumn>
  </ElTableColumn>
</template>

<script setup lang="ts">
  import { PROCESS_SUMMARY_TIPS } from '@/constants/new-purchase-metric-tips'
  import StatColumnHeader from './StatColumnHeader.vue'
  import type { DimensionStatRow } from '@/types/new-purchase-dimension-stats'

  const groupLabel = '过程摘要'
  const groupTip = PROCESS_SUMMARY_TIPS.group

  const columns = [
    {
      prop: 'processSummary.dialCount',
      label: '拨打量',
      width: 88,
      tip: PROCESS_SUMMARY_TIPS.dialCount,
      format: (row: DimensionStatRow) => String(row.processSummary.dialCount)
    },
    {
      prop: 'processSummary.dialPerCap',
      label: '人均拨打',
      width: 92,
      tip: PROCESS_SUMMARY_TIPS.dialPerCap,
      format: (row: DimensionStatRow) => row.processSummary.dialPerCap.toFixed(1)
    },
    {
      prop: 'processSummary.bubbleRate',
      label: '冒泡率',
      width: 88,
      tip: PROCESS_SUMMARY_TIPS.bubbleRate,
      format: (row: DimensionStatRow) => `${row.processSummary.bubbleRate.toFixed(1)}%`
    },
    {
      prop: 'processSummary.deleteRate',
      label: '删微率',
      width: 88,
      tip: PROCESS_SUMMARY_TIPS.deleteRate,
      format: (row: DimensionStatRow) => `${row.processSummary.deleteRate.toFixed(1)}%`
    },
    {
      prop: 'processSummary.keyAttendRate',
      label: '关键节到课率',
      width: 104,
      tip: PROCESS_SUMMARY_TIPS.keyAttendRate,
      format: (row: DimensionStatRow) => `${row.processSummary.keyAttendRate.toFixed(1)}%`
    }
  ]
</script>