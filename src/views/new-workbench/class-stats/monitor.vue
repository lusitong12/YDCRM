<template>
  <!-- 期次统计 · 课程详情 / 课次详情 -->
  <div class="crm-list-page term-monitor-page">
    <ElCard shadow="never" class="breadcrumb-card">
      <div class="breadcrumb-content">
        <ElButton text :icon="ArrowLeft" @click="goBack">返回</ElButton>
        <ElBreadcrumb separator="/">
          <ElBreadcrumbItem :to="backLocation">{{ backLabel }}</ElBreadcrumbItem>
          <ElBreadcrumbItem>课程详情</ElBreadcrumbItem>
        </ElBreadcrumb>
        <span class="term-title">{{ detail?.termName || '—' }}</span>
        <span class="update-time">数据更新时间：{{ detail?.updateTime || '—' }}</span>
      </div>
    </ElCard>

    <ElCard v-loading="loading" shadow="never" class="main-card">
      <ElTabs v-model="activeTab">
        <ElTabPane label="课次详情" name="monitor">
          <div class="monitor-layout">
            <aside class="lesson-side">
              <div class="side-title">课次</div>
              <button
                v-for="lesson in detail?.lessons || []"
                :key="lesson.id"
                type="button"
                class="lesson-item"
                :class="{ active: activeLessonId === lesson.id }"
                @click="activeLessonId = lesson.id"
              >
                {{ lesson.label }}
              </button>
            </aside>
            <div class="monitor-main">
              <div class="grade-tabs">
                <ElRadioGroup v-model="gradeKey">
                  <ElRadioButton
                    v-for="tab in detail?.gradeTabs || []"
                    :key="tab.key"
                    :value="tab.key"
                  >
                    {{ tab.label }}{{ tab.count ? `(${tab.count})` : '' }}
                  </ElRadioButton>
                </ElRadioGroup>
              </div>
              <div class="summary-bar">{{ detail?.summaryText }}</div>
              <div class="table-container">
                <LessonStudentTable :data="filteredStudents" />
              </div>
            </div>
          </div>
        </ElTabPane>

        <ElTabPane label="学习进度" name="learn">
          <div class="table-container learn-table">
            <ElTable
              :data="detail?.learnRows || []"
              height="100%"
              border
              show-summary
              :summary-method="learnSummary"
            >
              <ElTableColumn prop="termName" label="期次名称" min-width="110" fixed />
              <ElTableColumn prop="termNo" label="期次编号" min-width="150" />
              <ElTableColumn prop="subject" label="科目" width="80" />
              <ElTableColumn prop="progress" label="学习进度" width="90" />
              <ElTableColumn prop="completeRate" label="完成率" width="80" />
              <ElTableColumn prop="learnDays" label="学习天数" width="90" />
              <ElTableColumn prop="finishedLessons" label="完成课次" width="90" />
              <ElTableColumn prop="completion" label="完成度" width="80" />
              <ElTableColumn prop="overdueText" label="逾期情况" width="100" />
              <ElTableColumn prop="overdueCount" label="逾期人数" width="90" align="center" />
              <ElTableColumn
                prop="overdueStudents"
                label="逾期学员"
                min-width="110"
                show-overflow-tooltip
              />
              <ElTableColumn prop="overdueRate" label="逾期率" width="80" />
              <ElTableColumn prop="rejectTimes" label="驳回次数" width="90" align="center" />
              <ElTableColumn prop="rejectPeople" label="驳回人数" width="90" align="center" />
              <ElTableColumn prop="taskSubmitRate" label="作业提交率" width="100" />
              <ElTableColumn prop="pendingReview" label="待批改" width="80" align="center" />
              <ElTableColumn prop="reviewed" label="已批改" width="80" align="center" />
              <ElTableColumn prop="reviewRate" label="批改率" width="80" />
              <ElTableColumn prop="liveRate" label="直播到课率" width="100" />
              <ElTableColumn prop="recordRate" label="录播完课率" width="100" />
              <ElTableColumn prop="checkinRate" label="打卡率" width="80" />
            </ElTable>
          </div>
        </ElTabPane>
      </ElTabs>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { ArrowLeft } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { computed, onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { fetchTermMonitorDetail } from '@/api/term-stats'
  import type { MonitorDetail, MonitorLearnRow } from '@/types/term-stats'
  import LessonStudentTable from '@/views/new-workbench/components/LessonStudentTable.vue'

  defineOptions({ name: 'NewWorkbenchTermMonitor' })

  const route = useRoute()
  const router = useRouter()
  const loading = ref(false)
  const detail = ref<MonitorDetail | null>(null)
  const activeTab = ref('monitor')
  const activeLessonId = ref(1)
  const gradeKey = ref('all')

  const fromMine = computed(() => String(route.query.from || '') === 'mine')
  const backLabel = computed(() => (fromMine.value ? '我的期次' : '期次统计'))
  const backLocation = computed(() =>
    fromMine.value
      ? { path: '/new-workbench/sales', query: { tab: 'my-class' } }
      : { path: '/new-workbench/class-stats' }
  )

  const filteredStudents = computed(() => {
    const list = detail.value?.students || []
    return list.filter((s) => {
      const lessonOk = !s.lessonId || s.lessonId === activeLessonId.value
      const gradeOk = gradeKey.value === 'all' || s.customerGrade === gradeKey.value
      return lessonOk && gradeOk
    })
  })

  function syncMenuActive() {
    route.meta.activePath = fromMine.value ? '/new-workbench/sales' : '/new-workbench/class-stats'
  }

  async function loadDetail() {
    const id = Number(route.params.id)
    if (!id) return
    loading.value = true
    try {
      const res = await fetchTermMonitorDetail(id)
      detail.value = res.data
      activeLessonId.value = res.data.lessons[0]?.id || 1
      gradeKey.value = 'all'
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '加载失败')
    } finally {
      loading.value = false
    }
  }

  function goBack() {
    router.push(backLocation.value)
  }

  function learnSummary(param: { columns: Array<{ property?: string }>; data: MonitorLearnRow[] }) {
    const { columns, data } = param
    const sumKeys = new Set([
      'overdueCount',
      'rejectTimes',
      'rejectPeople',
      'pendingReview',
      'reviewed'
    ])
    return columns.map((col, index) => {
      if (index === 0) return '合计'
      const key = col.property as keyof MonitorLearnRow | undefined
      if (!key || !data.length || !sumKeys.has(key)) return ''
      return String(data.reduce((acc, row) => acc + Number(row[key] || 0), 0))
    })
  }

  watch(
    () => route.params.id,
    () => loadDetail()
  )

  watch(
    () => route.query.from,
    () => syncMenuActive(),
    { immediate: true }
  )

  onMounted(loadDetail)
</script>

<style scoped lang="scss">
  @use '@/styles/crm-list-page.scss';

  .breadcrumb-card {
    margin-bottom: 12px;

    .breadcrumb-content {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }

    .term-title {
      font-weight: 600;
      color: var(--el-text-color-primary);
    }

    .update-time {
      margin-left: auto;
      color: var(--el-text-color-secondary);
      font-size: 13px;
    }
  }

  .main-card {
    min-height: 520px;
  }

  .monitor-layout {
    display: flex;
    gap: 12px;
    min-height: 480px;
  }

  .lesson-side {
    width: 140px;
    flex-shrink: 0;
    border-right: 1px solid var(--el-border-color-lighter);
    padding-right: 8px;

    .side-title {
      font-weight: 600;
      margin-bottom: 8px;
      padding: 0 8px;
    }

    .lesson-item {
      display: block;
      width: 100%;
      text-align: left;
      border: none;
      background: transparent;
      padding: 10px 8px;
      border-radius: 4px;
      cursor: pointer;
      color: var(--el-text-color-regular);
      margin-bottom: 4px;

      &:hover {
        background: var(--el-fill-color-light);
      }

      &.active {
        background: var(--el-color-primary-light-9);
        color: var(--el-color-primary);
        font-weight: 600;
      }
    }
  }

  .monitor-main {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .summary-bar {
    background: var(--el-fill-color-light);
    padding: 10px 12px;
    border-radius: 4px;
    font-size: 13px;
    color: var(--el-text-color-regular);
    line-height: 1.5;
  }

  .table-container {
    flex: 1;
    min-height: 360px;
  }

  .learn-table {
    :deep(.el-table__footer-wrapper td) {
      background: #fff7e6 !important;
      font-weight: 600;
    }
  }
</style>
