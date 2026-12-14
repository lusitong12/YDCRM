<template>
  <!-- 教学运营 · 作业批改台（按发布作业） -->
  <div v-loading="loading" class="crm-list-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="query" class="filter-form-content" label-width="70px">
        <ElFormItem label="作业">
          <ElInput v-model="query.title" clearable placeholder="作业标题" />
        </ElFormItem>
        <ElFormItem label="类型">
          <ElSelect v-model="query.kind" clearable placeholder="全部">
            <ElOption
              v-for="(label, value) in HOMEWORK_KIND_LABEL"
              :key="value"
              :label="label"
              :value="value"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="课次">
          <ElInput v-model="query.lessonName" clearable placeholder="课次" />
        </ElFormItem>
        <ElFormItem label="期次">
          <ElInput v-model="query.termName" clearable placeholder="期次" />
        </ElFormItem>
        <ElFormItem label=" ">
          <div class="filter-buttons">
            <ElButton type="primary" :icon="Search" @click="loadList">查询</ElButton>
            <ElButton @click="handleReset">重置</ElButton>
          </div>
        </ElFormItem>
      </ElForm>
    </ElCard>

    <ElCard shadow="never" class="table-card">
      <div class="table-container">
        <ElTable
          :data="filtered"
          height="100%"
          style="width: 100%"
          empty-text="暂无已发布作业"
        >
          <ElTableColumn prop="title" label="作业标题" min-width="200" show-overflow-tooltip />
          <ElTableColumn label="作业类型" min-width="160">
            <template #default="{ row }">
              {{ formatSurveyKindLabel(row.kind as HomeworkKind, row.surveyChannel) }}
            </template>
          </ElTableColumn>
          <ElTableColumn label="期次" min-width="180" show-overflow-tooltip>
            <template #default="{ row }">{{ formatTaskTermLabel(row) }}</template>
          </ElTableColumn>
          <ElTableColumn prop="lessonName" label="课次" min-width="90" />
          <ElTableColumn label="发布时间" min-width="170">
            <template #default="{ row }">{{ row.publishedAt || '—' }}</template>
          </ElTableColumn>
          <ElTableColumn label="截止时间" min-width="170">
            <template #default="{ row }">{{ row.deadline || '—' }}</template>
          </ElTableColumn>
          <ElTableColumn label="客户数" min-width="90" align="center">
            <template #default="{ row }">{{ row.assignedCount }}</template>
          </ElTableColumn>
          <ElTableColumn label="发送" min-width="70" align="center">
            <template #default="{ row }">{{ row.sentCount }}</template>
          </ElTableColumn>
          <ElTableColumn label="打开" min-width="70" align="center">
            <template #default="{ row }">
              {{ row.kind === 'wecom' ? '—' : row.openedCount }}
            </template>
          </ElTableColumn>
          <ElTableColumn label="完成" min-width="70" align="center">
            <template #default="{ row }">{{ row.submittedCount }}</template>
          </ElTableColumn>
          <ElTableColumn label="正确" min-width="70" align="center">
            <template #default="{ row }">{{ row.doneCount }}</template>
          </ElTableColumn>
          <ElTableColumn label="奖励客户" min-width="90" align="center">
            <template #default="{ row }">{{ row.rewardCount || 0 }}</template>
          </ElTableColumn>
          <ElTableColumn label="状态" min-width="90">
            <template #default="{ row }">
              <ElTag size="small" :type="taskStatusTagType(row.status)">
                {{ TASK_STATUS_LABEL[row.status as keyof typeof TASK_STATUS_LABEL] }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn label="操作" min-width="120" fixed="right">
            <template #default="{ row }">
              <ElButton link type="primary" @click="goDetail(row.id)">查看详情</ElButton>
            </template>
          </ElTableColumn>
        </ElTable>
      </div>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { Search } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { computed, onMounted, reactive, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { fetchPublishedHomeworkTasks } from '@/api/mini-program-ops'
  import {
    HOMEWORK_KIND_LABEL,
    TASK_STATUS_LABEL,
    formatSurveyKindLabel,
    formatTaskTermLabel,
    type HomeworkKind,
    type HomeworkTask,
    type TaskStatus
  } from '@/types/mini-program-ops'

  defineOptions({ name: 'TeachingOpsHomeworkCollect' })

  const router = useRouter()
  const loading = ref(false)
  const list = ref<HomeworkTask[]>([])
  const query = reactive({
    title: '',
    kind: '' as HomeworkKind | '',
    lessonName: '',
    termName: ''
  })

  const filtered = computed(() => {
    return list.value.filter((row) => {
      if (query.title && !row.title.includes(query.title)) return false
      if (query.kind && row.kind !== query.kind) return false
      if (query.lessonName && !row.lessonName.includes(query.lessonName)) return false
      if (query.termName) {
        const term = formatTaskTermLabel(row)
        if (!term.includes(query.termName) && !(row.termName || '').includes(query.termName)) {
          return false
        }
      }
      return true
    })
  })

  function taskStatusTagType(status: TaskStatus) {
    if (status === 'closed') return 'info'
    if (status === 'published') return 'success'
    return 'info'
  }

  function goDetail(id: number) {
    router.push(`/teaching-ops/homework-collect/detail/${id}`)
  }

  function handleReset() {
    query.title = ''
    query.kind = ''
    query.lessonName = ''
    query.termName = ''
    loadList()
  }

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchPublishedHomeworkTasks()
      list.value = res.data
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '加载失败')
    } finally {
      loading.value = false
    }
  }

  onMounted(loadList)
</script>

<style scoped lang="scss">
  @use '@/styles/crm-list-page.scss';
</style>
