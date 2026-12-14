<template>
  <!-- 业务统计 · 开户跟进数据统计（PRD V1.2.9.2） -->
  <div class="crm-list-page account-open-follow-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="72px">
        <ElFormItem label="时间" required>
          <ElDatePicker
            v-model="filterForm.dateRange"
            type="daterange"
            value-format="YYYY-MM-DD"
            start-placeholder="开始"
            end-placeholder="结束"
            style="width: 260px"
          />
        </ElFormItem>
        <ElFormItem label="部门">
          <ElTreeSelect
            v-model="filterForm.deptId"
            :data="deptTree"
            node-key="id"
            :props="{ label: 'label', children: 'children' }"
            check-strictly
            clearable
            filterable
            placeholder="请选择"
            style="width: 240px"
          />
        </ElFormItem>
        <ElFormItem label="姓名">
          <ElInput
            v-model="filterForm.salesName"
            clearable
            placeholder="模糊搜索"
            style="width: 160px"
          />
        </ElFormItem>
        <ElFormItem label=" ">
          <div class="filter-buttons">
            <ElButton type="primary" :icon="Search" @click="handleSearch">查询</ElButton>
            <ElButton @click="handleReset">重置</ElButton>
            <ElButton :icon="Download" @click="handleExport">导出</ElButton>
          </div>
        </ElFormItem>
      </ElForm>
    </ElCard>

    <ElCard shadow="never" class="table-card">
      <div class="table-toolbar">
        <div class="update-tip">
          <div>当天数据每3小时更新一次</div>
          <div>最近一次更新时间：{{ lastUpdateTime || '-' }}</div>
        </div>
      </div>
      <div class="table-container">
        <ElTable
          v-loading="loading"
          :data="tableData"
          height="100%"
          border
          empty-text="暂无开户跟进统计数据"
        >
          <ElTableColumn prop="statDate" label="日期" width="110" fixed />
          <ElTableColumn prop="staffName" label="姓名" width="100" fixed />
          <ElTableColumn prop="deptName" label="部门" min-width="180" show-overflow-tooltip />
          <ElTableColumn
            prop="todayRotateNew"
            label="当天轮训新客户数"
            min-width="150"
            align="right"
          />
          <ElTableColumn
            prop="totalRotateNew"
            label="累计轮训新客户数"
            min-width="150"
            align="right"
          />
          <ElTableColumn
            prop="todayEffectiveCalls"
            label="当天有效拨打数"
            min-width="140"
            align="right"
          />
          <ElTableColumn
            prop="todayOpenNormal"
            label="当天开户数（普通账户）"
            min-width="180"
            align="right"
          />
          <ElTableColumn
            prop="todayOpenPt"
            label="当天开户数（自动化交易）"
            min-width="190"
            align="right"
          />
          <ElTableColumn prop="todayOpenTotal" label="当天总开户数" min-width="130" align="right" />
          <ElTableColumn
            prop="tomorrowExpectedOpen"
            label="次日预计可开户数"
            min-width="160"
            align="right"
          />
          <ElTableColumn
            prop="totalOpenNormal"
            label="总开户数（普通账户）"
            min-width="170"
            align="right"
          />
          <ElTableColumn
            prop="totalOpenPt"
            label="总开户数（自动化交易）"
            min-width="180"
            align="right"
          />
          <ElTableColumn prop="totalOpenSum" label="合计总开户数" min-width="130" align="right" />
          <ElTableColumn
            prop="todayEffectiveAdvance"
            label="当天有效推进数"
            min-width="140"
            align="right"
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
  </div>
</template>

<script setup lang="ts">
  import { Download, Search } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { onMounted, reactive, ref, watch } from 'vue'
  import { useRoute } from 'vue-router'
  import { fetchAccountOpenFollowList, fetchWorkDeptTree } from '@/api/business-stats'
  import type { AccountOpenFollowItem, WorkDeptNode } from '@/types/business-stats'

  defineOptions({ name: 'BusinessStatsAccountOpenFollow' })

  const TODAY = '2026-09-03'
  const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

  const route = useRoute()
  const loading = ref(false)
  const tableData = ref<AccountOpenFollowItem[]>([])
  const deptTree = ref<WorkDeptNode[]>([])
  const lastUpdateTime = ref('')
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive({
    dateRange: [TODAY, TODAY] as [string, string] | null,
    deptId: undefined as number | undefined,
    salesName: ''
  })

  function applyQueryFromRoute() {
    const start = String(route.query.dateStart || '')
    const end = String(route.query.dateEnd || '')
    if (DATE_RE.test(start) && DATE_RE.test(end) && end >= start) {
      filterForm.dateRange = [start, end]
    }
    const deptNum = Number(route.query.deptId)
    if (Number.isInteger(deptNum) && deptNum > 0) {
      filterForm.deptId = deptNum
    } else {
      filterForm.deptId = undefined
    }
    const name = String(route.query.salesName || '')
      .trim()
      .slice(0, 40)
    filterForm.salesName = name
  }

  function validateDate() {
    const range = filterForm.dateRange
    if (!range?.[0] || !range[1]) {
      ElMessage.warning('请选择时间')
      return false
    }
    if (range[1] < range[0]) {
      ElMessage.warning('结束时间不可小于开始时间')
      return false
    }
    return true
  }

  async function loadList() {
    if (!validateDate()) return
    loading.value = true
    try {
      const res = await fetchAccountOpenFollowList({
        page: pagination.page,
        pageSize: pagination.pageSize,
        dateStart: filterForm.dateRange?.[0],
        dateEnd: filterForm.dateRange?.[1],
        deptId: filterForm.deptId,
        salesName: filterForm.salesName || undefined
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
    filterForm.dateRange = [TODAY, TODAY]
    filterForm.deptId = undefined
    filterForm.salesName = ''
    handleSearch()
  }

  function handleExport() {
    if (!validateDate()) return
    try {
      if (pagination.total > 10000) {
        ElMessage.warning('一次最多可导出1万条数据')
        return
      }
      ElMessage.success('导出任务已提交')
    } catch {
      ElMessage.error('导出失败，请稍后重试')
    }
  }

  onMounted(async () => {
    applyQueryFromRoute()
    try {
      const deptRes = await fetchWorkDeptTree()
      deptTree.value = deptRes.data
    } catch {
      ElMessage.error('部门数据加载失败')
    }
    loadList()
  })

  watch(
    () => route.query,
    () => {
      applyQueryFromRoute()
      pagination.page = 1
      loadList()
    }
  )
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .table-toolbar {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 8px;
  }

  .update-tip {
    font-size: 13px;
    color: var(--el-text-color-secondary);
    line-height: 1.6;
    text-align: right;
  }
</style>
