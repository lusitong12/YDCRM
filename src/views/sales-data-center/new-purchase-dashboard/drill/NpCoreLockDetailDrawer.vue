<template>
  <ElDrawer :model-value="modelValue" size="680px" append-to-body destroy-on-close @close="emit('update:modelValue', false)">
    <template #header>
      <div class="hdr">上锁点击用户明细 · {{ date }}</div>
    </template>
    <ElTable :data="rows" border stripe size="small" max-height="520">
      <ElTableColumn prop="crmId" label="CRM ID" width="100" />
      <ElTableColumn prop="nickname" label="昵称" width="96" />
      <ElTableColumn prop="firstAddWecom" label="是否首次加微" width="120" />
      <ElTableColumn prop="addTime" label="加微时间" width="148" />
      <ElTableColumn label="活码查看" width="96">
        <template #default="{ row }">{{ row.qrcodeView ? '是' : '否' }}</template>
      </ElTableColumn>
      <ElTableColumn label="活码保存" width="96">
        <template #default="{ row }">{{ row.codeSave ? '是' : '否' }}</template>
      </ElTableColumn>
      <ElTableColumn label="跳转小程序" width="108">
        <template #default="{ row }">{{ row.miniapp ? '是' : '否' }}</template>
      </ElTableColumn>
    </ElTable>
  </ElDrawer>
</template>

<script setup lang="ts">
  import type { NpCoreLockDetailRow } from '@/types/new-purchase-drill'

  defineProps<{
    modelValue: boolean
    date: string
    rows: NpCoreLockDetailRow[]
  }>()

  const emit = defineEmits<{ 'update:modelValue': [boolean] }>()
</script>

<style scoped lang="scss">
  .hdr {
    font-weight: 600;
  }
</style>