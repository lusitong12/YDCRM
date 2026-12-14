<template>
  <div class="crm-list-page account-open-pool-page">
    <ElCard shadow="never" class="filter-card">
      <ElTabs v-model="activeTab" class="pool-tabs" @tab-change="handleTabChange">
        <ElTabPane label="全部" name="all" />
        <ElTabPane label="当期" name="current" />
        <ElTabPane label="当月" name="month" />
        <ElTabPane label="库存" name="stock" />
      </ElTabs>
      <ElForm :model="filterForm" class="filter-form-content" label-width="120px">
        <ElFormItem label="期次">
          <ElSelect
            v-model="filterForm.classNames"
            multiple
            collapse-tags
            collapse-tags-tooltip
            clearable
            filterable
            style="width: 240px"
          >
            <ElOption v-for="c in classOptions" :key="c" :label="c" :value="c" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="关键字">
          <ElInput
            v-model="filterForm.keyword"
            clearable
            placeholder="姓名/昵称/手机/客户ID"
            style="width: 200px"
          />
        </ElFormItem>
        <ElFormItem label="山证开户阶段">
          <ElSelect
            v-model="filterForm.stage"
            clearable
            style="width: 160px"
            @change="onStageFilterChange"
          >
            <ElOption
              v-for="(label, key) in ACCOUNT_STAGE_LABEL"
              :key="key"
              :label="label"
              :value="key"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="阶段原因">
          <ElSelect
            v-model="filterForm.stageReason"
            clearable
            style="width: 180px"
            @focus="onReasonFocus"
          >
            <ElOption v-for="r in filterReasonOptions" :key="r" :label="r" :value="r" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="用户类型">
          <ElSelect v-model="filterForm.userType" clearable style="width: 180px">
            <ElOption
              v-for="(label, key) in ACCOUNT_USER_TYPE_LABEL"
              :key="key"
              :label="label"
              :value="key"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="开通PTrade时间">
          <ElDatePicker
            v-model="ptradeRange"
            type="daterange"
            value-format="YYYY-MM-DD"
            start-placeholder="开始"
            end-placeholder="结束"
            style="width: 260px"
          />
        </ElFormItem>
        <ElFormItem label="订单服务部门">
          <ElSelect v-model="filterForm.orderDept" clearable filterable style="width: 200px">
            <ElOption v-for="d in deptOptions" :key="d" :label="d" :value="d" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="订单服务人员">
          <ElSelect v-model="filterForm.orderSales" clearable filterable style="width: 160px">
            <ElOption v-for="s in salesOptions" :key="s" :label="s" :value="s" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label=" ">
          <div class="filter-buttons">
            <ElButton type="primary" :icon="Search" @click="handleSearch">查询</ElButton>
            <ElButton @click="handleReset">重置</ElButton>
          </div>
        </ElFormItem>
      </ElForm>
    </ElCard>

    <ElCard shadow="never" class="table-card">
      <div class="pool-tip">
        入池条件：开单前未开户。列表含历史需开户数据（待开户，及开单前未开户但现已开户）。
      </div>
      <div class="table-container">
        <ElTable v-loading="loading" :data="tableData" height="100%">
          <ElTableColumn label="昵称" min-width="110" fixed="left">
            <template #default="{ row }">
              <ElButton link type="primary" @click="goDetail(row)">
                {{ row.customerNickname }}
              </ElButton>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="customerName" label="姓名" min-width="90" show-overflow-tooltip />
          <ElTableColumn
            prop="wechatNickname"
            label="企微昵称"
            min-width="100"
            show-overflow-tooltip
          />
          <ElTableColumn label="手机" min-width="120">
            <template #default="{ row }">
              <ElButton link type="primary" @click="dialPhone(row.mobile)">{{
                row.mobile
              }}</ElButton>
            </template>
          </ElTableColumn>
          <ElTableColumn label="山证阶段" min-width="120">
            <template #default="{ row }">
              {{ ACCOUNT_STAGE_LABEL[row.stage as AccountOpenStage] || row.stage }}
            </template>
          </ElTableColumn>
          <ElTableColumn
            prop="ptradeTime"
            label="开通PTrade时间"
            min-width="160"
            show-overflow-tooltip
          >
            <template #default="{ row }">{{ row.ptradeTime || '-' }}</template>
          </ElTableColumn>
          <ElTableColumn prop="stageReason" label="阶段原因" min-width="120" show-overflow-tooltip>
            <template #default="{ row }">{{ row.stageReason || '-' }}</template>
          </ElTableColumn>
          <ElTableColumn label="用户类型" min-width="150">
            <template #default="{ row }">
              <ElTooltip v-if="row.userType !== 'normal'" placement="top">
                <template #content>
                  <div class="user-type-pop">
                    <div>开通PT通知：{{ row.openNotifyOn ? '是' : '否' }}</div>
                    <div>调仓通知时间：{{ row.notifyOpenTime || '-' }}</div>
                    <div>策略执行时间：{{ row.strategyClickTime || '-' }}</div>
                  </div>
                </template>
                <span class="user-type-tip">
                  {{ ACCOUNT_USER_TYPE_LABEL[row.userType as AccountUserType] }}
                </span>
              </ElTooltip>
              <span v-else>{{ ACCOUNT_USER_TYPE_LABEL[row.userType as AccountUserType] }}</span>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="fundAmount" label="资金量" min-width="100" show-overflow-tooltip />
          <ElTableColumn prop="education" label="学历" width="80" />
          <ElTableColumn prop="age" label="年龄" width="70" />
          <ElTableColumn prop="className" label="期次" min-width="140" show-overflow-tooltip />
          <ElTableColumn
            prop="orderSales"
            label="订单服务人员"
            min-width="110"
            show-overflow-tooltip
          />
          <ElTableColumn
            prop="orderDept"
            label="订单服务部门"
            min-width="150"
            show-overflow-tooltip
          />
          <ElTableColumn prop="customerId" label="客户ID" width="90" />
          <ElTableColumn label="操作" fixed="right" width="110">
            <template #default="{ row }">
              <ElButton
                link
                type="primary"
                :disabled="row.stage === 'ptrade'"
                @click="openFollow(row)"
              >
                开户跟进
              </ElButton>
            </template>
          </ElTableColumn>
        </ElTable>
      </div>
      <div class="pagination-container">
        <ElPagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="loadList"
          @current-change="loadList"
        />
      </div>
    </ElCard>

    <FollowDialog v-model="followVisible" :customer="followCustomer" @success="loadList" />
  </div>
</template>

<script setup lang="ts">
  import { Search } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { computed, onMounted, reactive, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { fetchAccountOpenList } from '@/api/sop-task'
  import {
    ACCOUNT_STAGE_LABEL,
    ACCOUNT_USER_TYPE_LABEL,
    DEPOSIT_REASONS,
    NOT_OPENED_REASONS,
    type AccountOpenCustomer,
    type AccountOpenStage,
    type AccountUserType,
    type PoolTab
  } from '@/types/sop-task'
  import FollowDialog from './FollowDialog.vue'

  defineOptions({ name: 'SalesWorkbenchAccountOpenPool' })

  const router = useRouter()
  const route = useRoute()
  const loading = ref(false)
  const followVisible = ref(false)
  const followCustomer = ref<AccountOpenCustomer | null>(null)
  const activeTab = ref<PoolTab>('all')
  const tableData = ref<AccountOpenCustomer[]>([])
  const classOptions = ref<string[]>([])
  const deptOptions = ref<string[]>([])
  const salesOptions = ref<string[]>([])
  const ptradeRange = ref<[string, string] | null>(null)
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive({
    classNames: [] as string[],
    keyword: '',
    stage: '' as AccountOpenStage | '',
    stageReason: '',
    userType: '' as AccountUserType | '',
    orderDept: '',
    orderSales: ''
  })

  const filterReasonOptions = computed(() => {
    if (filterForm.stage === 'not_opened') return NOT_OPENED_REASONS
    if (filterForm.stage === 'deposit') return DEPOSIT_REASONS
    return []
  })

  const POOL_TABS: PoolTab[] = ['all', 'current', 'month', 'stock']

  function applyQueryFromRoute() {
    const poolTab = String(route.query.poolTab || '') as PoolTab
    if (POOL_TABS.includes(poolTab)) {
      activeTab.value = poolTab
    }
    const stage = String(route.query.stage || '')
    filterForm.stage = stage in ACCOUNT_STAGE_LABEL ? (stage as AccountOpenStage) : ''
    const userType = String(route.query.userType || '')
    filterForm.userType = userType in ACCOUNT_USER_TYPE_LABEL ? (userType as AccountUserType) : ''
    const keyword = String(route.query.keyword || '')
      .trim()
      .slice(0, 50)
    filterForm.keyword = keyword
  }

  function onStageFilterChange() {
    filterForm.stageReason = ''
  }

  function onReasonFocus() {
    if (!filterForm.stage) {
      ElMessage.warning('请选择山证开户阶段')
    }
  }

  function dialPhone(mobile: string) {
    ElMessage.info(`拨打电话：${mobile}`)
  }

  function goDetail(row: AccountOpenCustomer) {
    router.push(`/new-workbench/account-open/detail/${row.customerId}`)
  }

  function openFollow(row: AccountOpenCustomer) {
    if (row.stage === 'ptrade') return
    followCustomer.value = row
    followVisible.value = true
  }

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchAccountOpenList({
        page: pagination.page,
        pageSize: pagination.pageSize,
        tab: activeTab.value,
        classNames: filterForm.classNames.length ? filterForm.classNames : undefined,
        keyword: filterForm.keyword || undefined,
        stage: filterForm.stage || undefined,
        stageReason: filterForm.stageReason || undefined,
        userType: filterForm.userType || undefined,
        ptradeStart: ptradeRange.value?.[0],
        ptradeEnd: ptradeRange.value?.[1],
        orderDept: filterForm.orderDept || undefined,
        orderSales: filterForm.orderSales || undefined
      })
      tableData.value = res.data.list
      pagination.total = res.data.total
      syncFilterOptions(res.data.list)
    } catch (error: any) {
      ElMessage.error(error?.message || '加载失败')
    } finally {
      loading.value = false
    }
  }

  function syncFilterOptions(list: AccountOpenCustomer[]) {
    const classes = new Set(classOptions.value)
    const depts = new Set(deptOptions.value)
    const sales = new Set(salesOptions.value)
    list.forEach((i) => {
      if (i.className) classes.add(i.className)
      if (i.orderDept) depts.add(i.orderDept)
      if (i.orderSales) sales.add(i.orderSales)
    })
    classOptions.value = [...classes]
    deptOptions.value = [...depts]
    salesOptions.value = [...sales]
  }

  function handleSearch() {
    pagination.page = 1
    loadList()
  }

  function handleReset() {
    filterForm.classNames = []
    filterForm.keyword = ''
    filterForm.stage = ''
    filterForm.stageReason = ''
    filterForm.userType = ''
    filterForm.orderDept = ''
    filterForm.orderSales = ''
    ptradeRange.value = null
    handleSearch()
  }

  function handleTabChange() {
    handleSearch()
  }

  onMounted(async () => {
    applyQueryFromRoute()
    try {
      const seed = await fetchAccountOpenList({ page: 1, pageSize: 100, tab: 'all' })
      syncFilterOptions(seed.data.list)
    } catch {
      /* ignore seed errors */
    }
    loadList()
  })

  watch(
    () => [route.query.stage, route.query.userType, route.query.poolTab, route.query.keyword],
    () => {
      applyQueryFromRoute()
      pagination.page = 1
      loadList()
    }
  )
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .pool-tabs {
    margin-bottom: 8px;
  }

  .pool-tip {
    flex-shrink: 0;
    margin-bottom: 10px;
    font-size: 13px;
    color: var(--el-text-color-secondary);
    line-height: 1.5;
  }

  .user-type-tip {
    border-bottom: 1px dashed var(--el-color-primary);
    cursor: help;
  }
</style>
