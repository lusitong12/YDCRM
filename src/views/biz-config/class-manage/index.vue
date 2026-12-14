<template>
  <!-- 业务配置-期次管理 -->
  <div class="crm-list-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="90px">
        <ElFormItem label="期次名称">
          <ElInput v-model="filterForm.name" placeholder="模糊搜索" clearable style="width: 220px" />
        </ElFormItem>
        <ElFormItem label="课程类型">
          <ElSelect v-model="filterForm.courseTypeId" clearable placeholder="全部" style="width: 200px">
            <ElOption v-for="item in courseOptions" :key="item.id" :label="item.name" :value="item.id" />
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
          <ElTableColumn prop="name" label="期次名称" min-width="180" show-overflow-tooltip />
          <ElTableColumn prop="courseType" label="课程类型" min-width="140" />
          <ElTableColumn prop="enrollStartTime" label="进线开始时间" width="130" />
          <ElTableColumn prop="startTime" label="开课时间" width="120" />
          <ElTableColumn prop="endTime" label="结束时间" width="120" />
          <ElTableColumn prop="createTime" label="创建时间" width="180" />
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
  import { fetchClassList, fetchCourseTypeOptions } from '@/api/sales-intent'
  import type { ClassManageItem } from '@/types/sales-intent'

  defineOptions({ name: 'BizConfigClassManage' })

  const loading = ref(false)
  const tableData = ref<ClassManageItem[]>([])
  const courseOptions = ref<Array<{ id: number; name: string }>>([])
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive({ name: '', courseTypeId: undefined as number | undefined })

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchClassList({
        page: pagination.page,
        pageSize: pagination.pageSize,
        name: filterForm.name || undefined,
        courseTypeId: filterForm.courseTypeId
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
    filterForm.courseTypeId = undefined
    handleSearch()
  }

  onMounted(async () => {
    try {
      const res = await fetchCourseTypeOptions()
      courseOptions.value = res.data
    } catch (error: any) {
      ElMessage.error(error.message || '字典加载失败')
    }
    loadList()
  })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';
</style>
