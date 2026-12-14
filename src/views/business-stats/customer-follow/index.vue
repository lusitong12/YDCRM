<template>
  <!-- 业务统计-客户跟进数据统计（V1.2.1.1 + .11） -->
  <div class="business-stats-page customer-follow-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="100px">
        <ElFormItem label="时间">
          <ElDatePicker
            v-model="filterForm.dateRange"
            type="daterange"
            value-format="YYYY-MM-DD"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 260px"
          />
        </ElFormItem>
        <ElFormItem label="期次名称">
          <ElSelect v-model="filterForm.periodName" placeholder="全部" filterable clearable style="width: 220px">
            <ElOption v-for="item in periodNameOptions" :key="item" :label="item" :value="item" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="客户姓名">
          <ElInput
            v-model="filterForm.customerKeyword"
            placeholder="精准客户ID / 模糊姓名昵称"
            clearable
            style="width: 200px"
          />
        </ElFormItem>
        <ElFormItem label="是否首次踢单">
          <ElSelect v-model="filterForm.firstKickOrder" placeholder="全部" clearable style="width: 120px">
            <ElOption label="是" value="是" />
            <ElOption label="否" value="否" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="SOP流程">
          <ElSelect
            v-model="filterForm.sopNames"
            multiple
            collapse-tags
            collapse-tags-tooltip
            clearable
            filterable
            style="width: 200px"
          >
            <ElOption v-for="item in sopNameOptions" :key="item" :label="item" :value="item" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="阶段类型">
          <ElSelect
            v-model="filterForm.stageNames"
            multiple
            collapse-tags
            collapse-tags-tooltip
            clearable
            style="width: 200px"
          >
            <ElOption label="静止期" value="静止期" />
            <ElOption label="理念期" value="理念期" />
            <ElOption label="售卖期" value="售卖期" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="意向分层标签">
          <ElSelect
            v-model="filterForm.intentTags"
            multiple
            collapse-tags
            collapse-tags-tooltip
            clearable
            filterable
            style="width: 200px"
          >
            <ElOption v-for="item in intentTagOptions" :key="item" :label="item" :value="item" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="服务部门">
          <ElSelect v-model="filterForm.serviceDept" placeholder="全部" clearable style="width: 240px">
            <ElOption v-for="item in deptOptions" :key="item" :label="item" :value="item" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="销售姓名">
          <ElInput v-model="filterForm.salesName" placeholder="模糊搜索销售姓名" clearable style="width: 160px" />
        </ElFormItem>
        <ElFormItem label="资金量">
          <ElSelect v-model="filterForm.fundAmount" placeholder="全部" clearable style="width: 240px">
            <ElOption v-for="item in fundAmountOptions" :key="item" :label="item" :value="item" />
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
      <div class="table-toolbar">
        <div class="toolbar-actions">
          <ElButton @click="handleExport">导出</ElButton>
        </div>
        <div class="update-tip">
          <div>当天数据每 3 小时更新一次</div>
          <div v-if="lastUpdateTime">最近一次更新时间：{{ lastUpdateTime }}</div>
        </div>
      </div>
      <div class="table-container">
        <ElTable v-loading="loading" :data="tableData" height="100%" border stripe>
          <ElTableColumn prop="statDate" label="日期" width="110" />
          <ElTableColumn prop="customerId" label="客户ID" width="120" />
          <ElTableColumn prop="customerName" label="客户姓名" width="100" />
          <ElTableColumn prop="customerNickname" label="客户昵称" width="120">
            <template #default="{ row }">
              <ElButton link type="primary" @click="goCustomerDetail(row)">{{ row.customerNickname }}</ElButton>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="periodName" label="期次名称" min-width="180" show-overflow-tooltip />
          <ElTableColumn prop="stageName" label="所属阶段" width="100" />
          <ElTableColumn prop="fundAmount" label="资金量" width="150" show-overflow-tooltip />
          <ElTableColumn prop="talkMinutes" label="沟通时长" width="110" align="right">
            <template #default="{ row }">
              <ElButton v-if="row.talkMinutes > 0" link type="primary" @click="openCallDetail(row)">
                {{ row.talkMinutes.toFixed(2) }}
              </ElButton>
              <span v-else>{{ Number(row.talkMinutes || 0).toFixed(2) }}</span>
            </template>
          </ElTableColumn>
          <ElTableColumn label="沟通截图" width="100" align="center">
            <template #default="{ row }">
              <ElButton
                v-if="row.screenshotUrls?.length"
                link
                type="primary"
                @click="openScreenshot(row)"
              >
                查看
              </ElButton>
              <span v-else>-</span>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="firstKickOrder" label="是否首次踢单" width="120" align="center" />
          <ElTableColumn prop="noQuoteReason" label="未报价原因" min-width="140" show-overflow-tooltip />
          <ElTableColumn prop="noPayReason" label="未支付原因" min-width="140" show-overflow-tooltip />
          <ElTableColumn prop="intentTags" label="意向分层标签" width="130">
            <template #default="{ row }">
              <ElButton
                v-if="row.intentTags && row.intentMatch"
                link
                type="primary"
                @click="openIntentMatch(row)"
              >
                {{ row.intentTags }}
              </ElButton>
              <span v-else>{{ row.intentTags || '-' }}</span>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="serviceDept" label="服务部门" min-width="220" show-overflow-tooltip />
          <ElTableColumn prop="serviceSales" label="服务销售人员" width="110" />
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

    <!-- 通话明细 -->
    <ElDialog v-model="callDialogVisible" title="通话明细" width="720px" destroy-on-close>
      <ElTable :data="callDetailRows" border max-height="420">
        <ElTableColumn prop="callTime" label="拨打时间" width="170" />
        <ElTableColumn prop="channel" label="通话方式" width="90" />
        <ElTableColumn prop="callDirection" label="呼叫方式" width="90" />
        <ElTableColumn prop="connected" label="是否接通" width="90" align="center" />
        <ElTableColumn label="时间（分钟）" min-width="120" align="right">
          <template #default="{ row }">{{ Number(row.minutes || 0).toFixed(2) }}</template>
        </ElTableColumn>
      </ElTable>
    </ElDialog>

    <!-- 沟通截图 -->
    <ElDialog v-model="shotDialogVisible" title="沟通截图" width="640px" destroy-on-close>
      <div v-if="screenshotUrls.length" class="shot-viewer">
        <ElButton :disabled="shotIndex <= 0" @click="shotIndex -= 1">上一张</ElButton>
        <span class="shot-viewer__index">{{ shotIndex + 1 }} / {{ screenshotUrls.length }}</span>
        <ElButton :disabled="shotIndex >= screenshotUrls.length - 1" @click="shotIndex += 1">下一张</ElButton>
      </div>
      <div class="shot-viewer__img">
        <ElImage :src="screenshotUrls[shotIndex]" fit="contain" style="width: 100%; height: 360px" />
      </div>
    </ElDialog>

    <!-- 意向分层标签-用户满足条件 -->
    <ElDialog
      v-model="intentDialogVisible"
      :title="`用户满足条件 - ${intentDetail?.tagName || ''}`"
      width="720px"
      destroy-on-close
    >
      <div v-if="intentDetail" class="intent-match">
        <div class="intent-match__left">
          <div class="intent-match__title">全部指标</div>
          <ul>
            <li v-for="name in intentDetail.allMetrics" :key="name">{{ name }}</li>
          </ul>
        </div>
        <div class="intent-match__right">
          <div class="intent-match__title">条件组及对应值</div>
          <ElCollapse v-model="intentActiveGroups">
            <ElCollapseItem
              v-for="group in intentDetail.groups"
              :key="group.groupName"
              :title="group.groupName"
              :name="group.groupName"
            >
              <div v-for="m in group.metrics" :key="m.metricName" class="intent-match__row">
                <span class="intent-match__metric">{{ m.metricName }}</span>
                <span class="intent-match__value">{{ m.value }}</span>
              </div>
            </ElCollapseItem>
          </ElCollapse>
        </div>
      </div>
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
  import { Search } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { onMounted, reactive, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { fetchCustomerFollowList } from '@/api/business-stats'
  import type {
    CustomerFollowCallRecord,
    CustomerFollowItem,
    IntentMatchDetail
  } from '@/types/business-stats'
  import {
    CUSTOMER_FOLLOW_DEMO_DATE,
    deptOptions,
    fundAmountOptions,
    intentTagOptions,
    periodNameOptions,
    sopNameOptions
  } from '@/mock/business-stats'

  defineOptions({ name: 'BusinessStatsCustomerFollow' })

  const router = useRouter()
  const loading = ref(false)
  const tableData = ref<CustomerFollowItem[]>([])
  const lastUpdateTime = ref('')
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })

  const callDialogVisible = ref(false)
  const callDetailRows = ref<CustomerFollowCallRecord[]>([])

  const shotDialogVisible = ref(false)
  const screenshotUrls = ref<string[]>([])
  const shotIndex = ref(0)

  const intentDialogVisible = ref(false)
  const intentDetail = ref<IntentMatchDetail | null>(null)
  const intentActiveGroups = ref<string[]>([])

  const defaultDateRange = (): string[] => [CUSTOMER_FOLLOW_DEMO_DATE, CUSTOMER_FOLLOW_DEMO_DATE]

  const filterForm = reactive({
    dateRange: defaultDateRange(),
    periodName: '',
    customerKeyword: '',
    firstKickOrder: '',
    sopNames: [] as string[],
    stageNames: [] as string[],
    intentTags: [] as string[],
    serviceDept: '',
    salesName: '',
    fundAmount: ''
  })

  async function loadList() {
    const [dateStart, dateEnd] = filterForm.dateRange || []
    if (dateStart && dateEnd && dateEnd < dateStart) {
      ElMessage.warning('结束时间不可小于开始时间')
      return
    }
    loading.value = true
    try {
      const res = await fetchCustomerFollowList({
        page: pagination.page,
        pageSize: pagination.pageSize,
        dateStart,
        dateEnd,
        periodName: filterForm.periodName || undefined,
        stageNames: filterForm.stageNames.length ? filterForm.stageNames : undefined,
        firstKickOrder: filterForm.firstKickOrder || undefined,
        sopNames: filterForm.sopNames.length ? filterForm.sopNames : undefined,
        intentTags: filterForm.intentTags.length ? filterForm.intentTags : undefined,
        serviceDept: filterForm.serviceDept || undefined,
        salesName: filterForm.salesName || undefined,
        fundAmount: filterForm.fundAmount || undefined,
        customerKeyword: filterForm.customerKeyword || undefined
      })
      tableData.value = res.data.list
      pagination.total = res.data.total
      lastUpdateTime.value = res.data.lastUpdateTime
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '加载失败')
    } finally {
      loading.value = false
    }
  }

  function handleSearch() {
    pagination.page = 1
    loadList()
  }

  function handleReset() {
    filterForm.dateRange = defaultDateRange()
    filterForm.periodName = ''
    filterForm.customerKeyword = ''
    filterForm.firstKickOrder = ''
    filterForm.sopNames = []
    filterForm.stageNames = []
    filterForm.intentTags = []
    filterForm.serviceDept = ''
    filterForm.salesName = ''
    filterForm.fundAmount = ''
    pagination.page = 1
    loadList()
  }

  function handleExport() {
    if (pagination.total > 10000) {
      ElMessage.warning('一次最多可导出1万条数据')
      return
    }
    ElMessage.success('导出任务已提交（原型演示）')
  }

  function goCustomerDetail(row: CustomerFollowItem) {
    router.push({
      path: `/customer-mgmt/detail/${row.customerDetailId}`,
      query: { from: 'customer-follow' }
    })
  }

  function openCallDetail(row: CustomerFollowItem) {
    callDetailRows.value = row.callRecords || []
    callDialogVisible.value = true
  }

  function openScreenshot(row: CustomerFollowItem) {
    screenshotUrls.value = row.screenshotUrls || []
    shotIndex.value = 0
    shotDialogVisible.value = true
  }

  function openIntentMatch(row: CustomerFollowItem) {
    if (!row.intentMatch) return
    intentDetail.value = row.intentMatch
    intentActiveGroups.value = row.intentMatch.groups.map((g) => g.groupName)
    intentDialogVisible.value = true
  }

  onMounted(loadList)
</script>

<style lang="scss" scoped>
  @use '../styles/page.scss';

  .shot-viewer {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    margin-bottom: 12px;

    &__index {
      min-width: 64px;
      text-align: center;
      color: #606266;
    }

    &__img {
      border: 1px solid var(--el-border-color-lighter);
      border-radius: 8px;
      overflow: hidden;
      background: #f5f7fa;
    }
  }

  .intent-match {
    display: flex;
    gap: 20px;
    min-height: 280px;

    &__left,
    &__right {
      flex: 1;
      min-width: 0;
    }

    &__title {
      font-weight: 600;
      margin-bottom: 10px;
      color: #303133;
    }

    &__left ul {
      margin: 0;
      padding: 0;
      list-style: none;
      border: 1px solid var(--el-border-color-lighter);
      border-radius: 8px;
      overflow: hidden;

      li {
        padding: 10px 12px;
        border-bottom: 1px solid var(--el-border-color-extra-light);
        color: #606266;

        &:last-child {
          border-bottom: none;
        }
      }
    }

    &__row {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      padding: 6px 0;
      font-size: 13px;
    }

    &__metric {
      color: #606266;
    }

    &__value {
      color: #303133;
      text-align: right;
    }
  }
</style>
