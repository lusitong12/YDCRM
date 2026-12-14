<template>
  <!-- 建期建班-自动建期策略 -->
  <div class="crm-list-page">
    <ElTabs v-model="activeTab" class="pc-tabs" @tab-change="onTabChange">
      <ElTabPane label="策略列表" name="strategy" />
      <ElTabPane label="课程阶段管理" name="course-stage" />
    </ElTabs>

    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="80px">
        <ElFormItem label="策略名称">
          <ElInput
            v-model="filterForm.name"
            clearable
            placeholder="模糊搜索"
            style="width: 220px"
          />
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
        <ElButton type="primary" :icon="Plus" @click="goCreate">新增</ElButton>
      </div>
      <div class="table-container">
        <ElTable v-loading="loading" :data="tableData" height="100%">
          <ElTableColumn prop="name" label="策略名" min-width="180" show-overflow-tooltip />
          <ElTableColumn prop="termTypeName" label="适用期型" min-width="160" show-overflow-tooltip />
          <ElTableColumn prop="totalDays" label="总周期" width="100" align="right">
            <template #default="{ row }">{{ row.totalDays }} 天</template>
          </ElTableColumn>
          <ElTableColumn label="状态" width="100">
            <template #default="{ row }">
              <ElTag :type="row.status === 'enabled' ? 'success' : 'info'" size="small">
                {{ ENABLE_STATUS_LABEL[row.status as EnableStatus] }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="updateTime" label="更新时间" width="180" />
          <ElTableColumn label="操作" fixed="right" width="140">
            <template #default="{ row }">
              <ElButton link type="primary" @click="goEdit(row.id)">编辑</ElButton>
              <ElButton link type="primary" @click="goView(row.id)">查看</ElButton>
            </template>
          </ElTableColumn>
        </ElTable>
      </div>
      <div class="pagination-container">
        <ElPagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="loadList"
          @current-change="loadList"
        />
      </div>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { Plus, Search } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { onMounted, reactive, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { fetchAutoStrategyList } from '@/api/period-class'
  import {
    ENABLE_STATUS_LABEL,
    type AutoStrategyItem,
    type EnableStatus
  } from '@/types/period-class'

  defineOptions({ name: 'PeriodClassAutoStrategy' })

  const router = useRouter()
  const activeTab = ref('strategy')
  const loading = ref(false)
  const tableData = ref<AutoStrategyItem[]>([])
  const filterForm = reactive({ name: '' })
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })

  function onTabChange(name: string | number) {
    if (name === 'course-stage') {
      router.push('/period-class/course-stage')
    }
  }

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchAutoStrategyList({
        page: pagination.page,
        pageSize: pagination.pageSize,
        name: filterForm.name || undefined
      })
      tableData.value = res.data.list
      pagination.total = res.data.total
    } catch (error: any) {
      ElMessage.error(error.message || '加载失败')
    } finally {
      loading.value = false
    }
  }

  function handleSearch() {
    pagination.page = 1
    loadList()
  }

  function handleReset() {
    filterForm.name = ''
    handleSearch()
  }

  function goCreate() {
    router.push('/period-class/auto-strategy/form')
  }

  function goEdit(id: number) {
    router.push({ path: '/period-class/auto-strategy/form', query: { id: String(id) } })
  }

  function goView(id: number) {
    router.push({
      path: '/period-class/auto-strategy/form',
      query: { id: String(id), mode: 'view' }
    })
  }

  onMounted(loadList)
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .pc-tabs {
    flex-shrink: 0;

    :deep(.el-tabs__header) {
      margin-bottom: 0;
    }
  }
</style>
