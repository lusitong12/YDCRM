<template>
  <ElTableColumn
    prop="termName"
    min-width="120"
    show-overflow-tooltip
    :class-name="cellClass"
    label-class-name="np-term-block-start np-header-metric-row"
  >
    <template #header>
      <StatColumnHeader label="期次名称" :tip="TERM_NAME_COLUMN_TIP" />
    </template>
  </ElTableColumn>
</template>

<script setup lang="ts">
  import { TERM_NAME_COLUMN_TIP } from '@/constants/new-purchase-metric-tips'
  import StatColumnHeader from './StatColumnHeader.vue'

  defineProps<{
    cellClass?: string
  }>()
</script>
