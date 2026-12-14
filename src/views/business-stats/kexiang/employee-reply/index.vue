<template>
  <!-- 客响报表-员工回复统计：领导视角排行与催办 -->
  <div class="business-stats-page kexiang-employee-reply-page">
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
          <ElRadioGroup v-model="dimension" @change="handleSearch">
            <ElRadioButton value="dept">部门</ElRadioButton>
            <ElRadioButton value="group">组</ElRadioButton>
            <ElRadioButton value="team">小组</ElRadioButton>
            <ElRadioButton value="employee">员工</ElRadioButton>
          </ElRadioGroup>
          <ElButton v-if="dimension === 'employee'" type="primary" @click="handleBatchUrge">
            批量催办
          </ElButton>
        </div>
        <div class="update-tip">
          <div v-if="lastUpdateTime">最近更新时间：{{ lastUpdateTime }}</div>
        </div>
      </div>

      <div class="table-container">
        <ElTable
          v-loading="loading"
          :data="tableData"
          height="100%"
          @selection-change="onSelectionChange"
          @sort-change="onSortChange"
        >
          <ElTableColumn type="selection" width="48" :selectable="rowSelectable" />
          <ElTableColumn :label="nameColumnLabel" prop="name" min-width="140" />
          <ElTableColumn
            v-if="dimension === 'employee'"
            prop="deptPath"
            label="部门名称"
            min-width="180"
            show-overflow-tooltip
          />
          <ElTableColumn
            prop="totalResourceCount"
            label="总资源数"
            width="100"
            align="right"
            sortable="custom"
          />
          <ElTableColumn
            prop="consultCustomerCount"
            label="咨询客户数"
            width="120"
            align="right"
            sortable="custom"
          />
          <ElTableColumn
            prop="pendingCustomerCount"
            label="待回复客户数"
            width="130"
            align="right"
            sortable="custom"
          />
          <ElTableColumn
            prop="timeoutCustomerCount"
            label="超时预警客户数"
            width="140"
            align="right"
            sortable="custom"
          />
          <ElTableColumn
            prop="repliedCustomerCount"
            label="已回复客户数"
            width="130"
            align="right"
            sortable="custom"
          />
          <ElTableColumn
            prop="avgResponseMinutes"
            label="平均响应时长"
            width="130"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">{{ row.avgResponseDuration }}</template>
          </ElTableColumn>
          <ElTableColumn
            prop="noNeedReplyCount"
            label="无需回复客户数"
            width="140"
            align="right"
            sortable="custom"
          />
          <ElTableColumn
            prop="timeoutRate"
            label="超时率"
            width="100"
            align="right"
            sortable="custom"
          />
          <ElTableColumn
            prop="replyRate"
            label="回复率"
            width="100"
            align="right"
            sortable="custom"
          />
          <ElTableColumn
            prop="urgeRate"
            label="催办率"
            width="100"
            align="right"
            sortable="custom"
          />
          <ElTableColumn label="操作" fixed="right" width="180">
            <template #default="{ row }">
              <ElButton link type="primary" @click="goPending(row)">待回复客户</ElButton>
              <ElButton
                v-if="dimension === 'employee'"
                link
                type="primary"
                :disabled="!row.canUrge"
                @click="handleUrge([row.employeeId!])"
              >
                催办
              </ElButton>
            </template>
          </ElTableColumn>
        </ElTable>
      </div>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { Search } from '@element-plus/icons-vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { computed, onMounted, reactive, ref } from 'vue'
  import {
    fetchEmployeeReplyMetrics,
    fetchEmployeeStatList,
    fetchKexiangDeptOptions,
    fetchKexiangPeriodOptions,
    submitUrgeEmployees
  } from '@/api/kexiang-report'
  import type {
    EmployeeReplyMetrics,
    EmployeeStatDimension,
    EmployeeStatRow,
    KexiangDictItem
  } from '@/types/kexiang-report'
  import MetricsCards from '../components/MetricsCards.vue'

  defineOptions({ name: 'SalesDataCenterKexiangEmployeeReply' })

  const emit = defineEmits<{
    drill: [payload: { deptId?: string; employeeName?: string }]
  }>()

  const loading = ref(false)
  const dimension = ref<EmployeeStatDimension>('dept')
  const tableData = ref<EmployeeStatRow[]>([])
  const selectedRows = ref<EmployeeStatRow[]>([])
  const deptOptions = ref<KexiangDictItem[]>([])
  const periodOptions = ref<string[]>([])
  const lastUpdateTime = ref('')
  const sortField = ref('')
  const sortOrder = ref<'asc' | 'desc' | ''>('')

  const metrics = reactive<EmployeeReplyMetrics>({
    totalResourceCount: 0,
    consultCustomerCount: 0,
    pendingCustomerCount: 0,
    timeoutCustomerCount: 0,
    timeoutRate: '0.0%',
    repliedCustomerCount: 0,
    replyRate: '0.0%',
    avgResponseDuration: '0分',
    noNeedReplyCount: 0,
    lastUpdateTime: '',
    timeoutEmployeeCount: 0,
    timeoutEmployeeRate: '0.0%',
    urgeRate: '0.0%'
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
    { label: '无需回复客户数', value: metrics.noNeedReplyCount },
    {
      label: '超时员工数',
      value: metrics.timeoutEmployeeCount,
      sub: `超时率 ${metrics.timeoutEmployeeRate}`
    },
    { label: '催办率', value: metrics.urgeRate }
  ])

  const filterForm = reactive({
    deptId: '' as string,
    employeeName: '',
    periodName: '',
    timeType: 'today' as 'today' | '7d' | '30d' | 'custom',
    dateRange: [] as string[]
  })

  const nameColumnLabel = computed(() => {
    if (dimension.value === 'employee') return '员工姓名'
    if (dimension.value === 'group') return '组名称'
    if (dimension.value === 'team') return '小组名称'
    return '部门名称'
  })

  function formatDate(d: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  function getDateRange(): [string, string] {
    const today = new Date()
    const todayText = formatDate(today)
    if (filterForm.timeType === '7d') {
      const start = new Date(today)
      start.setDate(today.getDate() - 6)
      return [formatDate(start), todayText]
    }
    if (filterForm.timeType === '30d') {
      const start = new Date(today)
      start.setDate(today.getDate() - 29)
      return [formatDate(start), todayText]
    }
    if (filterForm.timeType === 'custom' && filterForm.dateRange?.length === 2) {
      return [filterForm.dateRange[0], filterForm.dateRange[1]]
    }
    return [todayText, todayText]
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
      const res = await fetchEmployeeReplyMetrics(buildQuery())
      Object.assign(metrics, res.data)
      lastUpdateTime.value = res.data.lastUpdateTime
    } catch (error: any) {
      ElMessage.error(error.message || '指标加载失败')
    }
  }

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchEmployeeStatList({
        ...buildQuery(),
        dimension: dimension.value,
        sortField: sortField.value || undefined,
        sortOrder: sortOrder.value || undefined
      })
      tableData.value = res.data.list
      lastUpdateTime.value = res.data.lastUpdateTime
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
    refreshAll()
  }

  function handleReset() {
    filterForm.deptId = ''
    filterForm.employeeName = ''
    filterForm.periodName = ''
    filterForm.timeType = 'today'
    filterForm.dateRange = []
    dimension.value = 'dept'
    sortField.value = ''
    sortOrder.value = ''
    refreshAll()
  }

  function onTimeTypeChange() {
    if (filterForm.timeType !== 'custom') filterForm.dateRange = []
  }

  function onSelectionChange(rows: EmployeeStatRow[]) {
    selectedRows.value = rows
  }

  function rowSelectable(row: EmployeeStatRow) {
    return dimension.value === 'employee' && !!row.canUrge
  }

  function onSortChange(payload: { prop: string; order: string | null }) {
    sortField.value = payload.order ? payload.prop : ''
    sortOrder.value =
      payload.order === 'ascending' ? 'asc' : payload.order === 'descending' ? 'desc' : ''
    loadList()
  }

  function goPending(row: EmployeeStatRow) {
    emit('drill', {
      deptId: row.deptId || '',
      employeeName: dimension.value === 'employee' ? row.name : ''
    })
  }

  async function handleUrge(ids: string[]) {
    const validIds = ids.filter(Boolean)
    if (!validIds.length) {
      ElMessage.warning('请选择要催办的员工')
      return
    }
    try {
      await ElMessageBox.confirm('确认向所选员工发起企微催办？', '催办确认', { type: 'warning' })
      const res = await submitUrgeEmployees(validIds)
      ElMessage.success(`催办成功（${res.data.count}人）`)
      await refreshAll()
    } catch (error: any) {
      if (error === 'cancel' || error === 'close') return
      ElMessage.error(error.message || '催办失败')
    }
  }

  function handleBatchUrge() {
    const ids = selectedRows.value.map((row) => row.employeeId || '').filter(Boolean)
    handleUrge(ids)
  }

  onMounted(async () => {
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

  .toolbar-actions {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }
</style>
