<template>
  <ElCard shadow="never" class="section-card">
    <div class="head">
      <div class="section-title">理念课进度</div>
      <span v-if="data.tip" class="tip">{{ data.tip }}</span>
    </div>
    <div class="stat-row">
      <div class="stat">
        <div class="stat-label">合计到课节数</div>
        <div class="stat-value">{{ data.totalLessons }}</div>
      </div>
      <div class="stat">
        <div class="stat-label">人均节数</div>
        <div class="stat-value">{{ data.avgPerCustomer }}</div>
      </div>
      <div class="stat">
        <div class="stat-label">≥{{ data.thresholdN }} 节客户</div>
        <div class="stat-value">{{ data.geNCount }}</div>
      </div>
    </div>
    <div class="list-title">理念课偏少 · 建议催课</div>
    <ElTable :data="data.lowList" size="small">
      <ElTableColumn prop="nickname" label="客户" min-width="100" />
      <ElTableColumn prop="layer" label="分级" width="80" align="center" />
      <ElTableColumn prop="lessonCount" label="已上节数" width="100" align="right" />
      <ElTableColumn label="操作" width="100">
        <template #default="{ row }">
          <ElButton link type="primary" @click="emit('open-star', row.customerId)">行为</ElButton>
        </template>
      </ElTableColumn>
    </ElTable>
  </ElCard>
</template>

<script setup lang="ts">
  import type { ConceptCourseBlock } from '@/types/sales-dashboard'

  defineProps<{ data: ConceptCourseBlock }>()
  const emit = defineEmits<{
    'open-star': [customerId: string]
  }>()
  defineOptions({ name: 'PersonalConceptCourseCard' })
</script>

<style scoped lang="scss">
  .section-card {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;

    :deep(.el-card__body) {
      padding: 16px 20px;
    }
  }

  .head {
    display: flex;
    align-items: baseline;
    gap: 12px;
    margin-bottom: 12px;
  }

  .section-title {
    font-size: 15px;
    font-weight: 600;
  }

  .tip {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .stat-row {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    margin-bottom: 14px;
  }

  .stat {
    padding: 12px;
    border-radius: 10px;
    background: var(--el-fill-color-light);
  }

  .stat-label {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .stat-value {
    margin-top: 4px;
    font-size: 22px;
    font-weight: 700;
  }

  .list-title {
    margin-bottom: 8px;
    font-size: 13px;
    font-weight: 600;
  }
</style>
