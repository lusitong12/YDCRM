<template>
  <ElCard shadow="never" class="section-card">
    <div class="section-title">{{ title }}</div>
    <ElTable :data="rows" empty-text="暂无待推进客户">
      <ElTableColumn prop="nickname" label="客户名称" min-width="100">
        <template #default="{ row }">
          <ElButton link type="primary" @click="emit('open-star', row.customerId)">
            {{ row.nickname }}
          </ElButton>
        </template>
      </ElTableColumn>
      <ElTableColumn prop="layer" label="等级" width="70" align="center" />
      <ElTableColumn prop="stage" label="当前阶段" min-width="110" show-overflow-tooltip />
      <ElTableColumn prop="source" label="来源" width="100" show-overflow-tooltip />
      <ElTableColumn prop="ownerName" label="负责人" width="90" />
      <ElTableColumn prop="amount" label="商机金额" width="100" />
      <ElTableColumn prop="nextFollowTime" label="下次跟进" width="160" />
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
  import type { DetailCustomerRow } from '@/types/sales-dashboard'

  withDefaults(defineProps<{ rows: DetailCustomerRow[]; title?: string }>(), {
    title: '待推进客户明细'
  })
  const emit = defineEmits<{ 'open-star': [customerId: string] }>()
  defineOptions({ name: 'DetailCustomerTable' })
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
