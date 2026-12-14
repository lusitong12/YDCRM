<template>
  <div v-loading="loading" class="crm-list-page survey-stats-page">
    <ElCard shadow="never" class="breadcrumb-card">
      <div class="breadcrumb-content">
        <ElButton text @click="goBack">
          <ElIcon><ArrowLeft /></ElIcon>
          返回作业分析
        </ElButton>
        <span class="divider">|</span>
        <span class="page-info">作答分布 · {{ data?.taskTitle || '—' }}</span>
      </div>
    </ElCard>

    <ElScrollbar class="page-scroll">
      <div class="scroll-inner">
        <ElAlert
          type="info"
          :closable="false"
          show-icon
          class="tip-alert"
          :title="tipTitle"
        />

        <div v-if="data" class="kpi-grid">
          <div class="kpi-item">
            <span class="label">打开率</span>
            <span class="value">{{ data.metrics.openRate }}</span>
          </div>
          <div class="kpi-item">
            <span class="label">完成率</span>
            <span class="value">{{ data.metrics.submitRate }}</span>
          </div>
          <div class="kpi-item">
            <span class="label">正确率</span>
            <span class="value">{{ data.metrics.correctRate }}</span>
          </div>
          <div class="kpi-item">
            <span class="label">奖励率</span>
            <span class="value">{{
              data.metrics.rewardEnabled ? data.metrics.rewardRate : '未开启奖励'
            }}</span>
          </div>
          <div v-if="data.metrics.paperTotalScore" class="kpi-item">
            <span class="label">卷面满分</span>
            <span class="value">{{ data.metrics.paperTotalScore }} 分</span>
          </div>
          <div class="kpi-item">
            <span class="label">回收率</span>
            <span class="value">{{ data.recycleRate }}</span>
          </div>
        </div>

        <div v-if="data" class="summary-row">
          <div class="summary-item">
            <span class="label">作业类型</span>
            <span class="value">{{ kindLabel }}</span>
          </div>
          <div v-if="data.surveyChannel" class="summary-item">
            <span class="label">问卷渠道</span>
            <span class="value">{{ SURVEY_CHANNEL_LABEL[data.surveyChannel] }}</span>
          </div>
          <div class="summary-item">
            <span class="label">发送 / 打开 / 完成 / 正确</span>
            <span class="value">
              {{ data.metrics.sentCount }} / {{ data.metrics.openedCount }} /
              {{ data.metrics.submittedCount }} / {{ data.metrics.correctCount }}
            </span>
          </div>
          <div v-if="data.metrics.rewardEnabled" class="summary-item">
            <span class="label">已发奖励人次</span>
            <span class="value">{{ data.metrics.rewardSentCount }}</span>
          </div>
        </div>

        <ElCard v-for="q in data?.questions || []" :key="q.questionNo" shadow="never" class="question-card">
          <div class="question-title">
            Q{{ q.questionNo }} · {{ q.title }}
            <ElTag size="small" type="info">{{ DISTRIBUTION_TYPE_LABEL[q.type] }}</ElTag>
          </div>

          <ElTable v-if="q.options?.length" :data="q.options" size="small">
            <ElTableColumn prop="label" label="选项 / 结论" min-width="200" />
            <ElTableColumn prop="count" label="人数" width="90" align="center" />
            <ElTableColumn prop="rate" label="占比" width="100" />
            <ElTableColumn label="分布" min-width="160">
              <template #default="{ row }">
                <ElProgress :percentage="parseRate(row.rate)" :stroke-width="10" />
              </template>
            </ElTableColumn>
          </ElTable>

          <ElTable v-else-if="q.buckets?.length" :data="q.buckets" size="small">
            <ElTableColumn prop="label" label="区间" min-width="200" />
            <ElTableColumn prop="count" label="人数" width="90" align="center" />
            <ElTableColumn prop="rate" label="占比" width="100" />
            <ElTableColumn label="分布" min-width="160">
              <template #default="{ row }">
                <ElProgress :percentage="parseRate(row.rate)" :stroke-width="10" />
              </template>
            </ElTableColumn>
          </ElTable>

          <div v-else-if="q.blankStats?.length" class="blank-stats">
            <div v-for="blank in q.blankStats" :key="blank.blankKey" class="blank-stat-block">
              <div class="blank-stat-title">
                空{{ blank.blankKey }} · {{ blank.label }}（{{ blank.maxScore }} 分/空）
              </div>
              <ElTable :data="blank.options || []" size="small">
                <ElTableColumn prop="label" label="结果" min-width="160" />
                <ElTableColumn prop="count" label="人数" width="90" align="center" />
                <ElTableColumn prop="rate" label="占比" width="100" />
              </ElTable>
            </div>
          </div>

          <ul v-else-if="q.textSamples?.length" class="text-samples">
            <li v-for="(text, idx) in q.textSamples" :key="idx">{{ text }}</li>
          </ul>
          <ElEmpty v-else description="暂无回收数据" />
        </ElCard>
      </div>
    </ElScrollbar>
  </div>
</template>

<script setup lang="ts">
  import { ArrowLeft } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { computed, onMounted, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { fetchSurveyOptionStats } from '@/api/mini-program-ops'
  import type { HomeworkDistributionData } from '@/types/mini-program-ops'
  import {
    DISTRIBUTION_TYPE_LABEL,
    HOMEWORK_KIND_LABEL,
    SURVEY_CHANNEL_LABEL
  } from '@/types/mini-program-ops-format'

  defineOptions({ name: 'TeachingOpsHomeworkSurveyStats' })

  const route = useRoute()
  const router = useRouter()
  const loading = ref(false)
  const data = ref<HomeworkDistributionData | null>(null)

  const taskId = computed(() => Number(route.params.taskId))

  const kindLabel = computed(() =>
    data.value ? HOMEWORK_KIND_LABEL[data.value.kind] || data.value.kind : '—'
  )

  const tipTitle = computed(() => {
    if (!data.value) return '回收分布供业务老师分析掌握与意向，不替代一对一沟通。'
    if (data.value.kind === 'survey' && data.value.surveyChannel !== 'crm') {
      return '外渠问卷无标准答案；以下为各选项/文本回收占比，供运营复盘。'
    }
    if (data.value.kind === 'strategy') {
      return '策略型作业：展示收益区间与批改结论分布，辅助判断学员执行与达标情况。'
    }
    if (data.value.kind === 'wecom') {
      return '互动型作业：展示回复关键词与是否命中预设答案，辅助判断意向与掌握。'
    }
    return '系统内问卷：客观题看选项占比，填空/简答看高频表述与参考答案对照。'
  })

  function parseRate(text: string) {
    const n = Number(String(text).replace('%', ''))
    return Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : 0
  }

  function goBack() {
    router.push('/teaching-ops/homework-analytics')
  }

  async function load() {
    if (!Number.isFinite(taskId.value)) return
    loading.value = true
    try {
      const res = await fetchSurveyOptionStats(taskId.value)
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
  .survey-stats-page {
    display: flex;
    flex-direction: column;
    height: 100%;
  }

  .page-scroll {
    flex: 1;
    min-height: 0;
  }

  .scroll-inner {
    padding: 0 0 24px;
  }

  .tip-alert {
    margin-bottom: 16px;
  }

  .kpi-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
    gap: 12px;
    margin-bottom: 16px;
  }

  .kpi-item {
    padding: 12px 14px;
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 8px;
    background: var(--el-fill-color-blank);

    .label {
      display: block;
      font-size: 12px;
      color: var(--el-text-color-secondary);
    }

    .value {
      display: block;
      margin-top: 4px;
      font-size: 18px;
      font-weight: 600;
    }
  }

  .blank-stats {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .blank-stat-title {
    margin-bottom: 6px;
    font-size: 13px;
    font-weight: 500;
  }

  .summary-row {
    display: flex;
    flex-wrap: wrap;
    gap: 24px;
    margin-bottom: 16px;
    padding: 16px;
    background: var(--el-fill-color-blank);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 6px;
  }

  .summary-item {
    display: flex;
    flex-direction: column;
    gap: 4px;

    .label {
      font-size: 12px;
      color: var(--el-text-color-secondary);
    }

    .value {
      font-size: 14px;
      font-weight: 500;
    }
  }

  .question-card {
    margin-bottom: 12px;
  }

  .question-title {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
    margin-bottom: 12px;
    font-size: 14px;
    font-weight: 600;
  }

  .text-samples {
    margin: 0;
    padding-left: 18px;
    font-size: 13px;
    line-height: 1.8;
    color: var(--el-text-color-regular);
  }
</style>
