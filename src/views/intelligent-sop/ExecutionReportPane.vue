<template>
  <div class="crm-list-page">
    <ElAlert
      :closable="false"
      show-icon
      type="info"
      title="日日装配触达明细：按组/模板实例统计应发·实发·失败；失败可跳转我的客户池圈选补发。"
    />
    <ElRow v-if="summary" :gutter="12" class="summary-row">
      <ElCol :span="6">
        <ElStatistic title="今日应发（人次）" :value="summary.should" />
      </ElCol>
      <ElCol :span="6">
        <ElStatistic title="今日实发" :value="summary.sent" />
      </ElCol>
      <ElCol :span="6">
        <ElStatistic title="失败" :value="summary.failed" />
      </ElCol>
      <ElCol :span="6">
        <ElStatistic title="成功率" :value="summary.rate" suffix="%" />
      </ElCol>
    </ElRow>
    <ElCard shadow="never" class="table-card">
      <div class="table-container">
        <ElTable v-loading="loading" :data="list" height="100%">
          <ElTableColumn prop="groupName" label="组" width="100" />
          <ElTableColumn prop="sopName" label="模板场景" min-width="130" show-overflow-tooltip />
          <ElTableColumn prop="orchestrationName" label="模板实例" min-width="120" show-overflow-tooltip />
          <ElTableColumn prop="execAt" label="执行时间" width="160" />
          <ElTableColumn prop="shouldSend" label="应发" width="72" />
          <ElTableColumn prop="actualSent" label="实发" width="72" />
          <ElTableColumn prop="failed" label="失败" width="72" />
          <ElTableColumn prop="failReason" label="失败原因" min-width="180" show-overflow-tooltip />
          <ElTableColumn label="操作" width="120" fixed="right">
            <template #default="{ row }">
              <ElButton
                v-if="row.canResend"
                link
                type="primary"
                @click="goResend(row)"
              >
                去补发
              </ElButton>
              <span v-else class="muted">—</span>
            </template>
          </ElTableColumn>
        </ElTable>
      </div>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { fetchIntelliSopExecutionReport } from '@/api/intelligent-sop'
  import type { IntelliSopExecutionReportRow } from '@/types/intelligent-sop'

  const router = useRouter()
  const loading = ref(false)
  const list = ref<IntelliSopExecutionReportRow[]>([])

  const summary = computed(() => {
    if (!list.value.length) return null
    const should = list.value.reduce((n, r) => n + r.shouldSend, 0)
    const sent = list.value.reduce((n, r) => n + r.actualSent, 0)
    const failed = list.value.reduce((n, r) => n + r.failed, 0)
    const rate = should > 0 ? Math.round((sent / should) * 1000) / 10 : 0
    return { should, sent, failed, rate }
  })

  async function load() {
    loading.value = true
    try {
      const res = await fetchIntelliSopExecutionReport()
      list.value = res.data
    } finally {
      loading.value = false
    }
  }

  function goResend(row: IntelliSopExecutionReportRow) {
    router.push({
      path: '/new-workbench/sales',
      query: { tab: 'customer-pool', resend: row.id }
    })
  }

  onMounted(load)
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .summary-row {
    margin: 0 0 12px;
  }

  .muted {
    color: var(--el-text-color-placeholder);
    font-size: 12px;
  }
</style>