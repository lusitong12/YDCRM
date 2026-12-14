<template>
  <!-- 引擎配置 · 问题维护 -->
  <div class="crm-list-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="query" class="filter-form-content" label-width="80px">
        <ElFormItem label="问题标题">
          <ElInput v-model="query.title" clearable placeholder="模糊搜索" style="width: 200px" />
        </ElFormItem>
        <ElFormItem label="题型">
          <ElSelect v-model="query.kind" clearable placeholder="全部" style="width: 200px">
            <ElOption
              v-for="(label, value) in QUESTION_KIND_LABEL"
              :key="value"
              :label="label"
              :value="value"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="状态">
          <ElSelect v-model="query.status" clearable placeholder="全部" style="width: 200px">
            <ElOption label="启用" value="enabled" />
            <ElOption label="禁用" value="disabled" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label=" ">
          <div class="filter-buttons">
            <ElButton type="primary" :icon="Search" @click="handleSearch">查询</ElButton>
            <ElButton @click="handleReset">重置</ElButton>
          </div>
        </ElFormItem>
      </ElForm>
    </ElCard>

    <ElCard shadow="never" class="table-card">
      <div class="table-toolbar">
        <ElButton type="primary" :icon="Plus" @click="openDialog('create')">新增问题</ElButton>
      </div>
      <div class="table-container">
        <ElTable v-loading="loading" :data="list" height="100%">
          <ElTableColumn prop="title" label="问题标题" min-width="220" show-overflow-tooltip />
          <ElTableColumn label="题型" width="90">
            <template #default="{ row }: { row: QuestionMaintainItem }">
              {{ QUESTION_KIND_LABEL[row.kind] }}
            </template>
          </ElTableColumn>
          <ElTableColumn label="状态" width="90">
            <template #default="{ row }">
              <ElTag size="small" :type="row.status === 'enabled' ? 'success' : 'info'">
                {{ row.status === 'enabled' ? '启用' : '禁用' }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="updateBy" label="最后修改人" width="110" />
          <ElTableColumn prop="updateTime" label="最后修改时间" width="170" />
          <ElTableColumn label="操作" fixed="right" width="220">
            <template #default="{ row }">
              <ElButton link type="primary" @click="openDialog('view', row)">查看</ElButton>
              <ElButton link type="primary" @click="openDialog('edit', row)">编辑</ElButton>
              <ElButton link type="primary" @click="toggleStatus(row)">
                {{ row.status === 'enabled' ? '禁用' : '启用' }}
              </ElButton>
              <ElButton link type="danger" @click="handleDelete(row)">删除</ElButton>
            </template>
          </ElTableColumn>
          <template #empty>
            <ElEmpty description="暂无" />
          </template>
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

    <QuestionDialog v-model="dialogOpen" :mode="dialogMode" :row="current" @saved="loadList" />
  </div>
</template>

<script setup lang="ts">
  import { Plus, Search } from '@element-plus/icons-vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { onMounted, reactive, ref } from 'vue'
  import {
    deleteQuestionMaintain,
    fetchQuestionMaintainList,
    setQuestionMaintainStatus
  } from '@/api/question-maintain'
  import {
    QUESTION_KIND_LABEL,
    type QuestionKind,
    type QuestionMaintainItem,
    type QuestionStatus
  } from '@/types/question-maintain'
  import QuestionDialog from './QuestionDialog.vue'

  defineOptions({ name: 'EngineConfigQuestionMaintain' })

  const loading = ref(false)
  const list = ref<QuestionMaintainItem[]>([])
  const total = ref(0)
  const dialogOpen = ref(false)
  const dialogMode = ref<'create' | 'edit' | 'view'>('create')
  const current = ref<QuestionMaintainItem | null>(null)
  const query = reactive({
    page: 1,
    pageSize: 10,
    title: '',
    kind: '' as '' | QuestionKind,
    status: '' as '' | QuestionStatus
  })

  /** 按当前筛选条件拉取问题列表 */
  async function loadList() {
    loading.value = true
    try {
      const res = await fetchQuestionMaintainList({ ...query })
      list.value = res.data.list
      total.value = res.data.total
    } catch (error) {
      ElMessage.error(error instanceof Error ? error.message : '查询失败')
    } finally {
      loading.value = false
    }
  }

  /** 查询：回到第一页 */
  function handleSearch() {
    query.page = 1
    loadList()
  }

  /** 重置筛选并重新查询 */
  function handleReset() {
    query.title = ''
    query.kind = ''
    query.status = ''
    handleSearch()
  }

  function openDialog(mode: 'create' | 'edit' | 'view', row?: QuestionMaintainItem) {
    dialogMode.value = mode
    current.value = row || null
    dialogOpen.value = true
  }

  /** 启用或禁用，确认后更新状态 */
  async function toggleStatus(row: QuestionMaintainItem) {
    const next = row.status === 'enabled' ? 'disabled' : 'enabled'
    const action = next === 'enabled' ? '启用' : '禁用'
    try {
      await ElMessageBox.confirm(`确定${action}问题「${row.title}」？`, `${action}确认`, {
        type: 'warning'
      })
      await setQuestionMaintainStatus(row.id, next)
      ElMessage.success(`${action}成功`)
      loadList()
    } catch (error) {
      if (error === 'cancel' || error === 'close') return
      ElMessage.error(error instanceof Error ? error.message : `${action}失败`)
    }
  }

  /** 删除问题，确认后从列表移除 */
  async function handleDelete(row: QuestionMaintainItem) {
    try {
      await ElMessageBox.confirm(`确定删除问题「${row.title}」？`, '删除确认', { type: 'warning' })
      await deleteQuestionMaintain(row.id)
      ElMessage.success('删除成功')
      if (list.value.length === 1 && query.page > 1) query.page -= 1
      loadList()
    } catch (error) {
      if (error === 'cancel' || error === 'close') return
      ElMessage.error(error instanceof Error ? error.message : '删除失败')
    }
  }

  onMounted(loadList)
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';
</style>
