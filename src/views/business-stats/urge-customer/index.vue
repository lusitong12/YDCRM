<template>
  <div class="business-stats-page urge-customer-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="110px">
        <ElFormItem label="期次名称" required>
          <ElSelect
            v-model="filterForm.periodName"
            placeholder="请选择期次名称"
            filterable
            clearable
            style="width: 220px"
            @change="handlePeriodChange"
          >
            <ElOption v-for="item in periodNameOptions" :key="item" :label="item" :value="item" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="上课日期">
          <ElDatePicker
            v-model="filterForm.classDate"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="请选择日期"
            style="width: 160px"
          />
        </ElFormItem>
        <ElFormItem label="课程名称">
          <ElSelect
            v-model="filterForm.courseName"
            placeholder="请先选择期次"
            clearable
            style="width: 160px"
            :disabled="!filterForm.periodName"
          >
            <ElOption v-for="item in courseOptions" :key="item" :label="item" :value="item" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="资源类型">
          <ElSelect v-model="filterForm.resourceType" placeholder="全部" clearable style="width: 130px">
            <ElOption label="当期资源" value="当期资源" />
            <ElOption label="库存资源" value="库存资源" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="是否点击">
          <ElSelect v-model="filterForm.clicked" placeholder="全部" clearable style="width: 120px">
            <ElOption label="已点击" value="是" />
            <ElOption label="未点击" value="否" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="是否约课">
          <ElSelect v-model="filterForm.reserved" placeholder="全部" clearable style="width: 120px">
            <ElOption label="已约课" value="是" />
            <ElOption label="未约课" value="否" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="是否到课">
          <ElSelect v-model="filterForm.attended" placeholder="全部" clearable style="width: 120px">
            <ElOption label="已到课" value="是" />
            <ElOption label="未到课" value="否" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="直播是否到课">
          <ElSelect v-model="filterForm.liveAttended" placeholder="全部" clearable style="width: 120px">
            <ElOption label="已到课" value="是" />
            <ElOption label="未到课" value="否" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="回放是否到课">
          <ElSelect v-model="filterForm.replayAttended" placeholder="全部" clearable style="width: 120px">
            <ElOption label="已到课" value="是" />
            <ElOption label="未到课" value="否" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="直播看课时长">
          <div class="range-input">
            <ElInputNumber v-model="filterForm.liveWatchMin" :min="0" :controls="false" placeholder="分钟" />
            <span class="range-sep">-</span>
            <ElInputNumber v-model="filterForm.liveWatchMax" :min="0" :controls="false" placeholder="分钟" />
          </div>
        </ElFormItem>
        <ElFormItem label="回放看课时长">
          <div class="range-input">
            <ElInputNumber v-model="filterForm.replayWatchMin" :min="0" :controls="false" placeholder="分钟" />
            <span class="range-sep">-</span>
            <ElInputNumber v-model="filterForm.replayWatchMax" :min="0" :controls="false" placeholder="分钟" />
          </div>
        </ElFormItem>
        <ElFormItem label="最近通话时间">
          <ElDatePicker
            v-model="callTimeRange"
            type="datetimerange"
            value-format="YYYY-MM-DD HH:mm:ss"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            style="width: 360px"
          />
        </ElFormItem>
        <ElFormItem label="最新通话时长">
          <div class="range-input">
            <ElInputNumber v-model="filterForm.callDurationMin" :min="0" :controls="false" placeholder="分钟" />
            <span class="range-sep">-</span>
            <ElInputNumber v-model="filterForm.callDurationMax" :min="0" :controls="false" placeholder="分钟" />
          </div>
        </ElFormItem>
        <ElFormItem label="服务部门">
          <ElSelect v-model="filterForm.serviceDept" placeholder="全部" clearable style="width: 240px">
            <ElOption v-for="item in deptOptions" :key="item" :label="item" :value="item" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="销售姓名">
          <ElInput v-model="filterForm.salesName" placeholder="模糊搜索" clearable style="width: 140px" />
        </ElFormItem>
        <ElFormItem label="客户ID/姓名/昵称">
          <ElInput
            v-model="filterForm.customerKeyword"
            placeholder="精准ID / 模糊姓名昵称"
            clearable
            style="width: 200px"
          />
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
          <div>数据每 10 分钟更新一次</div>
          <div v-if="lastUpdateTime">最近一次更新时间：{{ lastUpdateTime }}</div>
        </div>
      </div>

      <div v-if="!filterForm.periodName" class="empty-hint">请先选择期次名称后查询数据</div>
      <template v-else>
        <div class="table-container">
          <ElTable v-loading="loading" :data="tableData" height="100%" border stripe>
            <ElTableColumn prop="customerId" label="客户ID" width="120" fixed="left" />
            <ElTableColumn prop="customerName" label="客户姓名" width="100" fixed="left" />
            <ElTableColumn prop="customerNickname" label="客户昵称" width="120" fixed="left">
              <template #default="{ row }">
                <ElButton link type="primary">{{ row.customerNickname }}</ElButton>
              </template>
            </ElTableColumn>
            <ElTableColumn prop="periodName" label="期次名称" min-width="180" show-overflow-tooltip />
            <ElTableColumn prop="classDate" label="上课日期" width="110" />
            <ElTableColumn prop="lessonStartTime" label="课次开始时间" width="110" />
            <ElTableColumn prop="courseName" label="课程名称" width="100" />
            <ElTableColumn prop="resourceType" label="资源类型" width="100" />
            <ElTableColumn prop="clicked" label="是否点击" width="90" align="center" />
            <ElTableColumn prop="reserved" label="是否预约" width="90" align="center" />
            <ElTableColumn prop="attended" label="是否到课" width="90" align="center" />
            <ElTableColumn prop="liveAttended" label="直播是否到课" width="110" align="center" />
            <ElTableColumn prop="replayAttended" label="回放是否到课" width="110" align="center" />
            <ElTableColumn prop="liveWatchMinutes" label="直播看课时长" width="120" align="right">
              <template #default="{ row }">{{ formatMinutes(row.liveWatchMinutes) }}</template>
            </ElTableColumn>
            <ElTableColumn prop="replayWatchMinutes" label="回放看课时长" width="120" align="right">
              <template #default="{ row }">{{ formatMinutes(row.replayWatchMinutes) }}</template>
            </ElTableColumn>
            <ElTableColumn prop="latestCallTime" label="最近通话时间" width="170" />
            <ElTableColumn prop="latestCallMinutes" label="最新通话时长" width="120" align="right">
              <template #default="{ row }">{{ formatMinutes(row.latestCallMinutes) }}</template>
            </ElTableColumn>
            <ElTableColumn label="公众号消息推送" align="center">
              <ElTableColumn prop="mpClicked" label="是否点击" width="90" align="center" />
            </ElTableColumn>
            <ElTableColumn label="AI外呼（看课邀约）" align="center">
              <ElTableColumn prop="aiCalled" label="是否拨打" width="90" align="center" />
              <ElTableColumn prop="aiAnswered" label="是否接听" width="90" align="center" />
              <ElTableColumn prop="aiReserved" label="是否预约" width="90" align="center" />
            </ElTableColumn>
            <ElTableColumn label="手动跟进" align="center">
              <ElTableColumn prop="manualFollowed" label="是否跟进" width="90" align="center" />
              <ElTableColumn prop="manualReserved" label="是否预约" width="90" align="center" />
            </ElTableColumn>
            <ElTableColumn label="APP课程入口" align="center">
              <ElTableColumn prop="appClicked" label="是否点击" width="90" align="center" />
            </ElTableColumn>
            <ElTableColumn label="PC课程入口" align="center">
              <ElTableColumn prop="pcClicked" label="是否点击" width="90" align="center" />
            </ElTableColumn>
            <ElTableColumn label="小程序课程入口" align="center">
              <ElTableColumn prop="miniClicked" label="是否点击" width="90" align="center" />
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
      </template>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { Search } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { computed, onMounted, reactive, ref } from 'vue'
  import { fetchUrgeCustomerList } from '@/api/business-stats'
  import type { UrgeCustomerItem } from '@/types/business-stats'
  import { courseNameMap, deptOptions, periodNameOptions } from '@/mock/business-stats'

  defineOptions({ name: 'BusinessStatsUrgeCustomer' })

  const loading = ref(false)
  const tableData = ref<UrgeCustomerItem[]>([])
  const lastUpdateTime = ref('')
  const callTimeRange = ref<[string, string] | null>(null)

  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })

  const defaultFilter = () => ({
    periodName: '',
    classDate: '2026-07-20',
    courseName: '',
    resourceType: '',
    clicked: '',
    reserved: '',
    attended: '',
    liveAttended: '',
    replayAttended: '',
    liveWatchMin: undefined as number | undefined,
    liveWatchMax: undefined as number | undefined,
    replayWatchMin: undefined as number | undefined,
    replayWatchMax: undefined as number | undefined,
    callDurationMin: undefined as number | undefined,
    callDurationMax: undefined as number | undefined,
    serviceDept: '',
    salesName: '',
    customerKeyword: ''
  })

  const filterForm = reactive(defaultFilter())

  const courseOptions = computed(() => {
    if (!filterForm.periodName) return []
    return courseNameMap[filterForm.periodName] || []
  })

  function formatMinutes(value: number) {
    return Number(value || 0).toFixed(2)
  }

  function handlePeriodChange() {
    filterForm.courseName = ''
  }

  async function loadList() {
    if (!filterForm.periodName) {
      tableData.value = []
      pagination.total = 0
      return
    }
    loading.value = true
    try {
      const [callTimeStart, callTimeEnd] = callTimeRange.value || []
      const res = await fetchUrgeCustomerList({
        ...filterForm,
        callTimeStart,
        callTimeEnd,
        page: pagination.page,
        pageSize: pagination.pageSize
      })
      tableData.value = res.data.list
      pagination.total = res.data.total
      lastUpdateTime.value = res.data.lastUpdateTime
    } catch (error: any) {
      ElMessage.error(error.message || '加载失败')
    } finally {
      loading.value = false
    }
  }

  function handleSearch() {
    if (!filterForm.periodName) {
      ElMessage.warning('请先选择期次名称')
      return
    }
    pagination.page = 1
    loadList()
  }

  function handleReset() {
    Object.assign(filterForm, defaultFilter())
    callTimeRange.value = null
    pagination.page = 1
    tableData.value = []
    pagination.total = 0
    lastUpdateTime.value = ''
  }

  function handleExport() {
    if (pagination.total > 10000) {
      ElMessage.warning('一次最多可导出1万条数据')
      return
    }
    ElMessage.success('导出任务已提交（原型演示）')
  }

  onMounted(() => {
    filterForm.periodName = periodNameOptions[0]
    loadList()
  })
</script>

<style lang="scss" scoped>
  @use '../styles/page.scss';

  .urge-customer-page {
    .range-input {
      display: flex;
      align-items: center;
      gap: 8px;

      :deep(.el-input-number) {
        width: 90px;
      }

      .range-sep {
        color: var(--el-text-color-secondary);
      }
    }
  }
</style>
