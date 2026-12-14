<template>
  <div class="rank-grid">
    <ElCard shadow="never" class="section-card">
      <div class="section-title">排行 Top</div>
      <ElTable :data="top" size="small" @row-click="onRowClick">
        <ElTableColumn prop="name" label="名称" min-width="90">
          <template #default="{ row }">
            <ElButton link type="primary">{{ row.name }}</ElButton>
          </template>
        </ElTableColumn>
        <ElTableColumn prop="attendRate" label="到课率" width="80" align="center" />
        <ElTableColumn prop="bubbleRate" label="冒泡率" width="80" align="center" />
        <ElTableColumn prop="dealCount" label="成交" width="70" align="center" />
      </ElTable>
    </ElCard>
    <ElCard shadow="never" class="section-card">
      <div class="section-title">排行 Bottom（需辅导）</div>
      <ElTable :data="bottom" size="small" @row-click="onRowClick">
        <ElTableColumn prop="name" label="名称" min-width="90">
          <template #default="{ row }">
            <ElButton link type="primary">{{ row.name }}</ElButton>
          </template>
        </ElTableColumn>
        <ElTableColumn prop="attendRate" label="到课率" width="80" align="center" />
        <ElTableColumn prop="timeoutRate" label="超时率" width="80" align="center" />
        <ElTableColumn prop="dealCount" label="成交" width="70" align="center" />
      </ElTable>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import type { RankRow } from '@/types/sales-dashboard'

  defineProps<{ top: RankRow[]; bottom: RankRow[] }>()
  const emit = defineEmits<{ drill: [row: RankRow] }>()
  defineOptions({ name: 'LeaderRankTables' })

  function onRowClick(row: RankRow) {
    emit('drill', row)
  }
</script>

<style scoped lang="scss">
  .rank-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
  }

  .section-card {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;

    :deep(.el-card__body) {
      padding: 16px 20px;
    }
  }

  .section-title {
    margin-bottom: 12px;
    font-size: 15px;
    font-weight: 600;
  }

  @media (max-width: 1200px) {
    .rank-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
