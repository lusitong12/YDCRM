<template>
  <div class="business-stats-page kexiang-customer-reply-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="80px">
        <ElFormItem label="服务部门">
          <ElSelect v-model="filterForm.deptId" placeholder="全部" clearable>
            <ElOption
              v-for="item in deptOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="员工姓名">
          <ElInput
            v-model="filterForm.employeeName"
            placeholder="模糊搜索"
            clearable
          />
        </ElFormItem>
        <ElFormItem label="期次名称">
          <ElSelect
            v-model="filterForm.periodName"
            placeholder="全部"
            filterable
            clearable
          >
            <ElOption v-for="item in periodOptions" :key="item" :label="item" :value="item" />
          </ElSelect>
        </ElFormItem>
        <div class="filter-time-inline">
          <span class="filter-time-label">时间</span>
          <div class="time-filter">
            <ElRadioGroup v-model="filterForm.timeType" @change="onTimeTypeChange">
              <ElRadioButton value="today">今日</ElRadioButton>
              <ElRadioButton value="7d">近7天</ElRadioButton>
              <ElRadioButton value="30d">近30天</ElRadioButton>
              <ElRadioButton value="custom">自定义</ElRadioButton>
            </ElRadioGroup>
            <ElDatePicker
              v-if="filterForm.timeType === 'custom'"
              v-model="filterForm.dateRange"
              type="daterange"
              value-format="YYYY-MM-DD"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              style="width: 260px"
            />
          </div>
        </div>
        <ElFormItem label=" ">
          <div class="filter-buttons">
            <ElButton type="primary" :icon="Search" @click="handleSearch">查询</ElButton>
            <ElButton @click="handleReset">重置</ElButton>
          </div>
        </ElFormItem>
      </ElForm>
    </ElCard>

    <MetricsCards :items="metricItems" :columns="4" />

    <ElCard shadow="never" class="table-card">
      <div class="table-toolbar">
        <div class="toolbar-actions">
          <ElButton v-if="activeTab === 'pending'" type="primary" @click="openBatchHandle"
            >批量处理</ElButton
          >
        </div>
        <div class="update-tip">
          <div v-if="lastUpdateTime">最近更新时间：{{ lastUpdateTime }}</div>
        </div>
      </div>

      <ElTabs v-model="activeTab" @tab-change="onTabChange">
        <ElTabPane label="待处理" name="pending" />
        <ElTabPane label="超时已处理" name="handled" />
      </ElTabs>

      <div class="table-container">
        <ElTable
          v-if="activeTab === 'pending'"
          v-loading="loading"
          :data="pendingData"
          height="100%"
          @selection-change="onSelectionChange"
        >
          <ElTableColumn type="selection" width="48" />
          <ElTableColumn prop="customerName" label="客户姓名" width="100" />
          <ElTableColumn prop="customerNickname" label="客户昵称" width="120">
            <template #default="{ row }">
              <ElButton link type="primary" @click="openCustomer(row)">{{
                row.customerNickname
              }}</ElButton>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="customerGrade" label="客户分级" width="90" align="center" />
          <ElTableColumn label="消息内容" min-width="200">
            <template #default="{ row }">
              <span class="msg-preview">{{ row.messagePreview }}</span>
              <ElButton link type="primary" @click="openMessages(row)">更多</ElButton>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="waitMinutes" label="等待时长(分)" width="120" align="right" />
          <ElTableColumn prop="sendTime" label="发送消息时间" width="170" />
          <ElTableColumn prop="timeoutStatus" label="超时状态" width="100" align="center">
            <template #default="{ row }">
              <ElTag :type="row.timeoutStatus === 'timedOut' ? 'danger' : 'success'" size="small">
                {{ row.timeoutStatus === 'timedOut' ? '已超时' : '未超时' }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn
            prop="serviceDept"
            label="服务部门"
            min-width="160"
            show-overflow-tooltip
          />
          <ElTableColumn prop="serviceEmployee" label="服务人员" width="100" />
          <ElTableColumn label="操作" fixed="right" width="90">
            <template #default="{ row }">
              <ElButton link type="primary" @click="openHandle([row.id])">处理</ElButton>
            </template>
          </ElTableColumn>
        </ElTable>

        <ElTable v-else v-loading="loading" :data="handledData" height="100%">
          <ElTableColumn prop="customerName" label="客户姓名" width="100" />
          <ElTableColumn prop="customerNickname" label="客户昵称" width="120">
            <template #default="{ row }">
              <ElButton link type="primary" @click="openCustomer(row)">{{
                row.customerNickname
              }}</ElButton>
            </template>
          </ElTableColumn>
          <ElTableColumn
            prop="messageContent"
            label="消息内容"
            min-width="200"
            show-overflow-tooltip
          />
          <ElTableColumn prop="waitMinutes" label="等待时长(分)" width="120" align="right" />
          <ElTableColumn prop="sendTime" label="发送消息时间" width="170" />
          <ElTableColumn prop="replyStatus" label="回复状态" width="120" align="center">
            <template #default="{ row }">
              <ElTag size="small">{{ replyStatusText(row.replyStatus) }}</ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn
            prop="handleRemark"
            label="处理说明"
            min-width="140"
            show-overflow-tooltip
          />
          <ElTableColumn prop="serviceEmployee" label="服务人员" width="100" />
          <ElTableColumn
            prop="serviceDept"
            label="服务部门"
            min-width="160"
            show-overflow-tooltip
          />
        </ElTable>
      </div>

      <div class="pagination-container">
        <ElPagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="loadList"
          @current-change="loadList"
        />
      </div>
    </ElCard>

    <HandleDialog v-model="handleVisible" :ids="handleIds" @success="onHandleSuccess" />
    <PendingMessagesDialog v-model="msgVisible" :pending-id="msgPendingId" />
  </div>
</template>

<script setup lang="ts">
  import { Search } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { onMounted, reactive, ref, computed, watch } from 'vue'
  import {
    fetchCustomerReplyMetrics,
    fetchHandledMessageList,
    fetchKexiangDeptOptions,
    fetchKexiangPeriodOptions,
    fetchPendingCustomerList
  } from '@/api/kexiang-report'
  import type {
    CustomerReplyMetrics,
    HandledMessageItem,
    KexiangDictItem,
    PendingCustomerItem
  } from '@/types/kexiang-report'
  import MetricsCards from '../components/MetricsCards.vue'
  import HandleDialog from './components/HandleDialog.vue'
  import PendingMessagesDialog from './components/PendingMessagesDialog.vue'

  defineOptions({ name: 'SalesDataCenterKexiangCustomerReply' })

  const props = defineProps<{
    drillQuery?: { deptId?: string; employeeName?: string; stamp?: number }
  }>()

  const loading = ref(false)
  const activeTab = ref<'pending' | 'handled'>('pending')
  const pendingData = ref<PendingCustomerItem[]>([])
  const handledData = ref<HandledMessageItem[]>([])
  const selectedIds = ref<number[]>([])
  const deptOptions = ref<KexiangDictItem[]>([])
  const periodOptions = ref<string[]>([])
  const lastUpdateTime = ref('')
  const handleVisible = ref(false)
  const handleIds = ref<number[]>([])
  const msgVisible = ref(false)
  const msgPendingId = ref<number | null>(null)
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })

  const metrics = reactive<CustomerReplyMetrics>({
    totalResourceCount: 0,
    consultCustomerCount: 0,
    pendingCustomerCount: 0,
    timeoutCustomerCount: 0,
    timeoutRate: '0.0%',
    repliedCustomerCount: 0,
    replyRate: '0.0%',
    avgResponseDuration: '0分',
    noNeedReplyCount: 0,
    lastUpdateTime: ''
  })

  const metricItems = computed(() => [
    { label: '总资源数', value: metrics.totalResourceCount },
    { label: '咨询客户数', value: metrics.consultCustomerCount },
    { label: '待回复客户数', value: metrics.pendingCustomerCount },
    {
      label: '超时预警客户数',
      value: metrics.timeoutCustomerCount,
      sub: `超时率 ${metrics.timeoutRate}`
    },
    {
      label: '已回复客户数',
      value: metrics.repliedCustomerCount,
      sub: `回复率 ${metrics.replyRate}`
    },
    { label: '平均响应时长', value: metrics.avgResponseDuration },
    { label: '无需回复客户数', value: metrics.noNeedReplyCount }
  ])

  const filterForm = reactive({
    deptId: '' as string,
    employeeName: '',
    periodName: '',
    timeType: 'today' as 'today' | '7d' | '30d' | 'custom',
    dateRange: [] as string[]
  })

  function formatDate(d: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  function shiftDays(base: Date, delta: number): Date {
    const d = new Date(base)
    d.setDate(d.getDate() + delta)
    return d
  }

  function getDateRange(): [string, string] {
    const todayDate = new Date()
    const today = formatDate(todayDate)
    if (filterForm.timeType === '7d') {
      return [formatDate(shiftDays(todayDate, -6)), today]
    }
    if (filterForm.timeType === '30d') {
      return [formatDate(shiftDays(todayDate, -29)), today]
    }
    if (filterForm.timeType === 'custom' && filterForm.dateRange?.length === 2) {
      return [filterForm.dateRange[0], filterForm.dateRange[1]]
    }
    return [today, today]
  }

  function buildQuery() {
    const [dateStart, dateEnd] = getDateRange()
    return {
      deptId: filterForm.deptId || undefined,
      employeeName: filterForm.employeeName || undefined,
      periodName: filterForm.periodName || undefined,
      dateStart,
      dateEnd,
      timeType: filterForm.timeType
    }
  }

  async function loadDicts() {
    try {
      const [deptRes, periodRes] = await Promise.all([
        fetchKexiangDeptOptions(),
        fetchKexiangPeriodOptions()
      ])
      deptOptions.value = deptRes.data
      periodOptions.value = periodRes.data
    } catch (error: any) {
      ElMessage.error(error.message || '字典加载失败')
    }
  }

  async function loadMetrics() {
    try {
      const res = await fetchCustomerReplyMetrics(buildQuery())
      Object.assign(metrics, res.data)
      lastUpdateTime.value = res.data.lastUpdateTime
    } catch (error: any) {
      ElMessage.error(error.message || '指标加载失败')
    }
  }

  async function loadList() {
    loading.value = true
    try {
      if (activeTab.value === 'pending') {
        const res = await fetchPendingCustomerList({
          ...buildQuery(),
          page: pagination.page,
          pageSize: pagination.pageSize
        })
        pendingData.value = res.data.list
        pagination.total = res.data.total
        lastUpdateTime.value = res.data.lastUpdateTime
      } else {
        const res = await fetchHandledMessageList({
          ...buildQuery(),
          page: pagination.page,
          pageSize: pagination.pageSize
        })
        handledData.value = res.data.list
        pagination.total = res.data.total
        lastUpdateTime.value = res.data.lastUpdateTime
      }
    } catch (error: any) {
      ElMessage.error(error.message || '加载失败')
    } finally {
      loading.value = false
    }
  }

  async function refreshAll() {
    await Promise.all([loadMetrics(), loadList()])
  }

  function handleSearch() {
    if (
      filterForm.timeType === 'custom' &&
      (!filterForm.dateRange || filterForm.dateRange.length < 2)
    ) {
      ElMessage.warning('请选择自定义时间范围')
      return
    }
    pagination.page = 1
    refreshAll()
  }

  function handleReset() {
    filterForm.deptId = ''
    filterForm.employeeName = ''
    filterForm.periodName = ''
    filterForm.timeType = 'today'
    filterForm.dateRange = []
    pagination.page = 1
    refreshAll()
  }

  function onTimeTypeChange() {
    if (filterForm.timeType !== 'custom') filterForm.dateRange = []
  }

  function onTabChange() {
    selectedIds.value = []
    pagination.page = 1
    loadList()
  }

  function onSelectionChange(rows: PendingCustomerItem[]) {
    selectedIds.value = rows.map((row) => row.id)
  }

  function openHandle(ids: number[]) {
    handleIds.value = ids
    handleVisible.value = true
  }

  function openBatchHandle() {
    if (!selectedIds.value.length) {
      ElMessage.warning('请选择要处理的记录')
      return
    }
    openHandle([...selectedIds.value])
  }

  function openMessages(row: PendingCustomerItem) {
    msgPendingId.value = row.id
    msgVisible.value = true
  }

  function openCustomer(row: { customerNickname: string }) {
    ElMessage.info(`打开客户详情：${row.customerNickname}（原型占位）`)
  }

  function onHandleSuccess() {
    selectedIds.value = []
    refreshAll()
  }

  function replyStatusText(status: HandledMessageItem['replyStatus']) {
    if (status === 'wecom') return '企微已回复'
    if (status === 'outbound') return '外呼已回复'
    return '无需回复'
  }

  function applyDrillQuery(query?: { deptId?: string; employeeName?: string }) {
    if (!query) return
    if (query.deptId) filterForm.deptId = String(query.deptId)
    if (query.employeeName) filterForm.employeeName = String(query.employeeName)
  }

  watch(
    () => props.drillQuery?.stamp,
    async (stamp) => {
      if (!stamp) return
      applyDrillQuery(props.drillQuery)
      pagination.page = 1
      await refreshAll()
    }
  )

  onMounted(async () => {
    applyDrillQuery(props.drillQuery)
    await loadDicts()
    await refreshAll()
  })
</script>

<style lang="scss" scoped>
  @use '../../styles/page.scss';

  .time-filter {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
  }

  .msg-preview {
    display: inline-block;
    max-width: 160px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    vertical-align: bottom;
    margin-right: 4px;
  }

  :deep(.el-tabs) {
    flex-shrink: 0;
  }
</style>
