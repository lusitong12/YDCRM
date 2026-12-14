<template>
  <ElTableColumn align="center" :label-class-name="toneClass">
    <template #header>
      <StatColumnHeader :label="label" :tip="groupTip" />
    </template>
    <ElTableColumn
      v-for="(col, index) in metricColumns"
      :key="col.prop"
      :prop="col.prop"
      min-width="82"
      align="right"
      sortable="custom"
      :class-name="columnClass(index)"
      :label-class-name="columnClass(index)"
    >
      <template #header>
        <StatColumnHeader :label="col.label" :tip="col.tip" />
      </template>
      <template #default="{ row }">{{ col.format(row.tracking[prefix]) }}</template>
    </ElTableColumn>
  </ElTableColumn>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { trackingFieldTip } from '@/constants/new-purchase-metric-tips'
  import StatColumnHeader from './StatColumnHeader.vue'
  import type { TrackingProcessSlice } from '@/types/new-purchase-dimension-stats'

  const props = defineProps<{
    label: string
    prefix: 'total' | 'fresh' | 'stock' | 'repeat'
    groupTip: string
  }>()

  const toneClass = computed(() => `np-metric-tone--${props.prefix}`)

  function columnClass(index: number) {
    return index === 0 ? `${toneClass.value} np-metric-tone-start` : toneClass.value
  }

  function percent(value: number) {
    return `${value.toFixed(1)}%`
  }

  const metricColumns = computed(() => {
    const g = props.prefix
    const fields = ['inbound', 'bubbleCount', 'bubbleRate', 'deleteCount', 'deleteRate'] as const
    const labels: Record<(typeof fields)[number], string> = {
      inbound: '进线量',
      bubbleCount: '冒泡量',
      bubbleRate: '冒泡率',
      deleteCount: '删微量',
      deleteRate: '删微率'
    }
    return fields.map((field, index) => ({
      prop: `tracking.${g}.${field}`,
      field,
      label: labels[field],
      tip: trackingFieldTip(g, field),
      format: (s: TrackingProcessSlice) =>
        field === 'bubbleRate' || field === 'deleteRate' ? percent(s[field]) : String(s[field]),
      index
    }))
  })
</script>
