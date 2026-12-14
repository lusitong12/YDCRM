<template>
  <ElDrawer :model-value="modelValue" size="720px" append-to-body destroy-on-close @close="emit('update:modelValue', false)">
    <template #header>
      <div class="hdr">{{ title }}</div>
    </template>
    <ElTable :data="rows" border stripe size="small" max-height="520">
      <ElTableColumn prop="nickname" label="昵称" width="96" />
      <ElTableColumn prop="staff" label="归属业务员" width="108" />
      <ElTableColumn prop="step" label="所处环节" width="108" />
      <ElTableColumn prop="channel" label="渠道" width="100" show-overflow-tooltip />
      <ElTableColumn prop="orderNo" label="订单号" width="140" show-overflow-tooltip />
      <ElTableColumn label="金额" width="96" align="right">
        <template #default="{ row }">{{ row.amount ? `¥${row.amount}` : '—' }}</template>
      </ElTableColumn>
      <ElTableColumn prop="payTime" label="支付时间" width="148" />
      <ElTableColumn label="操作" width="112" fixed="right">
        <template #default="{ row }">
          <ElButton link type="primary" @click="onStar(row.customerId)">行为星空</ElButton>
          <ElButton v-if="row.orderNo" link type="primary" @click="onOrder">订单</ElButton>
        </template>
      </ElTableColumn>
    </ElTable>
  </ElDrawer>
</template>

<script setup lang="ts">
  import { ElMessage } from 'element-plus'
  import type { NpConvertCustomerRow } from '@/types/new-purchase-drill'

  defineProps<{
    modelValue: boolean
    title: string
    rows: NpConvertCustomerRow[]
  }>()

  const emit = defineEmits<{
    'update:modelValue': [boolean]
    star: [customerId: string]
  }>()

  function onStar(customerId: string) {
    emit('star', customerId)
  }

  function onOrder() {
    ElMessage.info('跳转订单管理（原型占位）')
  }
</script>

<style scoped lang="scss">
  .hdr {
    font-weight: 600;
  }
</style>