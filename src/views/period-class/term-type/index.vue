<template>
  <div class="crm-list-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="90px">
        <ElFormItem label="期型名称">
          <ElInput
            v-model="filterForm.name"
            clearable
            placeholder="模糊搜索"
            style="width: 220px"
          />
        </ElFormItem>
        <ElFormItem label=" ">
          <div class="filter-buttons">
            <ElButton type="primary" :icon="Search" @click="handleSearch">搜索</ElButton>
            <ElButton @click="handleReset">重置</ElButton>
          </div>
        </ElFormItem>
      </ElForm>
    </ElCard>

    <ElCard shadow="never" class="table-card">
      <div class="table-toolbar">
        <ElButton type="primary" :icon="Plus" @click="goForm()">新增期型</ElButton>
      </div>
      <div class="table-container">
        <ElTable v-loading="loading" :data="tableData" height="100%">
          <ElTableColumn prop="name" label="名称" min-width="160" show-overflow-tooltip />
          <ElTableColumn
            prop="brandLabel"
            label="所属品牌"
            min-width="220"
            show-overflow-tooltip
          />
          <ElTableColumn
            prop="stageSummary"
            label="阶段/周期（天）"
            min-width="260"
            show-overflow-tooltip
          />
          <ElTableColumn label="操作" fixed="right" width="90">
            <template #default="{ row }">
              <ElButton link type="primary" @click="goForm(row.id)">编辑</ElButton>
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
  import { fetchTermTypeList } from '@/api/period-class'
  import type { TermTypeItem } from '@/types/period-class'

  defineOptions({ name: 'PeriodClassTermType' })

  const router = useRouter()
  const loading = ref(false)
  const tableData = ref<TermTypeItem[]>([])
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive({ name: '' })

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchTermTypeList({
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
  }

  function goForm(id?: number) {
    router.push({
      path: '/period-class/term-type/form',
      query: id ? { id: String(id) } : undefined
    })
  }

  onMounted(loadList)
</script>

<style scoped lang="scss">
  @use '@/styles/crm-list-page.scss';
</style>
