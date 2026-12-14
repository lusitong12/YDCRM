<template>
  <div class="page-container customer-mgmt-detail">
    <ElCard class="breadcrumb-card" shadow="never">
      <div class="breadcrumb-content">
        <div class="breadcrumb-left">
          <ElButton text @click="handleBack">
            <ElIcon><ArrowLeft /></ElIcon>
            {{ fromWorkbench ? '返回销售工作台' : '返回客户列表' }}
          </ElButton>
          <span class="divider">|</span>
          <span class="page-info">客户详情</span>
        </div>
        <div class="breadcrumb-actions">
          <ElButton @click="setAllExpanded(true)">全部展开</ElButton>
          <ElButton @click="setAllExpanded(false)">全部收起</ElButton>
        </div>
      </div>
    </ElCard>

    <ElScrollbar v-loading="loading" class="content-scrollbar">
      <ElAlert
        class="limit-alert"
        type="warning"
        :closable="false"
        show-icon
        title="每个账号每天最多发送加微请求80次，请合理安排加微节奏。"
      />

      <CustomerHero
        :profile="detail?.profile || null"
        @edit="hint('编辑')"
        @follow="hint('跟进')"
        @add-wecom="openOneClick"
        @transfer="hint('转交')"
        @more="onHeroMore"
      />

      <div class="detail-layout">
        <div class="main-col">
          <CollapseSection
            title="基本信息"
            :expanded="open.basic"
            @toggle="open.basic = !open.basic"
          >
            <ElDescriptions v-if="detail" :column="2" class="info-desc">
              <ElDescriptionsItem label="客户名称">{{ detail.profile.name }}</ElDescriptionsItem>
              <ElDescriptionsItem label="企业名称">
                {{ detail.profile.companyName }}
              </ElDescriptionsItem>
              <ElDescriptionsItem label="手机号">
                {{ detail.profile.phones.join('、') || '-' }}
              </ElDescriptionsItem>
              <ElDescriptionsItem label="邮箱">{{ detail.profile.email }}</ElDescriptionsItem>
              <ElDescriptionsItem label="行业">{{ detail.profile.industry }}</ElDescriptionsItem>
              <ElDescriptionsItem label="规模">{{ detail.profile.scale }}</ElDescriptionsItem>
              <ElDescriptionsItem label="渠道来源">{{ detail.profile.channel }}</ElDescriptionsItem>
              <ElDescriptionsItem label="所属期次">{{ detail.profile.className }}</ElDescriptionsItem>
              <ElDescriptionsItem label="地址" :span="2">
                {{ detail.profile.address }}
              </ElDescriptionsItem>
            </ElDescriptions>
          </CollapseSection>

          <CollapseSection
            title="联系人"
            :count="detail?.contacts.length"
            :expanded="open.contacts"
            :show-more="collapsedMore.contacts"
            @toggle="open.contacts = !open.contacts"
            @more="expandTable('contacts')"
          >
            <ElTable :data="visible.contacts" empty-text="暂无联系人">
              <ElTableColumn prop="name" label="姓名" min-width="100" />
              <ElTableColumn prop="role" label="角色" min-width="100" />
              <ElTableColumn prop="phone" label="手机号" min-width="130" />
              <ElTableColumn label="主联系人" width="100">
                <template #default="{ row }">{{ row.isPrimary ? '是' : '否' }}</template>
              </ElTableColumn>
            </ElTable>
          </CollapseSection>

          <CollapseSection
            title="商机信息"
            :count="detail?.opportunities.length"
            :expanded="open.opps"
            :show-more="collapsedMore.opps"
            @toggle="open.opps = !open.opps"
            @more="expandTable('opps')"
          >
            <ElTable :data="visible.opps" empty-text="暂无商机">
              <ElTableColumn prop="name" label="商机名称" min-width="140" />
              <ElTableColumn label="预计金额" width="110" align="right">
                <template #default="{ row }">¥{{ row.amount.toLocaleString() }}</template>
              </ElTableColumn>
              <ElTableColumn prop="stage" label="阶段" width="110" />
              <ElTableColumn prop="expectDate" label="预计成交" width="120" />
              <ElTableColumn prop="owner" label="负责人" width="100" />
            </ElTable>
          </CollapseSection>

          <CollapseSection
            title="产品信息"
            :count="detail?.products.length"
            :expanded="open.products"
            :show-more="collapsedMore.products"
            @toggle="open.products = !open.products"
            @more="expandTable('products')"
          >
            <ElTable :data="visible.products" empty-text="暂无产品">
              <ElTableColumn prop="productName" label="产品名称" min-width="140" />
              <ElTableColumn prop="category" label="类别" width="90" />
              <ElTableColumn prop="spec" label="规格" width="100" />
              <ElTableColumn prop="quantity" label="数量" width="70" align="right" />
              <ElTableColumn label="单价" width="100" align="right">
                <template #default="{ row }">¥{{ row.unitPrice.toLocaleString() }}</template>
              </ElTableColumn>
              <ElTableColumn label="金额" width="110" align="right">
                <template #default="{ row }">¥{{ row.amount.toLocaleString() }}</template>
              </ElTableColumn>
            </ElTable>
          </CollapseSection>

          <CollapseSection
            title="合同订单"
            :count="detail?.contracts.length"
            :expanded="open.contracts"
            :show-more="collapsedMore.contracts"
            @toggle="open.contracts = !open.contracts"
            @more="expandTable('contracts')"
          >
            <ElTable :data="visible.contracts" empty-text="暂无合同/订单">
              <ElTableColumn prop="orderNo" label="订单号" min-width="150" />
              <ElTableColumn prop="status" label="状态" width="100" />
              <ElTableColumn label="金额" width="110" align="right">
                <template #default="{ row }">¥{{ row.amount.toLocaleString() }}</template>
              </ElTableColumn>
              <ElTableColumn prop="signDate" label="签约日" width="120" />
              <ElTableColumn prop="owner" label="负责人" width="100" />
            </ElTable>
          </CollapseSection>

          <CollapseSection
            title="互动与跟进"
            :expanded="open.interact"
            @toggle="open.interact = !open.interact"
          >
            <ElTabs v-model="activeTab">
              <ElTabPane label="一键加微记录" name="addWecom">
                <ElTable :data="records" empty-text="暂无加微记录">
                  <ElTableColumn prop="deptName" label="部门" min-width="100" />
                  <ElTableColumn prop="employeeName" label="员工" min-width="90" />
                  <ElTableColumn prop="corpName" label="主体" min-width="80" />
                  <ElTableColumn prop="wecomAccount" label="企微账号" min-width="140" />
                  <ElTableColumn prop="verifyMsg" label="验证消息" min-width="140" />
                  <ElTableColumn prop="sendTime" label="发送时间" min-width="160" />
                </ElTable>
              </ElTabPane>
              <ElTabPane label="行为日志" name="behavior" lazy>
                <BehaviorLogTab v-if="customerId" :customer-id="customerId" />
              </ElTabPane>
              <ElTabPane label="约课日志" name="booking" lazy>
                <BookingLogTab v-if="customerId" :customer-id="customerId" />
              </ElTabPane>
              <ElTabPane label="任务项" name="tasks" lazy>
                <TaskItemsTab v-if="customerId" :customer-id="customerId" />
              </ElTabPane>
              <ElTabPane label="企微同步" name="wecomSync" lazy>
                <WecomSyncLogTab v-if="customerId" :customer-id="customerId" />
              </ElTabPane>
              <ElTabPane label="收藏策略" name="favoriteStrategy" lazy>
                <FavoriteStrategyTab v-if="customerId" :customer-id="customerId" />
              </ElTabPane>
            </ElTabs>
          </CollapseSection>
        </div>

        <DetailAside :profile="detail?.profile || null" :activities="detail?.activities || []" />
      </div>
    </ElScrollbar>

    <OneClickAddDialog
      v-model="oneClickVisible"
      :customer-id="customerId"
      :phones="detail?.profile.phones || []"
      @success="loadDetail"
    />
  </div>
</template>

<script setup lang="ts">
  import { ArrowLeft } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { computed, onMounted, reactive, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { fetchCustomerDetailPage } from '@/api/customer-detail'
  import { fetchOneClickRecords } from '@/api/wecom-push'
  import type { CustomerDetailPage } from '@/types/customer-detail'
  import type { OneClickAddRecord } from '@/types/wecom-push'
  import BehaviorLogTab from './BehaviorLogTab.vue'
  import BookingLogTab from './BookingLogTab.vue'
  import CollapseSection from './CollapseSection.vue'
  import CustomerHero from './CustomerHero.vue'
  import DetailAside from './DetailAside.vue'
  import FavoriteStrategyTab from './FavoriteStrategyTab.vue'
  import OneClickAddDialog from './OneClickAddDialog.vue'
  import TaskItemsTab from './TaskItemsTab.vue'
  import WecomSyncLogTab from './WecomSyncLogTab.vue'

  defineOptions({ name: 'CustomerMgmtDetail' })

  const COLLAPSED_ROWS = 3
  const route = useRoute()
  const router = useRouter()

  const loading = ref(false)
  const detail = ref<CustomerDetailPage | null>(null)
  const records = ref<OneClickAddRecord[]>([])
  const oneClickVisible = ref(false)
  const activeTab = ref('addWecom')
  const open = reactive({
    basic: true,
    contacts: true,
    opps: true,
    products: false,
    contracts: false,
    interact: true
  })
  const tableFull = reactive({
    contacts: false,
    opps: false,
    products: false,
    contracts: false
  })

  const customerId = computed(() => Number(route.params.id))

  const visible = computed(() => {
    const d = detail.value
    const slice = <T,>(list: T[] | undefined, key: keyof typeof tableFull) => {
      const rows = list || []
      return tableFull[key] ? rows : rows.slice(0, COLLAPSED_ROWS)
    }
    return {
      contacts: slice(d?.contacts, 'contacts'),
      opps: slice(d?.opportunities, 'opps'),
      products: slice(d?.products, 'products'),
      contracts: slice(d?.contracts, 'contracts')
    }
  })

  const collapsedMore = computed(() => ({
    contacts: !tableFull.contacts && (detail.value?.contacts.length || 0) > COLLAPSED_ROWS,
    opps: !tableFull.opps && (detail.value?.opportunities.length || 0) > COLLAPSED_ROWS,
    products: !tableFull.products && (detail.value?.products.length || 0) > COLLAPSED_ROWS,
    contracts: !tableFull.contracts && (detail.value?.contracts.length || 0) > COLLAPSED_ROWS
  }))

  async function loadDetail() {
    if (!customerId.value || Number.isNaN(customerId.value)) {
      ElMessage.error('客户 ID 无效')
      return
    }
    loading.value = true
    try {
      const [pageRes, recordRes] = await Promise.all([
        fetchCustomerDetailPage(customerId.value),
        fetchOneClickRecords(customerId.value)
      ])
      detail.value = pageRes.data
      records.value = recordRes.data || []
    } catch (error: unknown) {
      detail.value = null
      records.value = []
      const msg = error instanceof Error ? error.message : '加载客户详情失败'
      ElMessage.error(msg)
    } finally {
      loading.value = false
    }
  }

  const fromWorkbench = computed(() => route.query.from === 'workbench')

  function handleBack() {
    if (fromWorkbench.value) {
      router.push({
        path: '/new-workbench/sales',
        query: { tab: String(route.query.tab || 'customer-pool') }
      })
      return
    }
    router.push('/customer-mgmt/all-customers')
  }

  function openOneClick() {
    if (!detail.value) return
    oneClickVisible.value = true
  }

  function hint(action: string) {
    ElMessage.info(`${action}（原型示意）`)
  }

  function onHeroMore(cmd: string) {
    if (cmd === 'expand-all') setAllExpanded(true)
    else if (cmd === 'collapse-all') setAllExpanded(false)
  }

  function setAllExpanded(val: boolean) {
    open.basic = val
    open.contacts = val
    open.opps = val
    open.products = val
    open.contracts = val
    open.interact = val
    tableFull.contacts = val
    tableFull.opps = val
    tableFull.products = val
    tableFull.contracts = val
  }

  function expandTable(key: keyof typeof tableFull) {
    tableFull[key] = true
  }

  watch(
    () => route.params.id,
    () => loadDetail()
  )
  onMounted(() => loadDetail())
</script>

<style scoped lang="scss">
  .customer-mgmt-detail {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
    gap: 12px;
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
    justify-content: space-between;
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
    }
  }

  .breadcrumb-actions .el-button + .el-button {
    margin-left: 12px;
  }

  .content-scrollbar {
    flex: 1;
    min-height: 0;

    :deep(.el-scrollbar__view) {
      padding-bottom: 24px;
    }
  }

  .limit-alert {
    margin-bottom: 12px;
  }

  .detail-layout {
    display: flex;
    align-items: flex-start;
    gap: 12px;
  }

  .main-col {
    flex: 1;
    min-width: 0;
  }

  .info-desc {
    :deep(.el-descriptions__label) {
      width: 96px;
      color: var(--el-text-color-secondary);
    }
  }

  @media (max-width: 1100px) {
    .detail-layout {
      flex-direction: column;
    }

    :deep(.detail-aside) {
      width: 100%;
    }
  }
</style>
