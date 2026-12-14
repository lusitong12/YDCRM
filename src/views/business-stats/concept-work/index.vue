<template>
  <!-- 业务统计 · 理念工作执行数据统计（PRD V1.2.1.2） -->
  <div class="crm-list-page concept-work-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="90px">
        <ElFormItem label="时间">
          <ElDatePicker
            v-model="filterForm.dateRange"
            type="daterange"
            value-format="YYYY-MM-DD"
            start-placeholder="开始"
            end-placeholder="结束"
            style="width: 260px"
          />
        </ElFormItem>
        <ElFormItem label="服务部门">
          <ElTreeSelect
            v-model="filterForm.deptId"
            :data="deptTree"
            node-key="id"
            :props="{ label: 'label', children: 'children' }"
            check-strictly
            clearable
            filterable
            placeholder="请选择"
            style="width: 220px"
          />
        </ElFormItem>
        <ElFormItem label="销售姓名">
          <ElInput v-model="filterForm.salesName" clearable placeholder="模糊搜索" style="width: 140px" />
        </ElFormItem>
        <ElFormItem label="班级名称">
          <ElSelect
            v-model="filterForm.className"
            clearable
            filterable
            placeholder="请选择"
            style="width: 220px"
            @change="onClassChange"
          >
            <ElOption v-for="c in classOptions" :key="c.name" :label="c.name" :value="c.name" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="统计维度">
          <ElSelect v-model="filterForm.dimension" style="width: 180px">
            <ElOption
              v-for="opt in dimensionOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </ElSelect>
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
        <ElTabs v-model="resourceTab" class="resource-tabs" @tab-change="handleSearch">
          <ElTabPane label="全部" name="all" />
          <ElTabPane label="当期" name="current" />
          <ElTabPane label="库存" name="stock" />
        </ElTabs>
        <div class="update-tip">
          <div>当天数据每3小时更新一次</div>
          <div>最近一次更新时间：{{ lastUpdateTime || '-' }}</div>
        </div>
      </div>
      <div class="table-container">
        <ElTable v-loading="loading" :data="tableData" height="100%" border>
          <ElTableColumn prop="statDate" label="日期" width="110" fixed />
          <ElTableColumn prop="deptL1" label="一级部门" min-width="110" show-overflow-tooltip />
          <ElTableColumn
            v-if="showLevel2"
            prop="deptL2"
            label="二级部门"
            min-width="110"
            show-overflow-tooltip
          />
          <ElTableColumn
            v-if="showLevel3"
            prop="deptL3"
            label="三级部门"
            min-width="130"
            show-overflow-tooltip
          />
          <ElTableColumn
            v-if="showLevel4"
            prop="deptL4"
            label="四级部门"
            min-width="150"
            show-overflow-tooltip
          />
          <ElTableColumn
            v-if="showSales"
            prop="salesName"
            label="销售姓名"
            width="100"
          />
          <ElTableColumn
            v-if="resourceTab === 'all'"
            prop="totalResource"
            label="总资源数"
            width="90"
            align="right"
          />
          <ElTableColumn
            v-if="resourceTab !== 'stock'"
            prop="currentResource"
            label="当期资源数"
            width="100"
            align="right"
          />
          <ElTableColumn
            v-if="resourceTab !== 'current'"
            prop="stockResource"
            label="库存资源数"
            width="100"
            align="right"
          />
          <ElTableColumn label="加微数" width="80" align="right">
            <template #default="{ row }">{{ metricsOf(row).wechatCount }}</template>
          </ElTableColumn>
          <ElTableColumn label="加微率" width="90" align="right">
            <template #default="{ row }">{{ metricsOf(row).wechatRate }}</template>
          </ElTableColumn>
          <ElTableColumn label="开户数" width="80" align="right">
            <template #default="{ row }">{{ metricsOf(row).accountCount }}</template>
          </ElTableColumn>
          <ElTableColumn label="开户率" width="90" align="right">
            <template #default="{ row }">{{ metricsOf(row).accountRate }}</template>
          </ElTableColumn>
          <ElTableColumn label="今日一次理念数" width="120" align="right">
            <template #default="{ row }">{{ metricsOf(row).todayFirstConcept }}</template>
          </ElTableColumn>
          <ElTableColumn label="累计一次理念数" width="120" align="right">
            <template #default="{ row }">{{ metricsOf(row).totalFirstConcept }}</template>
          </ElTableColumn>
          <ElTableColumn label="一次理念率" width="100" align="right">
            <template #default="{ row }">{{ metricsOf(row).firstConceptRate }}</template>
          </ElTableColumn>
          <ElTableColumn label="今日二次理念数" width="120" align="right">
            <template #default="{ row }">{{ metricsOf(row).todaySecondConcept }}</template>
          </ElTableColumn>
          <ElTableColumn label="累计二次理念数" width="120" align="right">
            <template #default="{ row }">{{ metricsOf(row).totalSecondConcept }}</template>
          </ElTableColumn>
          <ElTableColumn label="二次理念率" width="100" align="right">
            <template #default="{ row }">{{ metricsOf(row).secondConceptRate }}</template>
          </ElTableColumn>
          <template v-if="lessonCount > 0">
            <ElTableColumn
              v-for="n in lessonCount"
              :key="`vc-${n}`"
              :label="`看理念${n}数`"
              width="100"
              align="right"
            >
              <template #default="{ row }">
                {{ metricsOf(row).viewConceptCounts[n - 1] ?? 0 }}
              </template>
            </ElTableColumn>
            <ElTableColumn
              v-for="n in lessonCount"
              :key="`vr-${n}`"
              :label="`看理念${n}率`"
              width="100"
              align="right"
            >
              <template #default="{ row }">
                {{ metricsOf(row).viewConceptRates[n - 1] ?? '0.00%' }}
              </template>
            </ElTableColumn>
          </template>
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
  import { computed, onMounted, reactive, ref } from 'vue'
  import {
    fetchConceptWorkList,
    fetchWorkClassOptions,
    fetchWorkDeptTree
  } from '@/api/business-stats'
  import type {
    ConceptWorkItem,
    WorkClassOption,
    WorkDeptNode,
    WorkResourceTab,
    WorkStatDimension
  } from '@/types/business-stats'

  defineOptions({ name: 'BusinessStatsConceptWork' })

  const TODAY = '2026-08-13'
  const dimensionOptions: Array<{ label: string; value: WorkStatDimension }> = [
    { label: '按一级部门统计', value: 'level1' },
    { label: '按二级部门统计', value: 'level2' },
    { label: '按三级部门统计', value: 'level3' },
    { label: '按四级部门统计', value: 'level4' },
    { label: '按员工统计', value: 'employee' }
  ]

  const loading = ref(false)
  const tableData = ref<ConceptWorkItem[]>([])
  const classOptions = ref<WorkClassOption[]>([])
  const deptTree = ref<WorkDeptNode[]>([])
  const lastUpdateTime = ref('')
  const resourceTab = ref<WorkResourceTab>('all')
  const lessonCount = ref(0)
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive({
    dateRange: [TODAY, TODAY] as [string, string] | null,
    deptId: undefined as number | undefined,
    salesName: '',
    className: '',
    dimension: 'employee' as WorkStatDimension
  })

  const showLevel2 = computed(() => filterForm.dimension !== 'level1')
  const showLevel3 = computed(
    () => filterForm.dimension === 'level3' || filterForm.dimension === 'level4' || filterForm.dimension === 'employee'
  )
  const showLevel4 = computed(
    () => filterForm.dimension === 'level4' || filterForm.dimension === 'employee'
  )
  const showSales = computed(() => filterForm.dimension === 'employee')

  function metricsOf(row: ConceptWorkItem) {
    if (resourceTab.value === 'current') return row.metricsCurrent
    if (resourceTab.value === 'stock') return row.metricsStock
    return row.metricsAll
  }

  function validateDate() {
    const range = filterForm.dateRange
    if (range?.[0] && range[1] && range[1] < range[0]) {
      ElMessage.warning('结束时间不可小于开始时间')
      return false
    }
    return true
  }

  function syncLessonCount() {
    const hit = classOptions.value.find((c) => c.name === filterForm.className)
    lessonCount.value = hit?.conceptLessonCount || 0
  }

  function onClassChange() {
    syncLessonCount()
  }

  async function loadList() {
    if (!validateDate()) return
    loading.value = true
    try {
      const res = await fetchConceptWorkList({
        page: pagination.page,
        pageSize: pagination.pageSize,
        dateStart: filterForm.dateRange?.[0],
        dateEnd: filterForm.dateRange?.[1],
        deptId: filterForm.deptId,
        salesName: filterForm.salesName || undefined,
        className: filterForm.className || undefined,
        dimension: filterForm.dimension,
        resourceTab: resourceTab.value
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
    filterForm.className = ''
    filterForm.dimension = 'employee'
    resourceTab.value = 'all'
    lessonCount.value = 0
    handleSearch()
  }

  function handleExport() {
    if (pagination.total > 10000) {
      ElMessage.warning('一次最多可导出1万条数据')
      return
    }
    ElMessage.success('导出任务已提交（原型演示）')
  }

  onMounted(async () => {
    try {
      const [classRes, deptRes] = await Promise.all([fetchWorkClassOptions(), fetchWorkDeptTree()])
      classOptions.value = classRes.data
      deptTree.value = deptRes.data
    } catch {
      /* ignore */
    }
    loadList()
  })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .table-toolbar {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 16px;
    margin-bottom: 8px;
  }

  .resource-tabs {
    flex: 1;

    :deep(.el-tabs__header) {
      margin-bottom: 0;
    }
  }

  .update-tip {
    flex-shrink: 0;
    font-size: 13px;
    color: var(--el-text-color-secondary);
    line-height: 1.6;
    text-align: right;
  }
</style>
