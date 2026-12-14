<template>
  <!-- 引擎管理-字段引擎-母版页面 -->
  <div class="crm-list-page">
    <FieldEngineTabs active="master" />

    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="80px">
        <ElFormItem label="页面母版">
          <ElInput v-model="filterForm.name" clearable placeholder="名称查询" style="width: 220px" />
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
          <ElTableColumn prop="name" label="页面母版" min-width="220" />
          <ElTableColumn prop="createTime" label="创建时间" width="180" />
          <ElTableColumn label="字段数" width="100" align="center">
            <template #default="{ row }">{{ row.fields?.length || 0 }}</template>
          </ElTableColumn>
          <ElTableColumn label="操作" fixed="right" width="120">
            <template #default="{ row }">
              <ElButton link type="primary" @click="openSetting(row)">设置</ElButton>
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

    <FieldSettingDialog
      v-model:visible="settingVisible"
      title="母版字段设置"
      :fields="settingFields"
      :saving="settingSaving"
      @save="handleSettingSave"
    />
  </div>
</template>

<script setup lang="ts">
  import { Search } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { onMounted, reactive, ref } from 'vue'
  import { fetchMasterDetail, fetchMasterList, saveMasterFields } from '@/api/field-engine'
  import type { FieldSetting, MasterPage } from '@/types/field-engine'
  import FieldEngineTabs from './FieldEngineTabs.vue'
  import FieldSettingDialog from './FieldSettingDialog.vue'

  defineOptions({ name: 'EngineMgmtFieldMaster' })

  const loading = ref(false)
  const settingVisible = ref(false)
  const settingSaving = ref(false)
  const settingId = ref(0)
  const settingFields = ref<FieldSetting[]>([])
  const tableData = ref<MasterPage[]>([])
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive({ name: '' })

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchMasterList({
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

  async function openSetting(row: MasterPage) {
    try {
      const res = await fetchMasterDetail(row.id)
      settingId.value = row.id
      settingFields.value = res.data.fields
      settingVisible.value = true
    } catch (error: any) {
      ElMessage.error(error.message || '加载字段失败')
    }
  }

  async function handleSettingSave(fields: FieldSetting[]) {
    settingSaving.value = true
    try {
      await saveMasterFields({ id: settingId.value, fields })
      ElMessage.success('保存成功')
      settingVisible.value = false
      loadList()
    } catch (error: any) {
      ElMessage.error(error.message || '保存失败')
    } finally {
      settingSaving.value = false
    }
  }

  onMounted(() => {
    loadList()
  })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';
</style>
