<template>
  <div class="report-pane">
    <ElAlert
      :closable="false"
      show-icon
      type="info"
      title="句子私聊通道 · SOP 实例触达汇总（与「日日装配」并行能力）；明细下钻到实例详情与逐人发送。"
    />
    <ElCard shadow="never" class="filter-card">
      <ElForm :inline="true">
        <ElFormItem label="计划名称">
          <ElInput v-model="keyword" clearable placeholder="筛选" style="width: 160px" />
        </ElFormItem>
        <ElFormItem>
          <ElButton type="primary" plain @click="goPlans">打开 SOP 实例列表</ElButton>
        </ElFormItem>
      </ElForm>
    </ElCard>
    <ElRow v-if="rollup" :gutter="12" class="summary-row">
      <ElCol :span="4">
        <ElStatistic title="实例数" :value="rollup.planCount" />
      </ElCol>
      <ElCol :span="4">
        <ElStatistic title="目标人次合计" :value="rollup.targetTotal" />
      </ElCol>
      <ElCol :span="4">
        <ElStatistic title="触达成功" :value="rollup.successCount" />
      </ElCol>
      <ElCol :span="4">
        <ElStatistic title="触达失败" :value="rollup.failCount" />
      </ElCol>
      <ElCol :span="4">
        <ElStatistic title="已失效" :value="rollup.expiredCount" />
      </ElCol>
      <ElCol :span="4">
        <ElStatistic title="已取消" :value="rollup.cancelledCount" />
      </ElCol>
    </ElRow>
    <ElCard shadow="never" class="table-card">
      <ElTable v-loading="loading" :data="filtered" size="small" border height="360">
        <ElTableColumn prop="templateName" label="计划名称" min-width="160" show-overflow-tooltip />
        <ElTableColumn prop="planCode" label="任务Id" width="120" />
        <ElTableColumn prop="targetTotal" label="目标" width="72" align="center" />
        <ElTableColumn prop="successCount" label="成功" width="72" align="center" />
        <ElTableColumn prop="failCount" label="失败" width="72" align="center" />
        <ElTableColumn label="已失效" width="72" align="center">
          <template #default="{ row }">{{ row.expiredCount ?? 0 }}</template>
        </ElTableColumn>
        <ElTableColumn label="已取消" width="72" align="center">
          <template #default="{ row }">{{ row.cancelledCount ?? 0 }}</template>
        </ElTableColumn>
        <ElTableColumn label="成功率" width="88" align="center">
          <template #default="{ row }">{{ successRate(row) }}%</template>
        </ElTableColumn>
        <ElTableColumn label="操作" width="88" fixed="right">
          <template #default="{ row }">
            <ElButton link type="primary" @click="goDetail(row.id)">详情</ElButton>
          </template>
        </ElTableColumn>
      </ElTable>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { fetchIntelliSopPlans } from '@/api/intelligent-sop'
  import type { IntelliSopPlanInstance } from '@/types/intelligent-sop'

  defineOptions({ name: 'SopPlanAggregateReportPane' })

  const router = useRouter()
  const loading = ref(false)
  const list = ref<IntelliSopPlanInstance[]>([])
  const keyword = ref('')

  const filtered = computed(() => {
    const kw = keyword.value.trim()
    if (!kw) return list.value
    return list.value.filter(
      (p) => p.templateName.includes(kw) || p.planCode.includes(kw)
    )
  })

  const rollup = computed(() => {
    if (!list.value.length) return null
    return {
      planCount: list.value.length,
      targetTotal: list.value.reduce((n, p) => n + p.targetTotal, 0),
      successCount: list.value.reduce((n, p) => n + p.successCount, 0),
      failCount: list.value.reduce((n, p) => n + p.failCount, 0),
      expiredCount: list.value.reduce((n, p) => n + (p.expiredCount ?? 0), 0),
      cancelledCount: list.value.reduce((n, p) => n + (p.cancelledCount ?? 0), 0)
    }
  })

  function successRate(row: IntelliSopPlanInstance) {
    if (!row.targetTotal) return 0
    return Math.round((row.successCount / row.targetTotal) * 1000) / 10
  }

  function goPlans() {
    router.push('/intelligent-sop/plans')
  }

  function goDetail(id: string) {
    router.push(`/intelligent-sop/plans/detail/${id}`)
  }

  async function load() {
    loading.value = true
    try {
      const res = await fetchIntelliSopPlans()
      list.value = res.data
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

  .summary-row {
    margin: 0;
  }

  .filter-card,
  .table-card {
    margin-bottom: 0;
  }
</style>