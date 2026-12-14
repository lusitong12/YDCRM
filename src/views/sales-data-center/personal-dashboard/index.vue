<template>
  <!-- 销售数据中心 · 个人仪表盘 -->
  <div v-loading="loading" class="crm-list-page personal-dashboard-page">
    <ElScrollbar class="page-scroll">
      <div class="scroll-inner">
        <ElCard shadow="never" class="filter-card">
          <ElForm :model="filterForm" class="filter-form-content" label-width="70px">
            <ElFormItem label="期次">
              <ElSelect
                v-model="filterForm.termId"
                clearable
                filterable
                placeholder="全部期次"
              >
                <ElOption
                  v-for="item in periodOptions"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
                />
              </ElSelect>
            </ElFormItem>
            <div class="filter-time-inline">
              <span class="filter-time-label">时间</span>
              <ElRadioGroup v-model="filterForm.period">
                <ElRadioButton value="today">今日</ElRadioButton>
                <ElRadioButton value="7d">近7天</ElRadioButton>
                <ElRadioButton value="14d">近14天</ElRadioButton>
              </ElRadioGroup>
            </div>
            <ElFormItem label=" ">
              <div class="filter-buttons">
                <ElButton type="primary" :icon="Search" @click="loadData">查询</ElButton>
                <ElButton @click="handleReset">重置</ElButton>
              </div>
            </ElFormItem>
          </ElForm>
          <div v-if="data" class="update-tip">数据更新时间：{{ data.updateTime }}</div>
        </ElCard>

        <template v-if="data">
          <KpiCards title="今日转化 · 快指标" :items="data.todayConvertKpis" dense />
          <KpiCards title="一眼看懂 · 我的业务地图" :items="data.heroKpis" />
          <div class="convert-row">
            <ConvertFunnel
              :steps="data.convertFunnel"
              :guidance="data.convertGuidance"
              @step-click="onFunnelStep"
            />
            <DualCompareChart :data="data.convertCompare" />
          </div>
          <ConceptCourseCard :data="data.conceptCourse" @open-star="openStar" />
          <DetailCustomerTable
            title="待推进客户明细"
            :rows="data.detailCustomers"
            @open-star="openStar"
          />
          <RiskCustomers :rows="data.riskCustomers" @open-star="openStar" />
          <KpiCards title="过程与质量指标" :items="data.moreKpis" dense />
          <div class="two-col">
            <TrendChart :data="data.trend" />
            <OrgCompare :items="data.orgCompare" />
          </div>
          <CourseSummary :rows="data.courses" @open-course="goCourse" />
          <QuickLinks />
        </template>
      </div>
    </ElScrollbar>

    <BehaviorStarDrawer v-model="starOpen" :customer-id="starCustomerId" />
  </div>
</template>

<script setup lang="ts">
  import { Search } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { onMounted, reactive, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { fetchDashboardPeriodOptions, fetchPersonalDashboard } from '@/api/sales-dashboard'
  import type {
    DashboardPeriod,
    DashboardPeriodOption,
    FunnelStep,
    PersonalDashboardData
  } from '@/types/sales-dashboard'
  import BehaviorStarDrawer from '@/views/sales-data-center/components/BehaviorStarDrawer.vue'
  import DetailCustomerTable from '@/views/sales-data-center/components/DetailCustomerTable.vue'
  import ConceptCourseCard from './components/ConceptCourseCard.vue'
  import ConvertFunnel from './components/ConvertFunnel.vue'
  import CourseSummary from './components/CourseSummary.vue'
  import DualCompareChart from './components/DualCompareChart.vue'
  import KpiCards from './components/KpiCards.vue'
  import OrgCompare from './components/OrgCompare.vue'
  import QuickLinks from './components/QuickLinks.vue'
  import RiskCustomers from './components/RiskCustomers.vue'
  import TrendChart from './components/TrendChart.vue'

  defineOptions({ name: 'SalesDataCenterPersonalDashboard' })

  const router = useRouter()
  const loading = ref(false)
  const data = ref<PersonalDashboardData | null>(null)
  const periodOptions = ref<DashboardPeriodOption[]>([])
  const starOpen = ref(false)
  const starCustomerId = ref('')

  const filterForm = reactive<{ period: DashboardPeriod; termId: string | null }>({
    period: 'today',
    termId: null
  })

  async function loadOptions() {
    const res = await fetchDashboardPeriodOptions()
    periodOptions.value = res.data
  }

  async function loadData() {
    loading.value = true
    try {
      const res = await fetchPersonalDashboard({
        period: filterForm.period,
        termId: filterForm.termId
      })
      data.value = res.data
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '加载失败')
    } finally {
      loading.value = false
    }
  }

  function handleReset() {
    filterForm.period = 'today'
    filterForm.termId = null
    loadData()
  }

  function goCourse(termId: number) {
    router.push({
      path: `/new-workbench/class-stats/monitor/${termId}`,
      query: { from: 'mine' }
    })
  }

  function openStar(customerId: string) {
    starCustomerId.value = customerId
    starOpen.value = true
  }

  function onFunnelStep(step: FunnelStep) {
    ElMessage.info(`下钻「${step.label}」客户明细（原型示意，共 ${step.value} 人）`)
  }

  onMounted(async () => {
    try {
      await loadOptions()
      await loadData()
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '初始化失败')
    }
  })
</script>

<style scoped lang="scss">
  @use '@/styles/crm-list-page.scss';

  .personal-dashboard-page {
    min-height: 0;
  }

  .page-scroll {
    flex: 1;
    min-height: 0;
  }

  .scroll-inner {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding-bottom: 20px;
  }

  .filter-card {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;
    flex-shrink: 0;

    :deep(.el-card__body) {
      padding: 12px 20px;
    }
  }

  .filter-form-content {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    align-items: center;

    :deep(.el-form-item) {
      margin-bottom: 0;
    }
  }

  .filter-buttons {
    .el-button:not(:first-child) {
      margin-left: 12px;
    }
  }

  .update-tip {
    margin-top: 8px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .convert-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr);
    gap: 16px;
    align-items: stretch;
  }

  .two-col {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
    gap: 16px;
    align-items: stretch;
  }

  @media (max-width: 1200px) {
    .two-col,
    .convert-row {
      grid-template-columns: 1fr;
    }
  }
</style>
