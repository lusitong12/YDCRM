<template>
  <div class="page-container account-open-detail">
    <ElCard class="breadcrumb-card" shadow="never">
      <div class="breadcrumb-content">
        <div class="breadcrumb-left">
          <ElButton text @click="handleBack">
            <ElIcon><ArrowLeft /></ElIcon>
            返回开户客户
          </ElButton>
          <span class="divider">|</span>
          <span class="page-info">
            开户客户详情{{ customer?.customerName ? ` · ${customer.customerName}` : '' }}
          </span>
        </div>
      </div>
    </ElCard>

    <ElScrollbar v-loading="loading" class="content-scrollbar">
      <ElCard shadow="never" class="section-card">
        <template #header>
          <span>基本信息</span>
        </template>
        <ElDescriptions v-if="customer" :column="3" border>
          <ElDescriptionsItem label="昵称">{{ customer.customerNickname }}</ElDescriptionsItem>
          <ElDescriptionsItem label="姓名">{{ customer.customerName }}</ElDescriptionsItem>
          <ElDescriptionsItem label="企微昵称">{{ customer.wechatNickname }}</ElDescriptionsItem>
          <ElDescriptionsItem label="手机">{{ customer.mobile }}</ElDescriptionsItem>
          <ElDescriptionsItem label="客户ID">{{ customer.customerId }}</ElDescriptionsItem>
          <ElDescriptionsItem label="期次">{{ customer.className }}</ElDescriptionsItem>
          <ElDescriptionsItem label="山证开户阶段">
            {{ ACCOUNT_STAGE_LABEL[customer.stage] }}
          </ElDescriptionsItem>
          <ElDescriptionsItem label="阶段原因">{{
            customer.stageReason || '-'
          }}</ElDescriptionsItem>
          <ElDescriptionsItem label="用户类型">
            {{ ACCOUNT_USER_TYPE_LABEL[customer.userType] }}
          </ElDescriptionsItem>
          <ElDescriptionsItem label="开通PTrade时间">
            {{ customer.ptradeTime || '-' }}
          </ElDescriptionsItem>
          <ElDescriptionsItem label="资金量">{{ customer.fundAmount }}</ElDescriptionsItem>
          <ElDescriptionsItem label="学历">{{ customer.education }}</ElDescriptionsItem>
          <ElDescriptionsItem label="年龄">{{ customer.age }}</ElDescriptionsItem>
          <ElDescriptionsItem label="订单服务人员">{{ customer.orderSales }}</ElDescriptionsItem>
          <ElDescriptionsItem label="订单服务部门">{{ customer.orderDept }}</ElDescriptionsItem>
          <ElDescriptionsItem label="订单时间">{{ customer.orderTime }}</ElDescriptionsItem>
        </ElDescriptions>
        <ElEmpty v-else description="客户不存在" />
      </ElCard>

      <ElCard shadow="never" class="section-card">
        <template #header>
          <span>开户记录</span>
        </template>
        <ElTable :data="records" empty-text="暂无开户记录">
          <ElTableColumn prop="followTime" label="跟进时间" min-width="160" />
          <ElTableColumn label="山证阶段" min-width="120">
            <template #default="{ row }">
              {{ ACCOUNT_STAGE_LABEL[row.stage as AccountOpenStage] }}
            </template>
          </ElTableColumn>
          <ElTableColumn prop="ptradeTime" label="开通PTrade时间" min-width="160">
            <template #default="{ row }">{{ row.ptradeTime || '-' }}</template>
          </ElTableColumn>
          <ElTableColumn prop="stageReason" label="阶段原因" min-width="120">
            <template #default="{ row }">{{ row.stageReason || '-' }}</template>
          </ElTableColumn>
          <ElTableColumn prop="remark" label="说明" min-width="180" show-overflow-tooltip />
          <ElTableColumn prop="follower" label="跟进人" min-width="100" />
          <ElTableColumn prop="followDept" label="跟进部门" min-width="160" show-overflow-tooltip />
        </ElTable>
      </ElCard>
    </ElScrollbar>
  </div>
</template>

<script setup lang="ts">
  import { ArrowLeft } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { computed, onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { fetchAccountOpenDetail } from '@/api/sop-task'
  import {
    ACCOUNT_STAGE_LABEL,
    ACCOUNT_USER_TYPE_LABEL,
    type AccountOpenCustomer,
    type AccountOpenRecord,
    type AccountOpenStage
  } from '@/types/sop-task'

  defineOptions({ name: 'SalesWorkbenchAccountOpenDetail' })

  const route = useRoute()
  const router = useRouter()
  const loading = ref(false)
  const customer = ref<AccountOpenCustomer | null>(null)
  const records = ref<AccountOpenRecord[]>([])

  const customerId = computed(() => Number(route.params.id))

  async function loadDetail() {
    if (!customerId.value || Number.isNaN(customerId.value)) {
      ElMessage.error('客户 ID 无效')
      return
    }
    loading.value = true
    try {
      const res = await fetchAccountOpenDetail(customerId.value)
      customer.value = res.data.customer
      records.value = res.data.records || []
    } catch (error: any) {
      customer.value = null
      records.value = []
      ElMessage.error(error?.message || '加载详情失败')
    } finally {
      loading.value = false
    }
  }

  function handleBack() {
    router.push({ path: '/new-workbench/sales', query: { tab: 'account-open-pool' } })
  }

  watch(
    () => route.params.id,
    () => loadDetail()
  )

  onMounted(() => loadDetail())
</script>

<style scoped lang="scss">
  .account-open-detail {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
    gap: 16px;
  }

  .breadcrumb-card {
    flex-shrink: 0;
    border: none;
    border-radius: 12px;

    :deep(.el-card__body) {
      padding: 12px 20px;
    }
  }

  .breadcrumb-content {
    display: flex;
    align-items: center;
    min-height: 36px;
  }

  .breadcrumb-left {
    display: flex;
    align-items: center;
    gap: 8px;

    .divider {
      color: var(--el-border-color);
    }

    .page-info {
      font-size: 14px;
      font-weight: 500;
      color: var(--el-text-color-primary);
    }
  }

  .content-scrollbar {
    flex: 1;
    min-height: 0;

    :deep(.el-scrollbar__view) {
      padding-bottom: 20px;
    }
  }

  .section-card {
    margin-bottom: 16px;
    border: none;
    border-radius: 12px;

    :deep(.el-card__header) {
      padding: 14px 20px;
      font-weight: 500;
    }

    :deep(.el-card__body) {
      padding: 16px 20px 20px;
    }
  }
</style>
