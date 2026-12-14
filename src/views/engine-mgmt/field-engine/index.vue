<template>
  <!-- 引擎管理-字段引擎-页面管理 -->
  <div class="crm-list-page">
    <FieldEngineTabs active="page" />

    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="80px">
        <ElFormItem label="页面名称">
          <ElInput v-model="filterForm.name" clearable placeholder="模糊搜索" style="width: 180px" />
        </ElFormItem>
        <ElFormItem label="页面母版">
          <ElSelect v-model="filterForm.masterId" clearable placeholder="全部" style="width: 200px">
            <ElOption v-for="m in masterOptions" :key="m.id" :label="m.name" :value="m.id" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="使用部门">
          <ElSelect v-model="filterForm.deptId" clearable placeholder="全部" style="width: 220px">
            <ElOption v-for="d in deptOptions" :key="d.id" :label="d.name" :value="d.id" />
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
        <ElButton type="primary" :icon="Plus" @click="openCreate">新增</ElButton>
      </div>
      <div class="table-container">
        <ElTable v-loading="loading" :data="tableData" height="100%">
          <ElTableColumn prop="name" label="页面名称" min-width="160" />
          <ElTableColumn prop="masterName" label="页面母版" min-width="160" />
          <ElTableColumn prop="deptNames" label="使用部门" min-width="220" show-overflow-tooltip>
            <template #default="{ row }">
              {{ row.deptNames?.length ? row.deptNames.join('、') : '—' }}
            </template>
          </ElTableColumn>
          <ElTableColumn prop="creator" label="创建人" width="110" />
          <ElTableColumn prop="createTime" label="创建时间" width="170" />
          <ElTableColumn label="操作" fixed="right" width="220">
            <template #default="{ row }">
              <ElButton link type="primary" @click="openSetting(row, false)">设置</ElButton>
              <ElButton link type="primary" @click="openSetting(row, true)">查看</ElButton>
              <ElButton link type="danger" @click="handleDelete(row)">删除</ElButton>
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

    <ElDialog v-model="createVisible" title="新增页面" width="520px" destroy-on-close>
      <ElForm ref="createFormRef" :model="createForm" :rules="createRules" label-width="100px">
        <ElFormItem label="页面名称" prop="name">
          <ElInput v-model="createForm.name" maxlength="100" show-word-limit placeholder="必填，不可重复" />
        </ElFormItem>
        <ElFormItem label="页面母版" prop="masterId">
          <ElSelect v-model="createForm.masterId" filterable style="width: 100%" placeholder="请选择母版">
            <ElOption v-for="m in masterOptions" :key="m.id" :label="m.name" :value="m.id" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="适用部门" prop="deptIds">
          <ElSelect
            v-model="createForm.deptIds"
            multiple
            filterable
            collapse-tags
            style="width: 100%"
            placeholder="可多选"
          >
            <ElOption v-for="d in deptOptions" :key="d.id" :label="d.name" :value="d.id" />
          </ElSelect>
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="createVisible = false">取消</ElButton>
        <ElButton type="primary" :loading="creating" @click="handleCreate">保存</ElButton>
      </template>
    </ElDialog>

    <FieldSettingDialog
      v-model:visible="settingVisible"
      :title="settingReadonly ? '查看字段' : '字段设置'"
      :fields="settingFields"
      :readonly="settingReadonly"
      :saving="settingSaving"
      @save="handleSettingSave"
    />
  </div>
</template>

<script setup lang="ts">
  import { Plus, Search } from '@element-plus/icons-vue'
  import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
  import { onMounted, reactive, ref } from 'vue'
  import {
    createPageInstance,
    deletePageInstance,
    fetchMasterOptions,
    fetchPageDetail,
    fetchPageList,
    savePageFields
  } from '@/api/field-engine'
  import { fetchBizDeptOptions } from '@/api/sales-intent'
  import type { FieldSetting, PageInstance } from '@/types/field-engine'
  import FieldEngineTabs from './FieldEngineTabs.vue'
  import FieldSettingDialog from './FieldSettingDialog.vue'

  defineOptions({ name: 'EngineMgmtFieldEngine' })

  const loading = ref(false)
  const creating = ref(false)
  const createVisible = ref(false)
  const settingVisible = ref(false)
  const settingReadonly = ref(false)
  const settingSaving = ref(false)
  const settingId = ref(0)
  const settingFields = ref<FieldSetting[]>([])
  const tableData = ref<PageInstance[]>([])
  const masterOptions = ref<Array<{ id: number; name: string }>>([])
  const deptOptions = ref<Array<{ id: string; name: string }>>([])
  const createFormRef = ref<FormInstance>()
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive({ name: '', masterId: undefined as number | undefined, deptId: '' })
  const createForm = reactive({ name: '', masterId: undefined as number | undefined, deptIds: [] as string[] })
  const createRules: FormRules = {
    name: [
      { required: true, message: '请填写页面名称', trigger: 'blur' },
      { max: 100, message: '页面名称不能超过100字符', trigger: 'blur' }
    ],
    masterId: [{ required: true, message: '请选择页面母版', trigger: 'change' }]
  }

  async function loadOptions() {
    const [masterRes, deptRes] = await Promise.all([fetchMasterOptions(), fetchBizDeptOptions()])
    masterOptions.value = masterRes.data
    deptOptions.value = deptRes.data
  }

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchPageList({
        page: pagination.page,
        pageSize: pagination.pageSize,
        name: filterForm.name || undefined,
        masterId: filterForm.masterId,
        deptId: filterForm.deptId || undefined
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
    filterForm.masterId = undefined
    filterForm.deptId = ''
    handleSearch()
  }

  function openCreate() {
    createForm.name = ''
    createForm.masterId = undefined
    createForm.deptIds = []
    createVisible.value = true
  }

  async function handleCreate() {
    const valid = await createFormRef.value?.validate().catch(() => false)
    if (!valid) return
    if (!createForm.masterId) return
    creating.value = true
    try {
      await createPageInstance({
        name: createForm.name.trim(),
        masterId: createForm.masterId,
        deptIds: [...createForm.deptIds]
      })
      ElMessage.success('新增成功')
      createVisible.value = false
      loadList()
    } catch (error: any) {
      ElMessage.error(error.message || '新增失败')
    } finally {
      creating.value = false
    }
  }

  async function openSetting(row: PageInstance, readonly: boolean) {
    try {
      const res = await fetchPageDetail(row.id)
      settingId.value = row.id
      settingFields.value = res.data.fields
      settingReadonly.value = readonly
      settingVisible.value = true
    } catch (error: any) {
      ElMessage.error(error.message || '加载字段失败')
    }
  }

  async function handleSettingSave(fields: FieldSetting[]) {
    settingSaving.value = true
    try {
      await savePageFields({ id: settingId.value, fields })
      ElMessage.success('保存成功')
      settingVisible.value = false
      loadList()
    } catch (error: any) {
      ElMessage.error(error.message || '保存失败')
    } finally {
      settingSaving.value = false
    }
  }

  async function handleDelete(row: PageInstance) {
    try {
      await ElMessageBox.confirm(`确定删除页面「${row.name}」？`, '删除确认', { type: 'warning' })
      await deletePageInstance(row.id)
      ElMessage.success('删除成功')
      loadList()
    } catch (error: any) {
      if (error === 'cancel' || error === 'close') return
      ElMessage.error(error.message || '删除失败')
    }
  }

  onMounted(async () => {
    try {
      await loadOptions()
    } catch (error: any) {
      ElMessage.error(error.message || '选项加载失败')
    }
    loadList()
  })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';
</style>
