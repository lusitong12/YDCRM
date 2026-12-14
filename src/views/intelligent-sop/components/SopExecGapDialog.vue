<template>
  <ElDialog :model-value="visible" :title="title" width="720px" @close="emit('close')">
    <ElTable :data="rows" empty-text="这一天没有此类任务">
      <ElTableColumn prop="termName" label="期次名称" min-width="160" show-overflow-tooltip />
      <ElTableColumn prop="staffName" label="服务员工" width="100" />
      <ElTableColumn prop="plannedSendAt" label="计划发送时间" width="130" />
      <ElTableColumn prop="reason" label="原因" min-width="140" />
    </ElTable>
    <template #footer>
      <ElButton @click="emit('close')">关闭</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import type { SopExecGapRow } from '@/utils/intelligent-sop-exec-report'

  defineOptions({ name: 'SopExecGapDialog' })

  defineProps<{
    visible: boolean
    title: string
    rows: SopExecGapRow[]
  }>()

  const emit = defineEmits<{ close: [] }>()
</script>
