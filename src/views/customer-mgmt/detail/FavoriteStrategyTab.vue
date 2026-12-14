<template>
  <div class="detail-log-panel">
    <ElTable v-loading="loading" :data="tableData" empty-text="暂无收藏策略">
      <ElTableColumn prop="strategyName" label="策略名称" min-width="180" show-overflow-tooltip />
      <ElTableColumn prop="favoriteTime" label="收藏时间" min-width="160" />
      <ElTableColumn label="近30天收益率" min-width="130">
        <template #default="{ row }">
          <span :class="{ 'is-negative': row.return30d < 0 }">
            {{ formatReturn(row.return30d) }}
          </span>
        </template>
      </ElTableColumn>
      <ElTableColumn label="近60天收益率" min-width="130">
        <template #default="{ row }">
          <span :class="{ 'is-negative': row.return60d < 0 }">
            {{ formatReturn(row.return60d) }}
          </span>
        </template>
      </ElTableColumn>
    </ElTable>
  </div>
</template>

<script setup lang="ts">
  import { ElMessage } from 'element-plus'
  import { onMounted, ref, watch } from 'vue'
  import { fetchFavoriteStrategies } from '@/api/sop-task'
  import type { FavoriteStrategy } from '@/types/sop-task'

  const props = defineProps<{ customerId: number }>()

  const loading = ref(false)
  const tableData = ref<FavoriteStrategy[]>([])

  function formatReturn(value: number) {
    return `${(value * 100).toFixed(2)}%`
  }

  async function loadList() {
    if (!props.customerId) return
    loading.value = true
    try {
      const res = await fetchFavoriteStrategies(props.customerId)
      tableData.value = res.data || []
    } catch (error: any) {
      ElMessage.error(error?.message || '加载收藏策略失败')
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
  .is-negative {
    color: var(--el-color-danger);
  }
</style>
