<template>
  <!-- 销售数据中心 - 新购销售看板（进线） -->
  <div v-loading="loading" class="crm-list-page npb-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="80px">
        <ElFormItem label="选择期次">
          <ElSelect
            v-model="filterForm.periodId"
            filterable
            placeholder="请选择期次"
            style="width: 240px"
          >
            <ElOption
              v-for="item in periodOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="服务部门">
          <ElSelect
            v-model="filterForm.deptId"
            clearable
            filterable
            placeholder="全部"
            style="width: 200px"
            @change="onDeptChange"
          >
            <ElOption
              v-for="item in deptOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="销售姓名">
          <ElSelect
            v-model="filterForm.salesId"
            clearable
            filterable
            placeholder="全部"
            style="width: 160px"
          >
            <ElOption
              v-for="item in salesOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="接量状态">
          <ElSelect
            v-model="filterForm.receiveStatus"
            clearable
            placeholder="全部"
            style="width: 140px"
          >
            <ElOption
              v-for="item in receiveStatusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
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

    <template v-if="hasPeriod">
      <InboundOverview :data="board.overview" />
      <WecomInboundTable :rows="board.wecomRows" />
      <CoreMetrics :data="board.metrics" />
      <RankBoard v-model:dimension="rankDimension" :data="board.ranks" />
      <CustomerDetail :rows="board.customers" />
    </template>
    <ElEmpty v-else description="暂无进线中期次，看板缺省" />
  </div>
</template>

<script setup lang="ts">
  import { Search } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { onMounted, reactive, ref, watch } from 'vue'
  import {
    fetchNpbBoard,
    fetchNpbDefaultPeriodId,
    fetchNpbDeptOptions,
    fetchNpbPeriodOptions,
    fetchNpbSalesOptions
  } from '@/api/new-purchase-board'
  import { RECEIVE_STATUS_LABEL } from '@/constants/new-purchase-board'
  import type {
    NpbBoardData,
    NpbDictItem,
    NpbPeriodOption,
    NpbQuery,
    RankDimension,
    ReceiveStatus
  } from '@/types/new-purchase-board'
  import CoreMetrics from './components/CoreMetrics.vue'
  import CustomerDetail from './components/CustomerDetail.vue'
  import InboundOverview from './components/InboundOverview.vue'
  import RankBoard from './components/RankBoard.vue'
  import WecomInboundTable from './components/WecomInboundTable.vue'

  defineOptions({ name: 'SalesDataCenterNewPurchaseBoard' })

  const loading = ref(false)
  const hasPeriod = ref(true)
  const periodOptions = ref<NpbPeriodOption[]>([])
  const deptOptions = ref<NpbDictItem[]>([])
  const salesOptions = ref<NpbDictItem[]>([])
  const rankDimension = ref<RankDimension>('employee')
  const defaultPeriodId = ref('')

  const receiveStatusOptions = (
    Object.keys(RECEIVE_STATUS_LABEL) as ReceiveStatus[]
  ).map((value) => ({ value, label: RECEIVE_STATUS_LABEL[value] }))

  const filterForm = reactive<NpbQuery>({
    periodId: '',
    deptId: '',
    salesId: '',
    receiveStatus: ''
  })

  const emptyBoard = (): NpbBoardData => ({
    overview: {
      receiveStatus: '',
      showReceiveStatus: false,
      inboundTimeRange: '',
      inboundStatus: '',
      inboundStartTime: '',
      inboundEndTime: '',
      actualCount: 0,
      targetCount: 0,
      progressPercent: 0
    },
    wecomRows: [],
    metrics: {
      deleteCount: 0,
      deleteRate: 0,
      bubbleCount: 0,
      bubbleRate: 0,
      addCount: 0,
      addRate: 0,
      notAddCount: 0
    },
    ranks: {
      deleteRate: {
        avg: 0,
        totalCount: 0,
        unitLabel: '员工',
        currentName: '',
        currentRank: null,
        avgTip: '',
        list: []
      },
      bubbleRate: {
        avg: 0,
        totalCount: 0,
        unitLabel: '员工',
        currentName: '',
        currentRank: null,
        avgTip: '',
        list: []
      }
    },
    customers: []
  })

  const board = reactive<NpbBoardData>(emptyBoard())
  let boardRequestId = 0

  async function loadOptions() {
    const [periodRes, deptRes, defaultRes] = await Promise.all([
      fetchNpbPeriodOptions(),
      fetchNpbDeptOptions(),
      fetchNpbDefaultPeriodId()
    ])
    periodOptions.value = periodRes.data
    deptOptions.value = deptRes.data
    defaultPeriodId.value = defaultRes.data
    filterForm.periodId = defaultRes.data
    hasPeriod.value = Boolean(defaultRes.data)
    await loadSalesOptions()
  }

  async function loadSalesOptions() {
    const res = await fetchNpbSalesOptions(filterForm.deptId || undefined)
    salesOptions.value = res.data
  }

  async function onDeptChange() {
    filterForm.salesId = ''
    await loadSalesOptions()
  }

  async function loadBoard() {
    if (!filterForm.periodId) {
      hasPeriod.value = false
      Object.assign(board, emptyBoard())
      return
    }
    const requestId = ++boardRequestId
    loading.value = true
    try {
      const res = await fetchNpbBoard({ ...filterForm }, rankDimension.value)
      if (requestId !== boardRequestId) return
      Object.assign(board, res.data)
      hasPeriod.value = true
    } catch {
      if (requestId !== boardRequestId) return
      ElMessage.error('加载看板数据失败')
    } finally {
      if (requestId === boardRequestId) loading.value = false
    }
  }

  function handleSearch() {
    loadBoard()
  }

  async function handleReset() {
    filterForm.periodId = defaultPeriodId.value
    filterForm.deptId = ''
    filterForm.salesId = ''
    filterForm.receiveStatus = ''
    rankDimension.value = 'employee'
    await loadSalesOptions()
    await loadBoard()
  }

  watch(rankDimension, () => {
    loadBoard()
  })

  onMounted(async () => {
    try {
      await loadOptions()
      await loadBoard()
    } catch {
      ElMessage.error('初始化看板失败')
    }
  })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .npb-page {
    overflow: auto;
  }
</style>
