<template>
  <!-- 教学运营 · 作业分析 -->
  <div v-loading="loading" class="crm-list-page analytics-page">
    <ElScrollbar class="page-scroll">
      <div class="scroll-inner">
        <div class="kpi-grid">
          <div v-for="item in kpiCards" :key="item.label" class="kpi-item">
            <div class="label">{{ item.label }}</div>
            <div class="value">{{ item.value }}</div>
          </div>
        </div>

        <ElCard shadow="never" class="section-card">
          <div class="section-title">按作业任务</div>
          <ElTable :data="data?.byTask || []">
            <ElTableColumn prop="title" label="作业" min-width="160" show-overflow-tooltip />
            <ElTableColumn label="类型" width="160">
              <template #default="{ row }">
                {{ formatSurveyKindLabel(row.kind, row.surveyChannel) }}
              </template>
            </ElTableColumn>
            <ElTableColumn prop="assigned" label="客户数" width="80" align="center" />
            <ElTableColumn prop="sent" label="发送" width="70" align="center" />
            <ElTableColumn prop="opened" label="打开" width="70" align="center" />
            <ElTableColumn prop="submitted" label="完成" width="70" align="center" />
            <ElTableColumn prop="done" label="正确" width="70" align="center" />
            <ElTableColumn prop="openRate" label="打开率" width="90" />
            <ElTableColumn prop="submitRate" label="完成率" width="90" />
            <ElTableColumn prop="doneRate" label="正确率" width="90" />
            <ElTableColumn label="操作" width="180">
              <template #default="{ row }">
                <ElButton link type="primary" @click="goCollect(row.taskId)">看明细</ElButton>
                <ElButton link type="primary" @click="goSurveyStats(row.taskId)">作答分布</ElButton>
              </template>
            </ElTableColumn>
          </ElTable>
        </ElCard>

        <div class="two-col">
          <ElCard shadow="never" class="section-card">
            <div class="section-title">按作业类型</div>
            <ElTable :data="data?.byKind || []">
              <ElTableColumn prop="label" label="类型" width="130" />
              <ElTableColumn prop="sent" label="发送" width="70" align="center" />
              <ElTableColumn prop="opened" label="打开" width="70" align="center" />
              <ElTableColumn prop="submitted" label="完成" width="70" align="center" />
              <ElTableColumn prop="done" label="正确" width="70" align="center" />
              <ElTableColumn prop="openRate" label="打开率" width="90" />
              <ElTableColumn prop="submitRate" label="完成率" width="90" />
              <ElTableColumn prop="doneRate" label="正确率" width="90" />
            </ElTable>
          </ElCard>

          <ElCard shadow="never" class="section-card">
            <div class="section-title">按销售负责人</div>
            <ElTable :data="data?.byOwner || []">
              <ElTableColumn prop="ownerName" label="销售" width="100" />
              <ElTableColumn prop="assigned" label="已发送" width="80" align="center" />
              <ElTableColumn prop="done" label="正确" width="80" align="center" />
              <ElTableColumn prop="doneRate" label="正确率" width="100" />
              <ElTableColumn label="进度" min-width="140">
                <template #default="{ row }">
                  <ElProgress :percentage="parseRate(row.doneRate)" :stroke-width="10" />
                </template>
              </ElTableColumn>
            </ElTable>
          </ElCard>
        </div>
      </div>
    </ElScrollbar>
  </div>
</template>

<script setup lang="ts">
  import { ElMessage } from 'element-plus'
  import { computed, onMounted, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { fetchHomeworkAnalytics } from '@/api/mini-program-ops'
  import type { HomeworkAnalyticsData, HomeworkKind } from '@/types/mini-program-ops'
  import { formatSurveyKindLabel } from '@/types/mini-program-ops-format'

  defineOptions({ name: 'TeachingOpsHomeworkAnalytics' })

  const router = useRouter()
  const loading = ref(false)
  const data = ref<HomeworkAnalyticsData | null>(null)

  const kpiCards = computed(() => {
    const s = data.value?.summary
    if (!s) return []
    return [
      { label: '作业数', value: String(s.taskCount) },
      { label: '客户数', value: String(s.assignedTotal) },
      { label: '发送人次', value: String(s.sentTotal) },
      { label: '打开率', value: s.openRate },
      { label: '完成率', value: s.submitRate },
      { label: '正确率', value: s.doneRate }
    ]
  })

  function parseRate(text: string) {
    const n = Number(String(text).replace('%', ''))
    return Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : 0
  }

  function goCollect(taskId: number) {
    router.push(`/teaching-ops/homework-collect/detail/${taskId}`)
  }

  function goSurveyStats(taskId: number) {
    router.push(`/teaching-ops/homework-analytics/survey/${taskId}`)
  }

  async function load() {
    loading.value = true
    try {
      const res = await fetchHomeworkAnalytics()
      data.value = res.data
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '加载失败')
    } finally {
      loading.value = false
    }
  }

  onMounted(load)
</script>

<style scoped lang="scss">
  @use '@/styles/crm-list-page.scss';

  .analytics-page {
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

  .kpi-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;

    @media (min-width: 1200px) {
      grid-template-columns: repeat(5, minmax(0, 1fr));
    }
  }

  .kpi-item {
    padding: 14px;
    border-radius: 12px;
    background: var(--el-bg-color);
    box-shadow: none;
    border: 1px solid var(--el-border-color-lighter);
  }

  .label {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .value {
    margin-top: 6px;
    font-size: 20px;
    font-weight: 600;
  }

  .two-col {
    display: grid;
    grid-template-columns: 1.4fr 1fr;
    gap: 16px;
  }

  .section-card {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;

    :deep(.el-card__body) {
      padding: 16px 20px;
    }
  }

  .section-title {
    margin-bottom: 12px;
    font-size: 15px;
    font-weight: 600;
  }

  @media (max-width: 1400px) {
    .two-col {
      grid-template-columns: 1fr;
    }
  }
</style>
