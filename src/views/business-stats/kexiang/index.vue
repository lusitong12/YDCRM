<template>
  <!-- 客响报表统计：客户回复明细 / 员工回复统计 / 整体趋势分析 三个 Tab -->
  <div class="kexiang-report-page">
    <ElTabs v-model="activeTab" class="kexiang-tabs">
      <ElTabPane label="客户回复明细" name="customer" lazy>
        <CustomerReplyPanel :drill-query="drillQuery" />
      </ElTabPane>
      <ElTabPane label="员工回复统计" name="employee" lazy>
        <EmployeeReplyPanel @drill="onDrill" />
      </ElTabPane>
      <ElTabPane label="整体趋势分析" name="trend" lazy>
        <TrendAnalysisPanel />
      </ElTabPane>
    </ElTabs>
  </div>
</template>

<script setup lang="ts">
  import { reactive, ref } from 'vue'
  import CustomerReplyPanel from './customer-reply/index.vue'
  import EmployeeReplyPanel from './employee-reply/index.vue'
  import TrendAnalysisPanel from './trend-analysis/index.vue'

  defineOptions({ name: 'SalesDataCenterKexiangReport' })

  export type KexiangTabName = 'customer' | 'employee' | 'trend'

  const activeTab = ref<KexiangTabName>('customer')
  const drillQuery = reactive({
    deptId: '',
    employeeName: '',
    stamp: 0
  })

  function onDrill(payload: { deptId?: string; employeeName?: string }) {
    drillQuery.deptId = payload.deptId || ''
    drillQuery.employeeName = payload.employeeName || ''
    drillQuery.stamp = Date.now()
    activeTab.value = 'customer'
  }
</script>

<style lang="scss" scoped>
  .kexiang-report-page {
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: var(--el-bg-color-page);
  }

  .kexiang-tabs {
    height: 100%;
    display: flex;
    flex-direction: column;

    :deep(.el-tabs__header) {
      flex-shrink: 0;
      margin: 0;
      padding: 0 16px;
      background: var(--el-bg-color);
      border-radius: 12px 12px 0 0;
    }

    :deep(.el-tabs__content) {
      flex: 1;
      overflow: hidden;
      padding-top: 12px;
    }

    :deep(.el-tab-pane) {
      height: 100%;

      > * {
        height: 100%;
      }
    }
  }
</style>
