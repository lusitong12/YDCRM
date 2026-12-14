<template>
  <div class="report-pane">
    <ElAlert
      :closable="false"
      show-icon
      type="success"
      title="内容装配层：看当日变量与素材是否有效（一次通过率、指令修改、片段表现），驱动素材库优化。"
    />
    <ElRow v-if="summary" :gutter="12" class="summary-row">
      <ElCol :span="6">
        <ElStatistic title="一次通过率" :value="summary.firstPassRate" suffix="%" />
        <p class="sub">经理未改稿直接发送</p>
      </ElCol>
      <ElCol :span="6">
        <ElStatistic title="平均指令修改次数" :value="summary.avgRevisionCount" :precision="2" />
      </ElCol>
      <ElCol :span="6">
        <ElStatistic title="装配草稿数" :value="summary.draftsTotal" />
      </ElCol>
      <ElCol :span="6">
        <p class="sub alone">{{ summary.periodLabel }}</p>
      </ElCol>
    </ElRow>

    <ElRow :gutter="12">
      <ElCol :span="10">
        <ElCard shadow="never">
          <template #header>指令修改类型分布</template>
          <ElTable v-loading="loading" :data="revisionTypes" size="small" border>
            <ElTableColumn prop="type" label="类型" min-width="140" />
            <ElTableColumn prop="count" label="次数" width="72" align="center" />
            <ElTableColumn label="占比" width="72" align="center">
              <template #default="{ row }">{{ row.ratio }}%</template>
            </ElTableColumn>
          </ElTable>
        </ElCard>
      </ElCol>
      <ElCol :span="14">
        <ElCard shadow="never">
          <template #header>按阶段对比装配效率</template>
          <ElTable :data="phaseRows" size="small" border>
            <ElTableColumn prop="phaseLabel" label="阶段" width="88" />
            <ElTableColumn prop="draftCount" label="草稿数" width="80" align="center" />
            <ElTableColumn label="一次通过率" width="110" align="center">
              <template #default="{ row }">
                <ElProgress :percentage="row.firstPassRate" :stroke-width="8" :show-text="true" />
              </template>
            </ElTableColumn>
            <ElTableColumn prop="avgReviewMinutes" label="审核耗时(min)" width="110" align="center" />
          </ElTable>
        </ElCard>
      </ElCol>
    </ElRow>

    <ElCard shadow="never" class="fragment-card">
      <template #header>素材片段 · 使用率与一次通过率</template>
      <ElTable :data="fragments" size="small" border>
        <ElTableColumn prop="fragmentName" label="片段" min-width="180" show-overflow-tooltip />
        <ElTableColumn prop="strategyTheme" label="策略主题" width="140" />
        <ElTableColumn prop="usageCount" label="调用次数" width="88" align="center" />
        <ElTableColumn label="一次通过率" width="140" align="center">
          <template #default="{ row }">
            <span :class="passClass(row.firstPassRate)">{{ row.firstPassRate }}%</span>
            <ElTag v-if="row.firstPassRate < 55" type="warning" size="small" class="ml8">待优化</ElTag>
          </template>
        </ElTableColumn>
        <ElTableColumn label="操作" width="100" fixed="right">
          <template #default>
            <ElButton link type="primary" @click="goMaterials">去素材库</ElButton>
          </template>
        </ElTableColumn>
      </ElTable>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { onMounted, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { fetchIntelliSopReportDashboard } from '@/api/intelligent-sop'
  import type {
    SopAssemblyReportSummary,
    SopFragmentEffectRow,
    SopPhaseAssemblyRow,
    SopRevisionTypeRow
  } from '@/types/intelligent-sop'

  defineOptions({ name: 'SopAssemblyReportPane' })

  const router = useRouter()
  const loading = ref(false)
  const summary = ref<SopAssemblyReportSummary | null>(null)
  const revisionTypes = ref<SopRevisionTypeRow[]>([])
  const phaseRows = ref<SopPhaseAssemblyRow[]>([])
  const fragments = ref<SopFragmentEffectRow[]>([])

  function passClass(rate: number) {
    if (rate >= 65) return 'pass-good'
    if (rate >= 50) return 'pass-mid'
    return 'pass-low'
  }

  function goMaterials() {
    router.push('/intelligent-sop/materials')
  }

  async function load() {
    loading.value = true
    try {
      const res = await fetchIntelliSopReportDashboard()
      summary.value = res.data.assemblySummary
      revisionTypes.value = res.data.revisionTypes
      phaseRows.value = res.data.phaseAssembly
      fragments.value = res.data.fragmentEffects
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
  }

  .summary-row {
    margin: 0;
    padding: 12px 16px;
    background: var(--el-fill-color-blank);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 4px;
  }

  .sub {
    margin: 6px 0 0;
    font-size: 12px;
    color: var(--el-text-color-secondary);

    &.alone {
      margin-top: 24px;
    }
  }

  .fragment-card {
    margin-bottom: 0;
  }

  .pass-good {
    color: var(--el-color-success);
    font-weight: 600;
  }

  .pass-mid {
    color: var(--el-color-warning);
  }

  .pass-low {
    color: var(--el-color-danger);
    font-weight: 600;
  }

  .ml8 {
    margin-left: 8px;
  }
</style>