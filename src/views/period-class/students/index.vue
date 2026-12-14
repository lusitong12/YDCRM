<template>
  <!-- 建期建班-学员列表（新购） -->
  <div class="crm-list-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="80px">
        <ElFormItem label="姓名">
          <ElInput
            v-model="filterForm.name"
            clearable
            placeholder="模糊搜索"
            style="width: 200px"
          />
        </ElFormItem>
        <ElFormItem label="班主任">
          <ElSelect
            v-model="filterForm.teacherIds"
            multiple
            filterable
            collapse-tags
            collapse-tags-tooltip
            clearable
            placeholder="请选择"
            style="width: 280px"
          >
            <ElOption v-for="e in teacherOptions" :key="e.id" :label="e.label" :value="e.id" />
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
      <div class="table-container">
        <ElTable v-loading="loading" :data="tableData" height="100%">
          <ElTableColumn label="客户" min-width="160" show-overflow-tooltip>
            <template #default="{ row }"> {{ row.customerName }}（{{ row.customerId }}） </template>
          </ElTableColumn>
          <ElTableColumn prop="termTypeName" label="期型" min-width="160" show-overflow-tooltip />
          <ElTableColumn
            prop="currentTermName"
            label="当前期次"
            min-width="200"
            show-overflow-tooltip
          />
          <ElTableColumn
            prop="currentClassName"
            label="当前班级"
            min-width="120"
            show-overflow-tooltip
          />
          <ElTableColumn prop="teacherLabel" label="班主任" min-width="180" show-overflow-tooltip />
          <ElTableColumn label="操作" fixed="right" width="140">
            <template #default="{ row }">
              <ElButton link type="primary" @click="goTransferLogs(row.customerId)">
                调期转班记录
              </ElButton>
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
  import { Search } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { onMounted, reactive, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { fetchPcEmpOptions, fetchPcStudentList } from '@/api/period-class'
  import type { EmpOption, StudentListItem } from '@/types/period-class'

  defineOptions({ name: 'PeriodClassStudents' })

  const router = useRouter()
  const loading = ref(false)
  const tableData = ref<StudentListItem[]>([])
  const teacherOptions = ref<EmpOption[]>([])
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive({
    name: '',
    teacherIds: [] as number[]
  })

  async function loadTeachers() {
    try {
      const res = await fetchPcEmpOptions(true)
      teacherOptions.value = res.data
    } catch (error: any) {
      ElMessage.error(error.message || '班主任加载失败')
    }
  }

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchPcStudentList({
        page: pagination.page,
        pageSize: pagination.pageSize,
        name: filterForm.name.trim() || undefined,
        teacherIds: filterForm.teacherIds.length ? filterForm.teacherIds : undefined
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
    filterForm.teacherIds = []
    handleSearch()
  }

  function goTransferLogs(customerId: string) {
    router.push({
      path: '/period-class/transfer-logs',
      query: { customerId }
    })
  }

  onMounted(async () => {
    await loadTeachers()
    loadList()
  })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';
</style>
