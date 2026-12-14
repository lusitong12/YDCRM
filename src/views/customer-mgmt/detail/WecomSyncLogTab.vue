<template>
  <div class="detail-log-panel">
    <div class="panel-title">
      <span>企微标签同步日志</span>
      <ElTooltip content="仅展示从CRM同步到企微的记录" placement="top">
        <ElIcon class="tip-icon"><QuestionFilled /></ElIcon>
      </ElTooltip>
    </div>
    <ElTable v-loading="loading" :data="tableData" empty-text="暂无同步日志">
      <ElTableColumn prop="action" label="同步动作" min-width="110" show-overflow-tooltip />
      <ElTableColumn prop="wecomPath" label="企微路径" min-width="110" show-overflow-tooltip />
      <ElTableColumn prop="beforeValue" label="原企微标识" min-width="130" show-overflow-tooltip>
        <template #default="{ row }">{{ row.beforeValue || '-' }}</template>
      </ElTableColumn>
      <ElTableColumn prop="afterValue" label="同步后企微标识" min-width="140" show-overflow-tooltip>
        <template #default="{ row }">{{ row.afterValue || '-' }}</template>
      </ElTableColumn>
      <ElTableColumn prop="expectedValue" label="应同步企微标识" min-width="140" show-overflow-tooltip>
        <template #default="{ row }">{{ row.expectedValue || '-' }}</template>
      </ElTableColumn>
      <ElTableColumn label="是否截取" width="90">
        <template #default="{ row }">{{ row.truncated ? '是' : '否' }}</template>
      </ElTableColumn>
      <ElTableColumn prop="serviceDept" label="服务部门" min-width="150" show-overflow-tooltip />
      <ElTableColumn prop="serviceSales" label="服务销售" min-width="100" show-overflow-tooltip />
      <ElTableColumn prop="updateTime" label="标签更新时间" min-width="160" />
    </ElTable>
  </div>
</template>

<script setup lang="ts">
  import { QuestionFilled } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { onMounted, ref, watch } from 'vue'
  import { fetchWecomSyncLogs } from '@/api/sop-task'
  import type { WecomSyncLog } from '@/types/sop-task'

  const props = defineProps<{ customerId: number }>()

  const loading = ref(false)
  const tableData = ref<WecomSyncLog[]>([])

  async function loadList() {
    if (!props.customerId) return
    loading.value = true
    try {
      const res = await fetchWecomSyncLogs(props.customerId)
      tableData.value = res.data || []
    } catch (error: any) {
      ElMessage.error(error?.message || '加载企微同步日志失败')
    } finally {
      loading.value = false
    }
  }

  watch(
    () => props.customerId,
    () => loadList()
  )

  onMounted(() => loadList())
</script>

<style scoped lang="scss">
  .panel-title {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 12px;
    font-size: 14px;
    font-weight: 500;
  }

  .tip-icon {
    color: var(--el-text-color-secondary);
    cursor: help;
  }
</style>
