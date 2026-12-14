<template>
  <!-- 业务配置-课程类型 -->
  <div class="crm-list-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="90px">
        <ElFormItem label="课程类型">
          <ElInput v-model="filterForm.name" placeholder="模糊搜索" clearable style="width: 220px" />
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
          <ElTableColumn prop="name" label="课程类型" min-width="200" />
          <ElTableColumn prop="classDays" label="上课天数" width="120" align="right" />
          <ElTableColumn prop="updateTime" label="更新时间" width="180" />
          <ElTableColumn label="操作" fixed="right" width="100">
            <template #default="{ row }">
              <ElButton link type="primary" @click="openEdit(row)">编辑</ElButton>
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

    <ElDialog v-model="dialogVisible" title="编辑上课天数" width="420px" destroy-on-close>
      <ElForm ref="formRef" :model="form" :rules="rules" label-width="100px">
        <ElFormItem label="课程类型">
          <ElInput :model-value="form.name" disabled />
        </ElFormItem>
        <ElFormItem label="上课天数" prop="classDays">
          <ElInputNumber v-model="form.classDays" :min="1" :max="1000" :precision="0" style="width: 100%" />
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="dialogVisible = false">取消</ElButton>
        <ElButton type="primary" :loading="saving" @click="handleSave">保存</ElButton>
      </template>
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
  import { Search } from '@element-plus/icons-vue'
  import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
  import { onMounted, reactive, ref } from 'vue'
  import { fetchCourseTypeList, updateCourseTypeDays } from '@/api/sales-intent'
  import type { CourseTypeItem } from '@/types/sales-intent'

  defineOptions({ name: 'BizConfigCourseType' })

  const loading = ref(false)
  const saving = ref(false)
  const tableData = ref<CourseTypeItem[]>([])
  const dialogVisible = ref(false)
  const formRef = ref<FormInstance>()
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive({ name: '' })
  const form = reactive({ id: 0, name: '', classDays: 1 })
  const rules: FormRules = {
    classDays: [{ required: true, message: '请填写上课天数', trigger: 'change' }]
  }

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchCourseTypeList({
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

  function openEdit(row: CourseTypeItem) {
    form.id = row.id
    form.name = row.name
    form.classDays = row.classDays
    dialogVisible.value = true
  }

  async function handleSave() {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return
    saving.value = true
    try {
      await updateCourseTypeDays(form.id, form.classDays)
      ElMessage.success('保存成功')
      dialogVisible.value = false
      loadList()
    } catch (error: any) {
      ElMessage.error(error.message || '保存失败')
    } finally {
      saving.value = false
    }
  }

  onMounted(loadList)
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';
</style>
