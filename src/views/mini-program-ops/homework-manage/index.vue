<template>
  <!-- 教学运营 · 作业管理（草稿） -->
  <div v-loading="loading" class="crm-list-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="query" class="filter-form-content" label-width="70px">
        <ElFormItem label="标题">
          <ElInput v-model="query.title" clearable placeholder="作业标题" style="width: 180px" />
        </ElFormItem>
        <ElFormItem label="类型">
          <ElSelect v-model="query.kind" clearable placeholder="全部" style="width: 140px">
            <ElOption
              v-for="(label, value) in kindFilterOptions"
              :key="value"
              :label="label"
              :value="value"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="状态">
          <ElSelect v-model="query.status" clearable placeholder="全部" style="width: 120px">
            <ElOption label="待发布" value="draft" />
            <ElOption label="进行中" value="published" />
            <ElOption label="已截止" value="closed" />
            <ElOption label="已归档" value="archived" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="期次">
          <ElInput v-model="query.termName" clearable placeholder="期次名称" style="width: 180px" />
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
      <div class="table-toolbar">
        <ElButton type="primary" @click="openCreate">新建草稿</ElButton>
        <ElButton @click="goPublish">去批改台</ElButton>
      </div>
      <div class="table-container">
        <ElTable :data="list" height="100%">
          <ElTableColumn prop="title" label="作业标题" min-width="180" show-overflow-tooltip />
          <ElTableColumn label="类型" width="110">
            <template #default="{ row }: { row: HomeworkTask }">
              <ElTag size="small">{{ HOMEWORK_KIND_LABEL[row.kind] }}</ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn label="范围" width="110">
            <template #default="{ row }: { row: HomeworkTask }">
              {{ ASSIGN_SCOPE_LABEL[row.scope] }}
            </template>
          </ElTableColumn>
          <ElTableColumn prop="termName" label="期次" min-width="140" show-overflow-tooltip />
          <ElTableColumn prop="lessonName" label="课次" width="90" />
          <ElTableColumn label="状态" width="90">
            <template #default="{ row }: { row: HomeworkTask }">
              <ElTag
                size="small"
                :type="
                  row.status === 'published'
                    ? 'success'
                    : row.status === 'draft'
                      ? 'info'
                      : 'warning'
                "
              >
                {{ TASK_STATUS_LABEL[row.status] }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="deadline" label="截止时间" width="170" />
          <ElTableColumn prop="createBy" label="创建人" width="100" />
          <ElTableColumn prop="createTime" label="创建时间" width="170" />
          <ElTableColumn label="操作" width="180" fixed="right">
            <template #default="{ row }">
              <ElButton
                v-if="row.status === 'draft' && row.kind !== 'survey' && row.kind !== 'upload'"
                link
                type="primary"
                @click="openEdit(row)"
              >
                编辑
              </ElButton>
              <ElButton link type="primary" @click="goPublish">去批改台</ElButton>
            </template>
          </ElTableColumn>
        </ElTable>
      </div>
      <div class="pagination-container">
        <ElPagination
          v-model:current-page="query.page"
          v-model:page-size="query.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="loadList"
          @current-change="loadList"
        />
      </div>
    </ElCard>

    <HomeworkDialog v-model="dialogOpen" :edit-row="editRow" @saved="loadList" />
  </div>
</template>

<script setup lang="ts">
  import { Search } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { computed, onMounted, reactive, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { fetchHomeworkTaskList } from '@/api/mini-program-ops'
  import {
    ASSIGN_SCOPE_LABEL,
    HOMEWORK_KIND_LABEL,
    TASK_STATUS_LABEL,
    type HomeworkKind,
    type HomeworkTask,
    type TaskStatus
  } from '@/types/mini-program-ops'
  import HomeworkDialog from './HomeworkDialog.vue'

  defineOptions({ name: 'TeachingOpsHomeworkManage' })

  const router = useRouter()
  const loading = ref(false)
  const list = ref<HomeworkTask[]>([])
  const total = ref(0)
  const dialogOpen = ref(false)
  const editRow = ref<HomeworkTask | null>(null)

  /** CRM 仅新建/筛选软件执行型与企微互动型 */
  const kindFilterOptions = computed(() =>
    Object.fromEntries(
      Object.entries(HOMEWORK_KIND_LABEL).filter(
        ([value]) => value === 'strategy' || value === 'wecom'
      )
    )
  )

  const query = reactive({
    page: 1,
    pageSize: 10,
    title: '',
    kind: '' as '' | HomeworkKind,
    status: 'draft' as '' | TaskStatus,
    termName: ''
  })

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchHomeworkTaskList({ ...query })
      list.value = res.data.records
      total.value = res.data.total
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '加载失败')
    } finally {
      loading.value = false
    }
  }

  function handleReset() {
    query.page = 1
    query.title = ''
    query.kind = ''
    query.status = 'draft'
    query.termName = ''
    loadList()
  }

  function openCreate() {
    editRow.value = null
    dialogOpen.value = true
  }

  function openEdit(row: HomeworkTask) {
    editRow.value = row
    dialogOpen.value = true
  }

  function goPublish() {
    router.push('/teaching-ops/homework-collect')
  }

  onMounted(loadList)
</script>

<style scoped lang="scss">
  @use '@/styles/crm-list-page';
</style>
