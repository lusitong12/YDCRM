<template>
  <ElCard shadow="never" class="customer-card">
    <ElForm :inline="true" class="filter" @submit.prevent>
      <ElFormItem label="客户编号">
        <ElInput v-model="form.customerId" clearable placeholder="精确搜索" />
      </ElFormItem>
      <ElFormItem label="昵称">
        <ElInput v-model="form.nickname" clearable placeholder="模糊搜索" />
      </ElFormItem>
      <ElFormItem label="继承业务员">
        <ElInput v-model="form.staff" clearable placeholder="模糊搜索" />
      </ElFormItem>
      <ElFormItem>
        <ElButton type="primary" @click="load">查询</ElButton>
        <ElButton :icon="Download" @click="onExport">导出</ElButton>
      </ElFormItem>
    </ElForm>
    <ElTable v-loading="loading" :data="rows" size="small" height="420">
      <ElTableColumn type="index" label="序号" width="60" fixed />
      <ElTableColumn prop="className" label="班次" width="110" fixed />
      <ElTableColumn prop="nickname" label="昵称" width="90" fixed />
      <ElTableColumn prop="customerId" label="客户编号" width="120" />
      <ElTableColumn prop="inheritDept" label="继承部门" min-width="160" />
      <ElTableColumn prop="inheritStaff" label="继承业务员" width="110" />
      <ElTableColumn prop="wecomIn7Days" label="7日内加微" width="110" />
      <ElTableColumn prop="wecomStatus" label="加微状态" width="100" />
      <ElTableColumn prop="bubbled" label="冒泡" width="80" />
      <ElTableColumn prop="installed" label="安软件" width="90" />
      <ElTableColumn prop="groupStatus" label="在群" width="90" />
      <ElTableColumn prop="liveCount" label="直播节数" width="90" />
      <ElTableColumn label="开通" width="80">
        <template #default="{ row }">{{ row.openTime ? '已开通' : '未开通' }}</template>
      </ElTableColumn>
      <ElTableColumn label="操作" width="80" fixed="right">
        <template #default="{ row }">
          <ElButton link type="primary" @click="open(row)">过程</ElButton>
        </template>
      </ElTableColumn>
      <template #empty>
        <ElEmpty description="暂无" />
      </template>
    </ElTable>

    <ElDialog v-model="visible" title="客户过程" width="640px">
      <template v-if="current">
        <p>当前归属：{{ current.currentDept }} / {{ current.currentStaff }}</p>
        <p>订单：{{ current.orderNo || '无' }}</p>
        <p>全款支付：{{ current.payTime || '-' }}，开通：{{ current.openTime || '-' }}</p>
        <p>出单业务员：{{ current.orderStaff || '-' }}</p>
        <p>是否进群：{{ current.inGroup }}，群里冒泡：{{ current.groupBubble }}</p>
        <p>直播：{{ current.liveDetail || '没有听课记录' }}</p>
        <p>录播：{{ current.replayDetail || '没有听课记录' }}</p>
      </template>
    </ElDialog>
  </ElCard>
</template>

<script setup lang="ts">
  import { Download } from '@element-plus/icons-vue'
  import { onMounted, reactive, ref } from 'vue'
  import { fetchRetransferCustomers } from '@/api/retransfer-dashboard'
  import type { RetransferCustomer } from '@/types/retransfer-dashboard'
  import { exportSheet } from '@/views/sales-data-center/retransfer-dashboard/export-sheet'

  const props = defineProps<{ classNames: string[]; dept: string }>()

  const loading = ref(false)
  const rows = ref<RetransferCustomer[]>([])
  const visible = ref(false)
  const current = ref<RetransferCustomer | null>(null)
  const form = reactive({ customerId: '', nickname: '', staff: '' })

  async function load() {
    loading.value = true
    try {
      const res = await fetchRetransferCustomers({
        classNames: props.classNames,
        customerId: form.customerId,
        nickname: form.nickname,
        dept: props.dept,
        staff: form.staff
      })
      rows.value = res.data
    } finally {
      loading.value = false
    }
  }

  function open(row: RetransferCustomer) {
    current.value = row
    visible.value = true
  }

  function onExport() {
    exportSheet(
      '新购再转销售看板-客户明细.xlsx',
      rows.value.map((row) => ({
        班次: row.className,
        昵称: row.nickname,
        客户编号: row.customerId,
        继承部门: row.inheritDept,
        继承业务员: row.inheritStaff,
        '7日内加微': row.wecomIn7Days,
        加微状态: row.wecomStatus,
        冒泡: row.bubbled,
        安软件: row.installed,
        在群: row.groupStatus,
        直播节数: row.liveCount,
        开通: row.openTime ? '已开通' : '未开通'
      }))
    )
  }

  onMounted(load)

  defineExpose({ load })
</script>

<style scoped lang="scss">
  .customer-card {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;

    :deep(.el-card__body) {
      padding: 12px 20px 16px;
    }
  }

  .filter :deep(.el-form-item) {
    margin-bottom: 12px;
  }

  p {
    margin: 0 0 8px;
    font-size: 13px;
    line-height: 20px;
  }
</style>
