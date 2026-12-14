<template>
  <ElCard shadow="never" class="section-card">
    <div class="section-title">重点客户行为</div>
    <ElTable :data="rows" empty-text="暂无重点客户">
      <ElTableColumn prop="nickname" label="客户" min-width="100">
        <template #default="{ row }">
          <ElButton link type="primary" @click="emit('open-star', row.customerId)">
            {{ row.nickname }}
          </ElButton>
        </template>
      </ElTableColumn>
      <ElTableColumn prop="ownerName" label="所属销售" width="100" />
      <ElTableColumn prop="layer" label="分层" width="70" align="center" />
      <ElTableColumn prop="reason" label="触发原因" min-width="120">
        <template #default="{ row }">
          <ElTag size="small" type="danger">{{ row.reason }}</ElTag>
        </template>
      </ElTableColumn>
      <ElTableColumn label="精简轨迹" min-width="180">
        <template #default="{ row }">
          <div class="trail">
            <span v-for="(t, i) in row.trail" :key="`${row.customerId}-${i}`" class="dot">
              {{ t }}
            </span>
          </div>
        </template>
      </ElTableColumn>
      <ElTableColumn prop="lastActionTime" label="最近时间" width="160" />
      <ElTableColumn label="操作" width="110" fixed="right">
        <template #default="{ row }">
          <ElButton link type="primary" @click="emit('open-star', row.customerId)"
            >行为星空</ElButton
          >
        </template>
      </ElTableColumn>
    </ElTable>
  </ElCard>
</template>

<script setup lang="ts">
  import type { FocusCustomerRow } from '@/types/sales-dashboard'

  defineProps<{ rows: FocusCustomerRow[] }>()
  const emit = defineEmits<{ 'open-star': [customerId: string] }>()
  defineOptions({ name: 'LeaderFocusCustomers' })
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

  .section-title {
    margin-bottom: 12px;
    font-size: 15px;
    font-weight: 600;
  }

  .trail {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .dot {
    padding: 2px 8px;
    border-radius: 999px;
    background: var(--el-fill-color);
    font-size: 12px;
  }
</style>
