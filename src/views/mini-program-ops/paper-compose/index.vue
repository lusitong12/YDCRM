<template>
  <div v-loading="loading" class="crm-list-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="query" label-width="80px">
        <div class="filter-form-content">
          <ElFormItem label="问卷名称">
            <ElInput v-model="query.name" clearable placeholder="名称" style="width: 200px" />
          </ElFormItem>
          <ElFormItem label="状态">
            <ElSelect v-model="query.status" clearable placeholder="全部" style="width: 120px">
              <ElOption label="启用" value="enabled" />
              <ElOption label="停用" value="disabled" />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label=" ">
            <div class="filter-buttons">
              <ElButton type="primary" :icon="Search" @click="loadList">查询</ElButton>
              <ElButton @click="handleReset">重置</ElButton>
            </div>
          </ElFormItem>
        </div>
      </ElForm>
    </ElCard>

    <ElCard shadow="never" class="table-card">
      <div class="table-toolbar">
        <ElButton type="primary" @click="openCreate">新建组卷</ElButton>
        <ElButton link type="primary" @click="goQuestionBank">维护题库</ElButton>
      </div>
      <div class="table-container">
        <ElTable :data="list" height="100%">
          <ElTableColumn prop="name" label="问卷名称" min-width="180" show-overflow-tooltip />
          <ElTableColumn label="题量" width="80" align="center">
            <template #default="{ row }">{{ row.questionIds?.length || 0 }}</template>
          </ElTableColumn>
          <ElTableColumn label="总分" width="80" align="center">
            <template #default="{ row }">{{ paperTotalScore(row) }}</template>
          </ElTableColumn>
          <ElTableColumn prop="description" label="说明" min-width="200" show-overflow-tooltip />
          <ElTableColumn label="状态" width="90">
            <template #default="{ row }">
              <ElTag size="small" :type="row.status === 'enabled' ? 'success' : 'info'">
                {{ row.status === 'enabled' ? '启用' : '停用' }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="updateTime" label="更新时间" width="170" />
          <ElTableColumn label="操作" width="240" fixed="right">
            <template #default="{ row }">
              <ElButton link type="primary" @click="openPreview(row.id)">预览</ElButton>
              <ElButton link type="primary" @click="openEdit(row)">编辑</ElButton>
              <ElButton link type="danger" @click="onDelete(row)">删除</ElButton>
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

    <PaperComposeDialog v-model="dialogOpen" :edit-row="editRow" @saved="loadList" />
    <PaperPreviewDialog v-model="previewOpen" :paper-id="previewPaperId" title="问卷预览" />
  </div>
</template>

<script setup lang="ts">
  import { Search } from '@element-plus/icons-vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { onMounted, reactive, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { deletePaper, fetchEnabledQuestions, fetchPaperList } from '@/api/mini-program-ops'
  import type { QuestionItem, TeachingPaper } from '@/types/mini-program-ops'
  import { computePaperTotalScore } from '@/types/mini-program-ops-format'
  import PaperPreviewDialog from '../components/PaperPreviewDialog.vue'
  import PaperComposeDialog from './PaperComposeDialog.vue'

  defineOptions({ name: 'TeachingOpsPaperCompose' })

  const router = useRouter()
  const loading = ref(false)
  const list = ref<TeachingPaper[]>([])
  const total = ref(0)
  const dialogOpen = ref(false)
  const editRow = ref<TeachingPaper | null>(null)
  const previewOpen = ref(false)
  const previewPaperId = ref<number>()
  const questionBank = ref<QuestionItem[]>([])

  const query = reactive({
    page: 1,
    pageSize: 10,
    name: '',
    status: '' as '' | 'enabled' | 'disabled'
  })

  function goQuestionBank() {
    router.push('/teaching-ops/question-bank/list')
  }

  function paperTotalScore(row: TeachingPaper) {
    if (!questionBank.value.length) return '—'
    const total = computePaperTotalScore(row, questionBank.value)
    return total > 0 ? total : '—'
  }

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchPaperList({ ...query })
      list.value = res.data.records
      total.value = res.data.total
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '加载失败')
    } finally {
      loading.value = false
    }
  }

  function handleReset() {
    query.name = ''
    query.status = ''
    query.page = 1
    loadList()
  }

  function openCreate() {
    editRow.value = null
    dialogOpen.value = true
  }

  function openEdit(row: TeachingPaper) {
    editRow.value = row
    dialogOpen.value = true
  }

  function openPreview(id: number) {
    previewPaperId.value = id
    previewOpen.value = true
  }

  async function onDelete(row: TeachingPaper) {
    await ElMessageBox.confirm(`确定删除组卷「${row.name}」？`, '提示', { type: 'warning' })
    try {
      await deletePaper(row.id)
      ElMessage.success('已删除')
      loadList()
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '删除失败')
    }
  }

  onMounted(async () => {
    const res = await fetchEnabledQuestions()
    questionBank.value = res.data
    loadList()
  })
</script>

<style scoped lang="scss">
  @use '@/styles/crm-list-page.scss';
</style>
