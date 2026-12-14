<template>
  <!-- 引擎管理-待办生成引擎 -->
  <div class="crm-list-page">
    <ElAlert
      :closable="false"
      show-icon
      type="info"
      class="engine-hint"
      title="意向分层引擎 · 待办流程：与「意向分层·标签」配套使用。先维护分层与事件，再在此配置流程并启用，系统按分层与环节生成销售待办。"
    />
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="80px">
        <ElFormItem label="流程名称">
          <ElInput v-model="filterForm.name" clearable placeholder="模糊搜索" style="width: 200px" />
        </ElFormItem>
        <ElFormItem label="课程类型">
          <ElSelect v-model="filterForm.courseType" clearable placeholder="全部" style="width: 160px">
            <ElOption v-for="c in SOP_COURSE_TYPES" :key="c" :label="c" :value="c" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="状态">
          <ElSelect v-model="filterForm.status" clearable placeholder="全部" style="width: 140px">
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
        <ElButton type="primary" :icon="Plus" @click="openDialog()">新增</ElButton>
      </div>
      <div class="table-container">
        <ElTable v-loading="loading" :data="tableData" height="100%">
          <ElTableColumn prop="name" label="流程名称" min-width="150" />
          <ElTableColumn prop="courseType" label="课程类型" width="110" />
          <ElTableColumn prop="description" label="说明" min-width="160" show-overflow-tooltip />
          <ElTableColumn prop="type" label="类型" width="100" />
          <ElTableColumn prop="deptNames" label="适用部门" min-width="180" show-overflow-tooltip>
            <template #default="{ row }">{{ row.deptNames.join('、') }}</template>
          </ElTableColumn>
          <ElTableColumn prop="status" label="状态" width="90">
            <template #default="{ row }">
              <ElTag :type="row.status === 'enabled' ? 'success' : 'info'" size="small">
                {{ row.status === 'enabled' ? '启用' : '禁用' }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="createTime" label="创建时间" width="170" />
          <ElTableColumn label="操作" fixed="right" width="320">
            <template #default="{ row }">
              <ElButton link type="primary" @click="goStageFlow(row)">环节设置</ElButton>
              <ElButton
                link
                type="primary"
                :disabled="row.status === 'enabled'"
                @click="openDialog(row)"
              >
                编辑
              </ElButton>
              <ElButton link type="primary" @click="handleCopy(row)">复制</ElButton>
              <ElButton link type="primary" @click="handleToggle(row)">
                {{ row.status === 'enabled' ? '禁用' : '启用' }}
              </ElButton>
              <ElButton
                link
                type="danger"
                :disabled="row.status === 'enabled' || !!row.referencedByStage"
                @click="handleDelete(row)"
              >
                删除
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

    <ElDialog
      v-model="visible"
      :title="form.id ? '编辑待办流程' : '新增待办流程'"
      width="560px"
      destroy-on-close
    >
      <ElForm ref="formRef" :model="form" :rules="rules" label-width="100px">
        <ElFormItem label="课程类型" prop="courseType">
          <ElSelect v-model="form.courseType" style="width: 100%">
            <ElOption v-for="c in SOP_COURSE_TYPES" :key="c" :label="c" :value="c" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="流程名称" prop="name">
          <ElInput v-model="form.name" maxlength="100" show-word-limit />
        </ElFormItem>
        <ElFormItem label="说明" prop="description">
          <ElInput
            v-model="form.description"
            type="textarea"
            :rows="3"
            maxlength="1000"
            show-word-limit
          />
        </ElFormItem>
        <ElFormItem label="类型">
          <ElInput model-value="班服待办" disabled />
        </ElFormItem>
        <ElFormItem label="适用部门" prop="deptIds">
          <ElSelect v-model="form.deptIds" multiple filterable style="width: 100%">
            <ElOption v-for="d in deptOptions" :key="d.id" :label="d.name" :value="d.id" />
          </ElSelect>
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="visible = false">取消</ElButton>
        <ElButton type="primary" :loading="saving" @click="handleSave">保存</ElButton>
      </template>
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
  import { Plus, Search } from '@element-plus/icons-vue'
  import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
  import { onActivated, onMounted, reactive, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import {
    copySop,
    deleteSop,
    fetchBizDeptOptions,
    fetchSopList,
    saveSop,
    toggleSop
  } from '@/api/sales-intent'
  import { SOP_COURSE_TYPES, type SopItem } from '@/types/sales-intent'

  defineOptions({ name: 'EngineMgmtSop' })

  const router = useRouter()
  const loading = ref(false)
  const saving = ref(false)
  const visible = ref(false)
  const tableData = ref<SopItem[]>([])
  const deptOptions = ref<Array<{ id: string; name: string }>>([])
  const formRef = ref<FormInstance>()
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive({
    name: '',
    status: '',
    courseType: undefined as string | undefined
  })
  const form = reactive({
    id: 0,
    name: '',
    description: '',
    courseType: '' as string,
    deptIds: [] as string[]
  })
  const rules: FormRules = {
    courseType: [{ required: true, message: '请选择课程类型', trigger: 'change' }],
    name: [{ required: true, message: '请填写流程名称', trigger: 'blur' }],
    deptIds: [{ required: true, type: 'array', message: '请选择适用部门', trigger: 'change' }]
  }

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchSopList({
        page: pagination.page,
        pageSize: pagination.pageSize,
        name: filterForm.name || undefined,
        status: filterForm.status || undefined,
        courseType: filterForm.courseType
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
    filterForm.status = ''
    filterForm.courseType = undefined
    handleSearch()
  }

  function openDialog(row?: SopItem) {
    if (row?.status === 'enabled') {
      ElMessage.warning('启用状态不可编辑')
      return
    }
    form.id = row?.id || 0
    form.name = row?.name || ''
    form.description = row?.description || ''
    form.courseType = row?.courseType || ''
    form.deptIds = row ? [...row.deptIds] : []
    visible.value = true
  }

  function goStageFlow(row: SopItem) {
    router.push(`/engine-mgmt/sop/stage-flow/${row.id}`)
  }

  async function handleSave() {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return
    saving.value = true
    try {
      await saveSop({
        id: form.id || undefined,
        name: form.name.trim(),
        description: form.description,
        courseType: form.courseType,
        deptIds: form.deptIds,
        status: 'disabled'
      })
      ElMessage.success('保存成功')
      visible.value = false
      loadList()
    } catch (error: any) {
      ElMessage.error(error.message || '保存失败')
    } finally {
      saving.value = false
    }
  }

  async function handleToggle(row: SopItem) {
    const next = row.status === 'enabled' ? 'disabled' : 'enabled'
    const tip =
      next === 'enabled'
        ? '确定要启用该流程吗？启用后将按此流程为销售生成待办任务'
        : '确定要禁用该流程吗？禁用后不再生成新待办，已有待办不受影响'
    try {
      await ElMessageBox.confirm(tip, next === 'enabled' ? '启用确认' : '禁用确认', {
        type: 'warning'
      })
      await toggleSop(row.id, next)
      ElMessage.success(next === 'enabled' ? '启用成功' : '禁用成功')
      loadList()
    } catch (error: any) {
      if (error === 'cancel' || error === 'close') return
      ElMessage.error(error.message || '操作失败')
    }
  }

  async function handleCopy(row: SopItem) {
    try {
      await copySop(row.id)
      ElMessage.success('复制成功')
      loadList()
    } catch (error: any) {
      ElMessage.error(error.message || '复制失败')
    }
  }

  async function handleDelete(row: SopItem) {
    try {
      await ElMessageBox.confirm('确定要删除该待办流程吗？删除后无法恢复', '删除确认', { type: 'warning' })
      await deleteSop(row.id)
      ElMessage.success('删除成功')
      loadList()
    } catch (error: any) {
      if (error === 'cancel' || error === 'close') return
      ElMessage.error(error.message || '删除失败')
    }
  }

  onMounted(async () => {
    const res = await fetchBizDeptOptions()
    deptOptions.value = res.data
    loadList()
  })
  onActivated(loadList)
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .engine-hint {
    margin-bottom: 12px;
  }
</style>
