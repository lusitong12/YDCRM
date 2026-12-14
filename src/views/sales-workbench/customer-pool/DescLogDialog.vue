<template>
  <ElDialog
    :model-value="visible"
    :title="`企微描述变更日志 - ${customerName}`"
    width="720px"
    destroy-on-close
    @update:model-value="emit('update:visible', $event)"
  >
    <ElTable v-loading="loading" :data="list" empty-text="暂无描述变更日志">
      <ElTableColumn prop="beforeValue" label="原描述" min-width="140" show-overflow-tooltip>
        <template #default="{ row }">{{ row.beforeValue || '-' }}</template>
      </ElTableColumn>
      <ElTableColumn prop="afterValue" label="变更后描述" min-width="160" show-overflow-tooltip />
      <ElTableColumn prop="serviceSales" label="服务销售" width="100" />
      <ElTableColumn prop="updateTime" label="变更时间" width="170" />
    </ElTable>
  </ElDialog>
</template>

<script setup lang="ts">
  import type { WecomSyncLog } from '@/types/sop-task'

  defineProps<{
    visible: boolean
    customerName: string
    loading: boolean
    list: WecomSyncLog[]
  }>()

  const emit = defineEmits<{ 'update:visible': [boolean] }>()
</script>
