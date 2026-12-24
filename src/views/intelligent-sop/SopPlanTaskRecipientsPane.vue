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
        <ElFormItem label="手机号">
          <ElInput
            v-model="filters.phone"
            clearable
            placeholder="手机号后四位"
            style="width: 130px"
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
      <div class="table-toolbar">
        <ElButton type="danger" plain :disabled="!cancellableSelected.length" @click="batchCancel">
          批量取消发送
        </ElButton>
        <ElButton :disabled="!filtered.length" @click="onExport">导出</ElButton>
        <span v-if="selected.length" class="picked">
          已选 {{ selected.length }} 条{{
            cancellableSelected.length !== selected.length
              ? `（其中 ${cancellableSelected.length} 条可取消）`
              : ''
          }}
        </span>
      </div>
      <ElTable
        v-loading="loading"
        :data="pagedList"
        height="100%"
        @selection-change="onSelectionChange"
      >
        <ElTableColumn type="selection" width="44" :selectable="canCancelRow" />
        <ElTableColumn prop="customerId" label="客户ID" width="120" show-overflow-tooltip />
        <ElTableColumn prop="customerName" label="客户昵称" width="100" show-overflow-tooltip />
        <ElTableColumn label="手机号" width="140">
          <template #default="{ row }">
            <ElTooltip
              v-if="row.phone"
              placement="top"
              :show-after="200"
              content="点击调起外呼系统拨打该客户"
            >
              <button type="button" class="phone-link" @click="callCustomer(row)">
                <span class="phone-text">{{ maskPhone(row.phone) }}</span>
                <span class="phone-icon" aria-hidden="true">📞</span>
              </button>
            </ElTooltip>
            <span v-else class="muted">—</span>
          </template>
        </ElTableColumn>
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
        <ElTableColumn label="失效/失败/取消原因" min-width="220" show-overflow-tooltip>
          <template #default="{ row }">
            <span :class="reasonClass(row.status)">{{ deliveryReason(row) }}</span>
          </template>
        </ElTableColumn>
        <ElTableColumn label="失效时间" width="150">
          <template #default="{ row }">{{ row.expiredAt || '—' }}</template>
        </ElTableColumn>
        <ElTableColumn label="取消时间" width="150">
          <template #default="{ row }">{{ row.cancelledAt || '—' }}</template>
        </ElTableColumn>
        <ElTableColumn label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <ElButton v-if="canCancelRow(row)" link type="danger" @click="cancelOne(row)">
              取消发送
            </ElButton>
            <span v-else class="muted">—</span>
          </template>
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

    <CancelReasonDialog
      v-model="cancelVisible"
      :count="cancelTargetIds.length"
      :scenario="cancelScenario"
      @confirm="onCancelConfirm"
    />
  </div>
</template>

<script setup lang="ts">
  defineOptions({ name: 'IntelligentSopPlanTaskRecipientsPane' })

  import { computed, onMounted, reactive, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { ElMessage } from 'element-plus'
  import {
    cancelIntelliSopRecipientDeliveries,
    fetchIntelliSopPlanTaskRecipients
  } from '@/api/intelligent-sop'
  import type {
    DeliveryStatus,
    IntelliSopRecipientDelivery,
    SopRecipientCancelReason
  } from '@/types/intelligent-sop'
  import { DELIVERY_STATUS_LABEL } from '@/types/intelligent-sop'
  import { exportSopReportSheet, sopExportStamp } from '@/utils/intelligent-sop-export-sheet'
  import { useClientPagination } from './composables/use-client-pagination'
  import CancelReasonDialog from './components/CancelReasonDialog.vue'

  const route = useRoute()
  const router = useRouter()
  const loading = ref(false)
  const list = ref<IntelliSopRecipientDelivery[]>([])
  const selected = ref<IntelliSopRecipientDelivery[]>([])
  const planId = String(route.params.id)
  const filters = reactive({
    customerId: '',
    customerName: '',
    phone: '',
    status: '' as '' | DeliveryStatus
  })

  /** 批量取消：记录待取消明细 id 与场景（批量 / 单条） */
  const cancelVisible = ref(false)
  const cancelTargetIds = ref<string[]>([])
  const cancelScenario = ref<'batch' | 'single'>('batch')

  /** 仅「待发送」可取消；已发送 / 已失效 / 已取消不可再取消 */
  function canCancelRow(row: IntelliSopRecipientDelivery) {
    return row.status === 'pending'
  }

  const cancellableSelected = computed(() => selected.value.filter(canCancelRow))

  /** 手机号隐藏中间 4 位：138****8821 */
  function maskPhone(phone: string) {
    const raw = String(phone || '').replace(/\D/g, '')
    if (raw.length < 7) return phone
    return `${raw.slice(0, 3)}****${raw.slice(-4)}`
  }

  /** 点击手机号：调起外呼系统拨打该客户 */
  function callCustomer(row: IntelliSopRecipientDelivery) {
    if (!row.phone) return
    const raw = String(row.phone).replace(/\D/g, '')
    const name = row.customerName || row.customerId
    // 原型演示：真实环境替换为外呼系统调起协议（如 tel: / 外呼中台 SDK）
    const url = `tel:${raw}`
    window.location.href = url
    ElMessage.success(`已调起外呼系统：拨打 ${name}（${maskPhone(raw)}）`)
  }

  const filtered = computed(() =>
    list.value.filter((row) => {
      const idKw = filters.customerId.trim()
      if (idKw && !row.customerId.includes(idKw)) return false
      const nameKw = filters.customerName.trim()
      if (nameKw && !row.customerName.includes(nameKw)) return false
      const phoneKw = filters.phone.trim()
      if (phoneKw && !String(row.phone || '').includes(phoneKw)) return false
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

  /** 已失效展示失效原因、已取消展示取消原因，其余展示失败原因 */
  function deliveryReason(row: IntelliSopRecipientDelivery) {
    if (row.status === 'expired') return row.expiredReason || '发送前已不满足圈选条件'
    if (row.status === 'cancelled') return row.cancelReason || '人工取消发送'
    return row.failReason || '—'
  }

  function reasonClass(s: DeliveryStatus) {
    if (s === 'expired') return 'reason-expired'
    if (s === 'cancelled') return 'reason-cancelled'
    return ''
  }

  function statusType(s: DeliveryStatus) {
    if (s === 'success') return 'success'
    if (s === 'failed') return 'danger'
    if (s === 'pending') return 'warning'
    if (s === 'cancelled') return 'danger'
    if (s === 'expired') return 'info'
    return 'info'
  }

  function resetFilters() {
    filters.customerId = ''
    filters.customerName = ''
    filters.phone = ''
    filters.status = ''
  }

  function onSelectionChange(rows: IntelliSopRecipientDelivery[]) {
    selected.value = rows
  }

  /** 批量取消：仅对未发送客户发起，原因必填 */
  function batchCancel() {
    const ids = cancellableSelected.value.map((r) => r.id)
    if (!ids.length) {
      ElMessage.warning('请选择待发送的客户')
      return
    }
    cancelTargetIds.value = ids
    cancelScenario.value = 'batch'
    cancelVisible.value = true
  }

  /** 单条取消 */
  function cancelOne(row: IntelliSopRecipientDelivery) {
    if (!canCancelRow(row)) return
    cancelTargetIds.value = [row.id]
    cancelScenario.value = 'single'
    cancelVisible.value = true
  }

  async function onCancelConfirm(payload: { reasonType: SopRecipientCancelReason; reason: string }) {
    const ids = cancelTargetIds.value
    if (!ids.length) return
    try {
      const res = await cancelIntelliSopRecipientDeliveries(ids, payload.reason, payload.reasonType)
      ElMessage.success(`已取消 ${res.data.cancelled} 位客户的发送`)
      cancelVisible.value = false
      cancelTargetIds.value = []
      selected.value = []
      await load()
    } catch (error) {
      ElMessage.error(error instanceof Error ? error.message : '取消失败')
    }
  }

  function onExport() {
    if (!filtered.value.length) {
      ElMessage.warning('暂无数据可导出')
      return
    }
    const rows = filtered.value.map((row) => ({
      客户ID: row.customerId || '',
      客户昵称: row.customerName || '',
      手机号: maskPhone(row.phone || ''),
      归属期次: row.termName || '',
      业务员: row.salesperson || '',
      所在部门: row.deptName || '',
      托管账号: row.managedAccount || '',
      发送状态: deliveryLabel(row.status),
      发送时间: row.sentAt || '',
      失效失败取消原因: deliveryReason(row),
      失效时间: row.expiredAt || '',
      取消时间: row.cancelledAt || ''
    }))
    exportSopReportSheet(`客户明细-${sopExportStamp()}.xlsx`, rows, '客户明细')
    ElMessage.success('已导出 Excel')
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
      selected.value = []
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

  .table-toolbar {
    display: flex;
    gap: 12px;
    align-items: center;
    margin-bottom: 10px;
  }

  .picked {
    font-size: 13px;
    color: var(--el-text-color-secondary);
  }

  .muted {
    color: var(--el-text-color-secondary);
  }

  .reason-expired {
    color: var(--el-color-info);
  }

  .reason-cancelled {
    color: var(--el-color-danger);
  }

  .phone-link {
    display: inline-flex;
    gap: 4px;
    align-items: center;
    padding: 0;
    font: inherit;
    color: var(--el-color-primary);
    cursor: pointer;
    background: none;
    border: none;

    &:hover .phone-text {
      text-decoration: underline;
    }
  }

  .phone-icon {
    font-size: 12px;
  }
</style>
