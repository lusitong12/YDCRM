<template>
  <ElCard shadow="never" class="module-card">
    <template #header>
      <div class="hdr">
        <span class="title">B · 业绩与完班（当期/库存占比 · 完班三率）</span>
        <ElButton size="small" link type="primary" @click="emit('orders')">订单管理</ElButton>
      </div>
    </template>
    <ElTable :data="rows" border stripe size="small">
      <ElTableColumn prop="className" label="班次" min-width="120" show-overflow-tooltip fixed />
      <ElTableColumn label="目标达成" width="96" align="right">
        <template #default="{ row }">
          <span :class="{ warn: row.targetRate < 80 }">{{ row.targetRate }}%</span>
        </template>
      </ElTableColumn>
      <ElTableColumn label="目标/实收(万)" width="130" align="right">
        <template #default="{ row }">{{ row.targetAmount }} / {{ row.actualAmount }}</template>
      </ElTableColumn>
      <ElTableColumn label="当期占比" width="88" align="right">
        <template #default="{ row }">{{ row.currentSharePct }}%</template>
      </ElTableColumn>
      <ElTableColumn label="库存占比" width="88" align="right">
        <template #default="{ row }">{{ row.stockSharePct }}%</template>
      </ElTableColumn>
      <ElTableColumn label="完班支付率" width="100" align="right">
        <template #default="{ row }">{{ row.completePayRate }}%</template>
      </ElTableColumn>
      <ElTableColumn label="完班开通率" width="100" align="right">
        <template #default="{ row }">{{ row.completeOpenRate }}%</template>
      </ElTableColumn>
      <ElTableColumn label="支付R" width="72" align="right">
        <template #default="{ row }">{{ row.completePayR }}</template>
      </ElTableColumn>
      <ElTableColumn label="开通R" width="72" align="right">
        <template #default="{ row }">{{ row.completeOpenR }}</template>
      </ElTableColumn>
    </ElTable>
  </ElCard>
</template>

<script setup lang="ts">
  import type { UpgradePerfCompleteRow } from '@/types/upgrade-dashboard'

  defineProps<{ rows: UpgradePerfCompleteRow[] }>()
  const emit = defineEmits<{ orders: [] }>()
</script>

<style scoped lang="scss">
  .module-card {
    border: none !important;
    border-radius: 12px;
  }

  .hdr {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
  }

  .title {
    font-weight: 600;
  }

  .warn {
    color: var(--el-color-danger);
    font-weight: 600;
  }
</style>