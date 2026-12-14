<template>
  <!-- 建期建班-期次管理 -->
  <div class="crm-list-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="80px">
        <ElFormItem label="期次名称">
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
          <ElTableColumn prop="name" label="期次名称" min-width="200" show-overflow-tooltip />
          <ElTableColumn prop="intakeRange" label="进线时间" min-width="280" show-overflow-tooltip />
          <ElTableColumn prop="classRange" label="上课时间" min-width="280" show-overflow-tooltip />
          <ElTableColumn prop="classCount" label="接量班级数" width="120" align="right" />
          <ElTableColumn label="操作" fixed="right" width="220">
            <template #default="{ row }">
              <ElButton link type="primary" @click="goDetail(row.id)">详情</ElButton>
              <ElButton link type="primary" @click="goEdit(row.id)">编辑</ElButton>
              <ElButton link type="primary" @click="goAssign(row.id)">分班派量</ElButton>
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
  import { fetchPcTermList } from '@/api/period-class'
  import type { TermItem } from '@/types/period-class'

  defineOptions({ name: 'PeriodClassTerm' })

  const router = useRouter()
  const loading = ref(false)
  const tableData = ref<TermItem[]>([])
  const filterForm = reactive({ name: '' })
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchPcTermList({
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
    router.push('/period-class/term/form')
  }

  function goEdit(id: number) {
    router.push({ path: '/period-class/term/form', query: { id: String(id) } })
  }

  function goDetail(id: number) {
    router.push(`/period-class/term/detail/${id}`)
  }

  function goAssign(id: number) {
    router.push(`/period-class/term/${id}/assign`)
  }

  onMounted(loadList)
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';
</style>
