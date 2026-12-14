<template>
  <!-- 兼容旧抽屉入口：内嵌 SyncLogPanel -->
  <ElDrawer
    :model-value="visible"
    title="同步日志"
    size="860px"
    destroy-on-close
    @update:model-value="emit('update:visible', $event)"
  >
    <SyncLogPanel v-if="visible" :strategy-id="strategyId || null" />
  </ElDrawer>
</template>

<script setup lang="ts">
  import SyncLogPanel from './SyncLogPanel.vue'

  defineProps<{
    visible: boolean
    strategyId: number
  }>()

  const emit = defineEmits<{
    'update:visible': [value: boolean]
  }>()
</script>
