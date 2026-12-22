<template>
  <div class="crm-list-page">
    <ElPageHeader @back="goBack">
      <template #content>客户明细</template>
    </ElPageHeader>

    <ElCard shadow="never" class="filter-card">
      <ElForm :inline="true" class="filter-form">
        <ElFormItem label="客户ID">
          <ElInput
            v-model="filters.customerId"
            clearable
            placeholder="客户ID"
            style="width: 140px"
          />
        </ElFormItem>
        <ElFormItem label="客户昵称">
          <ElInput
            v-model="filters.customerName"
            clearable
            placeholder="客户昵称"
            style="width: 120px"
          />
        </ElFormItem>
        <ElFormItem label="发送状态">
          <ElSelect v-model="filters.status" clearable placeholder="全部" style="width: 110px">
            <ElOption
              v-for="(label, value) in DELIVERY_STATUS_LABEL"
              :key="value"
              :label="label"
              :value="value"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem>
          <ElButton type="primary" @click="load">查询</ElButton>
          <ElButton @click="resetFilters">重置</ElButton>
        </ElFormItem>
      </ElForm>
    </ElCard>

    <ElCard shadow="never" class="table-card">
      <ElTable v-loading="loading" :data="pagedList" height="100%">
        <ElTableColumn prop="customerId" label="客户ID" width="120" show-overflow-tooltip />
        <ElTableColumn prop="customerName" label="客户昵称" width="100" show-overflow-tooltip />
        <ElTableColumn prop="termName" label="归属期次" min-width="200" show-overflow-tooltip />
        <ElTableColumn prop="salesperson" label="业务员" width="88" show-overflow-tooltip />
        <ElTableColumn prop="deptName" label="所在部门" min-width="140" show-overflow-tooltip />
        <ElTableColumn prop="managedAccount" label="托管账号" width="120" show-overflow-tooltip />
        <ElTableColumn label="发送状态" width="100">
          <template #default="{ row }">
            <ElTag :type="statusType(row.status)" size="small">{{
              deliveryLabel(row.status)
            }}</ElTag>
          </template>
        </ElTableColumn>
        <ElTableColumn prop="sentAt" label="发送时间" width="150" />
        <ElTableColumn label="失效/失败原因" min-width="200" show-overflow-tooltip>
          <template #default="{ row }">
            <span :class="{ 'reason-expired': row.status === 'expired' }">
              {{ deliveryReason(row) }}
            </span>
          </template>
        </ElTableColumn>
        <ElTableColumn label="失效时间" width="150">
          <template #default="{ row }">{{ row.expiredAt || '—' }}</template>
        </ElTableColumn>
      </ElTable>
      <div class="pagination-container">
        <ElPagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="onSizeChange"
        />
      </div>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  defineOptions({ name: 'IntelligentSopPlanTaskRecipientsPane' })

  import { computed, onMounted, reactive, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { fetchIntelliSopPlanTaskRecipients } from '@/api/intelligent-sop'
  import type {
    DeliveryStatus,
    IntelliSopRecipientDelivery
  } from '@/types/intelligent-sop'
  import { DELIVERY_STATUS_LABEL } from '@/types/intelligent-sop'
  import { useClientPagination } from './composables/use-client-pagination'

  const route = useRoute()
  const router = useRouter()
  const loading = ref(false)
  const list = ref<IntelliSopRecipientDelivery[]>([])
  const planId = String(route.params.id)
  const filters = reactive({
    customerId: '',
    customerName: '',
    status: '' as '' | DeliveryStatus
  })

  const filtered = computed(() =>
    list.value.filter((row) => {
      const idKw = filters.customerId.trim()
      if (idKw && !row.customerId.includes(idKw)) return false
      const nameKw = filters.customerName.trim()
      if (nameKw && !row.customerName.includes(nameKw)) return false
      if (filters.status && row.status !== filters.status) return false
      return true
    })
  )

  const { page, pageSize, total, pagedList, onSizeChange } = useClientPagination(filtered)

  function goBack() {
    if (route.query.from === 'execution') {
      router.push('/intelligent-sop/review-send')
      return
    }
    if (route.query.from === 'report') {
      router.push({ path: '/intelligent-sop/report', query: { tab: 'tasks' } })
      return
    }
    router.push(`/intelligent-sop/plans/detail/${planId}`)
  }

  function deliveryLabel(s: DeliveryStatus) {
    return DELIVERY_STATUS_LABEL[s]
  }

  /** 已失效展示失效原因，其余展示失败原因 */
  function deliveryReason(row: IntelliSopRecipientDelivery) {
    if (row.status === 'expired') return row.expiredReason || '发送前已不满足圈选条件'
    return row.failReason || '—'
  }

  function statusType(s: DeliveryStatus) {
    if (s === 'success') return 'success'
    if (s === 'failed') return 'danger'
    if (s === 'pending') return 'warning'
    if (s === 'expired') return 'info'
    return 'info'
  }

  function resetFilters() {
    filters.customerId = ''
    filters.customerName = ''
    filters.status = ''
  }

  async function load() {
    loading.value = true
    try {
      const taskRunId = String(route.params.taskRunId)
      const runIdsRaw = String(route.query.runIds || '')
      const runIds = runIdsRaw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
      // 从任务明细按执行组拆行跳入时携带部门，明细只展示该组客户
      const dept = String(route.query.dept || '').trim()
      const res = await fetchIntelliSopPlanTaskRecipients(
        planId,
        taskRunId,
        runIds.length ? runIds : undefined,
        dept || undefined
      )
      list.value = res.data
    } finally {
      loading.value = false
    }
  }

  onMounted(load)
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .filter-card {
    margin: 12px 0;
  }

  .reason-expired {
    color: var(--el-color-info);
  }
</style>
