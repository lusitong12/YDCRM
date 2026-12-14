<template>
  <ElTableColumn
    align="center"
    :label-class-name="`${toneClass} np-header-group-row${inboundPairStart ? ' np-inbound-pair-start' : ''}`"
  >
    <template #header>
      <StatColumnHeader :label="label" :tip="groupTip" />
    </template>
    <ElTableColumn
      v-for="(scope, scopeIndex) in scopes"
      :key="scope.key"
      align="center"
      :label-class-name="`${toneClass} np-header-scope-row`"
    >
      <template #header>
        <StatColumnHeader :label="scope.title" :tip="scope.tip" />
      </template>
      <ElTableColumn
        v-for="(col, colIndex) in scope.columns"
        :key="col.prop"
        :prop="col.prop"
        min-width="88"
        align="right"
        sortable="custom"
        :class-name="columnClass(scopeIndex, colIndex)"
        :label-class-name="`${columnClass(scopeIndex, colIndex)} np-header-metric-row`"
      >
        <template #header>
          <StatColumnHeader :label="col.label" :tip="col.tip" />
        </template>
        <template #default="{ row }">{{ col.format(row[prefix][scope.key], row) }}</template>
      </ElTableColumn>
    </ElTableColumn>
  </ElTableColumn>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { DUAL_SCOPE_HEADER_TIPS } from '@/constants/new-purchase-metric-tips'
  import StatColumnHeader from './StatColumnHeader.vue'
  import { buildDualScopePerfColumns } from './perf-metric-column-defs'

  const props = withDefaults(
    defineProps<{
      label: string
      prefix: 'fresh' | 'repeat'
      groupTip: string
      showDeleteRate?: boolean
      termScopeTitle?: string
      periodScopeTitle?: string
      /** 进线资源组左侧分割（新资源/重复进线成组） */
      inboundPairStart?: boolean
    }>(),
    {
      termScopeTitle: '完班数据',
      periodScopeTitle: '本月数据'
    }
  )

  const toneClass = computed(() => `np-metric-tone--${props.prefix}`)

  function columnClass(scopeIndex: number, colIndex: number) {
    const tone = toneClass.value
    if (scopeIndex === 0 && colIndex === 0) {
      const start = `${tone} np-metric-tone-start`
      return props.inboundPairStart ? `${start} np-inbound-pair-start` : start
    }
    return tone
  }

  const periodScopeTip = computed(() =>
    props.periodScopeTitle === '本月数据' || props.periodScopeTitle === '当月数据'
      ? DUAL_SCOPE_HEADER_TIPS.periodTermMode
      : DUAL_SCOPE_HEADER_TIPS.period
  )

  const scopes = computed(() => [
    {
      key: 'termComplete' as const,
      title: props.termScopeTitle,
      tip: DUAL_SCOPE_HEADER_TIPS.termComplete,
      columns: buildDualScopePerfColumns(props.prefix, 'termComplete', {
        showDeleteRate: props.showDeleteRate
      })
    },
    {
      key: 'period' as const,
      title: props.periodScopeTitle,
      tip: periodScopeTip.value,
      columns: buildDualScopePerfColumns(props.prefix, 'period', {
        showDeleteRate: props.showDeleteRate
      })
    }
  ])
</script>
