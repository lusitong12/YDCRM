<template>
  <ElTableColumn prop="name" :label="nameLabel" min-width="88" fixed show-overflow-tooltip />
  <ElTableColumn
    v-if="dimension !== 'center'"
    prop="centerName"
    label="中心"
    min-width="108"
    show-overflow-tooltip
  />
  <ElTableColumn
    v-if="dimension === 'staff'"
    prop="deptName"
    label="所在部门"
    min-width="100"
    fixed
    show-overflow-tooltip
  />
  <ElTableColumn
    v-else-if="dimension === 'group'"
    prop="deptName"
    label="部门"
    min-width="96"
    show-overflow-tooltip
  />
  <ElTableColumn
    v-else-if="dimension === 'team'"
    prop="deptName"
    label="部门"
    min-width="96"
    show-overflow-tooltip
  />
  <ElTableColumn
    v-if="dimension === 'team'"
    prop="groupName"
    label="组"
    min-width="96"
    show-overflow-tooltip
  />
  <ElTableColumn
    v-if="showChannelColumn"
    prop="channelName"
    label="渠道名称"
    min-width="108"
    fixed
    show-overflow-tooltip
  />
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import type { SalesDimension } from '@/types/new-purchase-dimension-stats'

  const props = defineProps<{
    dimension: SalesDimension
    showChannelColumn?: boolean
  }>()

  const nameLabel = computed(() => {
    const map: Record<SalesDimension, string> = {
      center: '中心',
      dept: '部门',
      group: '组',
      team: '小组',
      staff: '员工'
    }
    return map[props.dimension]
  })
</script>
