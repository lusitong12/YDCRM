<template>
  <ElCard shadow="never" class="section-card">
    <div class="section-title">风险 / 待办客户</div>
    <ElTable :data="rows" empty-text="暂无风险客户">
      <ElTableColumn prop="nickname" label="客户昵称" min-width="100">
        <template #default="{ row }">
          <ElButton link type="primary" @click="emit('open-star', row.customerId)">
            {{ row.nickname }}
          </ElButton>
        </template>
      </ElTableColumn>
      <ElTableColumn prop="layer" label="分层" width="70" align="center" />
      <ElTableColumn prop="reason" label="触发原因" min-width="120">
        <template #default="{ row }">
          <ElTag size="small" type="danger">{{ row.reason }}</ElTag>
        </template>
      </ElTableColumn>
      <ElTableColumn prop="lastAction" label="最近行为" min-width="140" show-overflow-tooltip />
      <ElTableColumn prop="lastActionTime" label="时间" width="160" />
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
  import type { RiskCustomerRow } from '@/types/sales-dashboard'

  defineProps<{ rows: RiskCustomerRow[] }>()
  const emit = defineEmits<{ 'open-star': [customerId: string] }>()
  defineOptions({ name: 'PersonalRiskCustomers' })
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
</style>
