<template>
  <!-- 教学运营 · 题库管理 -->
  <div v-loading="loading" class="crm-list-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="query" class="filter-form-content" label-width="70px">
        <ElFormItem label="标题">
          <ElInput v-model="query.title" clearable placeholder="题目标题" style="width: 180px" />
        </ElFormItem>
        <ElFormItem label="题型">
          <ElSelect v-model="query.type" clearable placeholder="全部" style="width: 120px">
            <ElOption
              v-for="(label, value) in QUESTION_TYPE_LABEL"
              :key="value"
              :label="label"
              :value="value"
            />
          </ElSelect>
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
      </ElForm>
    </ElCard>

    <ElCard shadow="never" class="table-card">
      <div class="table-toolbar">
        <ElButton type="primary" @click="openCreate">新增题目</ElButton>
      </div>
      <div class="table-container">
        <ElTable :data="list" height="100%">
          <ElTableColumn prop="title" label="标题" min-width="200" show-overflow-tooltip />
          <ElTableColumn label="题型" width="90">
            <template #default="{ row }: { row: QuestionItem }">
              <ElTag size="small">{{ QUESTION_TYPE_LABEL[row.type] }}</ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn label="分值" width="70" align="center">
            <template #default="{ row }">
              {{ row.type === 'fill' ? (row.score ?? row.fillBlanks?.length ?? '—') : (row.score ?? '—') }}
            </template>
          </ElTableColumn>
          <ElTableColumn label="必填" width="80" align="center">
            <template #default="{ row }">
              {{ row.required ? '是' : '否' }}
            </template>
          </ElTableColumn>
          <ElTableColumn label="状态" width="90">
            <template #default="{ row }">
              <ElTag size="small" :type="row.status === 'enabled' ? 'success' : 'info'">
                {{ row.status === 'enabled' ? '启用' : '停用' }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="createBy" label="创建人" width="100" />
          <ElTableColumn prop="createTime" label="创建时间" width="170" />
          <ElTableColumn label="操作" width="200" fixed="right">
            <template #default="{ row }">
              <ElButton link type="primary" @click="openEdit(row)">编辑</ElButton>
              <ElButton link type="primary" @click="toggleStatus(row)">
                {{ row.status === 'enabled' ? '停用' : '启用' }}
              </ElButton>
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

    <QuestionDialog v-model="dialogOpen" :edit-row="editRow" @saved="loadList" />
  </div>
</template>

<script setup lang="ts">
  import { Search } from '@element-plus/icons-vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { onMounted, reactive, ref } from 'vue'
  import { deleteQuestion, fetchQuestionList, saveQuestion } from '@/api/mini-program-ops'
  import {
    QUESTION_TYPE_LABEL,
    type QuestionItem,
    type QuestionType
  } from '@/types/mini-program-ops'
  import QuestionDialog from './QuestionDialog.vue'

  defineOptions({ name: 'TeachingOpsQuestionBank' })

  const loading = ref(false)
  const list = ref<QuestionItem[]>([])
  const total = ref(0)
  const dialogOpen = ref(false)
  const editRow = ref<QuestionItem | null>(null)

  const query = reactive({
    page: 1,
    pageSize: 10,
    title: '',
    type: '' as '' | QuestionType,
    status: '' as '' | 'enabled' | 'disabled'
  })

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchQuestionList({ ...query })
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
    query.type = ''
    query.status = ''
    loadList()
  }

  function openCreate() {
    editRow.value = null
    dialogOpen.value = true
  }

  function openEdit(row: QuestionItem) {
    editRow.value = row
    dialogOpen.value = true
  }

  async function toggleStatus(row: QuestionItem) {
    const next = row.status === 'enabled' ? 'disabled' : 'enabled'
    const tip = next === 'enabled' ? '确认启用该题目？' : '确认停用该题目？'
    await ElMessageBox.confirm(tip, '状态切换')
    try {
      await saveQuestion({
        id: row.id,
        title: row.title,
        type: row.type,
        options: row.options,
        answer: row.answer,
        required: row.required,
        status: next
      })
      ElMessage.success(next === 'enabled' ? '已启用' : '已停用')
      loadList()
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '操作失败')
    }
  }

  async function onDelete(row: QuestionItem) {
    await ElMessageBox.confirm(`确认删除题目「${row.title}」？`, '删除题目', { type: 'warning' })
    try {
      await deleteQuestion(row.id)
      ElMessage.success('已删除')
      loadList()
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '删除失败')
    }
  }

  onMounted(loadList)
</script>

<style scoped lang="scss">
  @use '@/styles/crm-list-page.scss';
</style>
