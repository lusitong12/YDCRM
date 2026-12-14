<template>
  <ElDrawer v-model="open" :title="title" size="520px" destroy-on-close>
    <div class="drawer-actions">
      <ElButton size="small" @click="onExport">导出</ElButton>
      <ElButton v-if="showPeak" size="small" type="primary" @click="emit('peak')">分钟峰值</ElButton>
      <ElButton v-if="showComments" size="small" @click="emit('comments')">评论导出</ElButton>
    </div>
    <ElTable :data="rows" border stripe size="small" max-height="calc(100vh - 180px)">
      <ElTableColumn
        v-for="col in columns"
        :key="col.prop"
        :prop="col.prop"
        :label="col.label"
        :width="col.width"
        :min-width="col.minWidth"
        show-overflow-tooltip
      />
    </ElTable>
  </ElDrawer>
</template>

<script setup lang="ts">
  import { ElMessage } from 'element-plus'
  import { computed } from 'vue'

  const props = defineProps<{
    modelValue: boolean
    title: string
    columns: { prop: string; label: string; width?: number; minWidth?: number }[]
    rows: Record<string, unknown>[]
    showPeak?: boolean
    showComments?: boolean
  }>()

  const emit = defineEmits<{
    'update:modelValue': [boolean]
    peak: []
    comments: []
  }>()

  const open = computed({
    get: () => props.modelValue,
    set: (v) => emit('update:modelValue', v)
  })

  function onExport() {
    ElMessage.success('已加入导出队列（原型 Mock）')
  }
</script>

<style scoped lang="scss">
  .drawer-actions {
    display: flex;
    gap: 8px;
    margin-bottom: 12px;
  }
</style>