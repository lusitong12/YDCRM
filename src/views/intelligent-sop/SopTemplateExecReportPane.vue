<template>
  <div class="report-pane">
    <ElAlert
      :closable="false"
      show-icon
      type="info"
      title="模板执行层：看流程是否稳定（生成、提醒、审核、发送、跳过），不评价文案好坏。"
    />
    <ElForm :inline="true" class="filter-form">
      <ElFormItem label="统计周期">
        <ElSelect v-model="period" style="width: 140px">
          <ElOption label="近 7 日" value="7d" />
          <ElOption label="近 30 日" value="30d" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="销售组">
        <ElSelect v-model="group" clearable placeholder="全部" style="width: 120px">
          <ElOption label="升级一组" value="g1" />
          <ElOption label="升级二组" value="g2" />
        </ElSelect>
      </ElFormItem>
    </ElForm>

    <ElRow v-if="summary" :gutter="12" class="summary-row">
      <ElCol :span="4">
        <ElCard shadow="never" class="metric-card">
          <ElStatistic title="草稿生成成功率" :value="summary.draftGenSuccessRate" suffix="%" />
        </ElCard>
      </ElCol>
      <ElCol :span="4">
        <ElCard shadow="never" class="metric-card">
          <ElStatistic title="提醒到达率" :value="summary.remindReachRate" suffix="%" />
        </ElCard>
      </ElCol>
      <ElCol :span="4">
        <ElCard shadow="never" class="metric-card">
          <ElStatistic title="审核耗时中位数" :value="summary.reviewMinutesMedian" suffix="分钟" :precision="1" />
        </ElCard>
      </ElCol>
      <ElCol :span="4">
        <ElCard shadow="never" class="metric-card">
          <ElStatistic title="发送成功率" :value="summary.sendSuccessRate" suffix="%" />
        </ElCard>
      </ElCol>
      <ElCol :span="4">
        <ElCard shadow="never" class="metric-card">
          <ElStatistic title="跳过率" :value="summary.skipRate" suffix="%" />
        </ElCard>
      </ElCol>
      <ElCol :span="4">
        <ElCard shadow="never" class="metric-card hint-card">
          <p class="hint-title">口径</p>
          <p class="hint-text">{{ summary.periodLabel }}</p>
        </ElCard>
      </ElCol>
    </ElRow>

    <ElRow :gutter="12">
      <ElCol :span="16">
        <ElCard shadow="never" class="table-card">
          <template #header>按组 · 执行配置模板</template>
          <ElTable v-loading="loading" :data="rows" size="small" border>
            <ElTableColumn prop="statDate" label="日期" width="100" />
            <ElTableColumn prop="groupName" label="组" width="88" />
            <ElTableColumn prop="templateName" label="模板" min-width="140" show-overflow-tooltip />
            <ElTableColumn label="草稿" width="88" align="center">
              <template #default="{ row }">{{ row.draftsGenerated }}/{{ row.draftsExpected }}</template>
            </ElTableColumn>
            <ElTableColumn label="提醒到达" width="96" align="center">
              <template #default="{ row }">{{ row.remindsDelivered }}/{{ row.remindsTarget }}</template>
            </ElTableColumn>
            <ElTableColumn prop="reviewMinutesMedian" label="审核min" width="80" align="center" />
            <ElTableColumn label="发送" width="88" align="center">
              <template #default="{ row }">{{ row.sendsSucceeded }}/{{ row.sendsAttempted }}</template>
            </ElTableColumn>
            <ElTableColumn prop="skippedCount" label="跳过" width="64" align="center" />
          </ElTable>
        </ElCard>
      </ElCol>
      <ElCol :span="8">
        <ElCard shadow="never" class="table-card">
          <template #header>跳过原因分布</template>
          <ElTable :data="skipReasons" size="small" border>
            <ElTableColumn prop="reason" label="原因" min-width="120" />
            <ElTableColumn prop="count" label="次数" width="64" align="center" />
            <ElTableColumn label="占比" width="72" align="center">
              <template #default="{ row }">{{ row.ratio }}%</template>
            </ElTableColumn>
          </ElTable>
        </ElCard>
      </ElCol>
    </ElRow>
  </div>
</template>

<script setup lang="ts">
  import { onMounted, ref } from 'vue'
  import { fetchIntelliSopReportDashboard } from '@/api/intelligent-sop'
  import type {
    SopSkipReasonRow,
    SopTemplateExecReportRow,
    SopTemplateExecReportSummary
  } from '@/types/intelligent-sop'

  defineOptions({ name: 'SopTemplateExecReportPane' })

  const loading = ref(false)
  const period = ref('7d')
  const group = ref('')
  const summary = ref<SopTemplateExecReportSummary | null>(null)
  const rows = ref<SopTemplateExecReportRow[]>([])
  const skipReasons = ref<SopSkipReasonRow[]>([])

  async function load() {
    loading.value = true
    try {
      const res = await fetchIntelliSopReportDashboard()
      summary.value = res.data.templateExecSummary
      rows.value = res.data.templateExecRows
      skipReasons.value = res.data.skipReasons
    } finally {
      loading.value = false
    }
  }

  onMounted(load)
</script>

<style lang="scss" scoped>
  .report-pane {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-height: 0;
  }

  .filter-form {
    margin: 0;
  }

  .summary-row {
    margin: 0;
  }

  .metric-card {
    height: 100%;
  }

  .hint-card {
    .hint-title {
      margin: 0 0 4px;
      font-size: 12px;
      color: var(--el-text-color-secondary);
    }

    .hint-text {
      margin: 0;
      font-size: 13px;
      line-height: 1.4;
    }
  }

  .table-card {
    margin-bottom: 0;
  }
</style>