<template>
  <!-- 引擎配置-客响关键词过滤 -->
  <div class="crm-list-page">
    <KexiangSubTabs active="keyword" />
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="90px">
        <ElFormItem label="关键词查询">
          <ElInput
            v-model="filterForm.keyword"
            clearable
            placeholder="模糊搜索关键词名称"
            style="width: 220px"
          />
        </ElFormItem>
        <ElFormItem label="适用部门">
          <ElSelect
            v-model="filterForm.deptIds"
            multiple
            collapse-tags
            clearable
            style="width: 240px"
            @change="onFilterDeptChange"
          >
            <ElOption
              v-for="d in deptOptions"
              :key="d.id"
              :label="d.name"
              :value="d.id"
              :disabled="isFilterDeptDisabled(d.id)"
            />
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
        <ElButton type="danger" @click="handleBatchDelete">删除</ElButton>
      </div>
      <div class="table-container">
        <ElTable
          v-loading="loading"
          :data="tableData"
          height="100%"
          @selection-change="(rows: KexiangKeywordItem[]) => (selection = rows)"
        >
          <ElTableColumn type="selection" width="48" />
          <ElTableColumn type="index" label="序号" width="70" :index="indexMethod" />
          <ElTableColumn prop="keyword" label="关键词名称" min-width="140" show-overflow-tooltip />
          <ElTableColumn label="匹配规则" width="120">
            <template #default="{ row }">
              {{ MATCH_RULE_LABEL[row.matchRule as keyof typeof MATCH_RULE_LABEL] }}
            </template>
          </ElTableColumn>
          <ElTableColumn prop="deptNames" label="适用部门" min-width="200" show-overflow-tooltip>
            <template #default="{ row }">
              <ElTooltip :content="row.deptNames.join('、')" placement="top">
                <span>{{ row.deptNames.join('、') }}</span>
              </ElTooltip>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="updateBy" label="最后修改人" width="110" />
          <ElTableColumn prop="updateTime" label="最后修改时间" width="170" />
          <ElTableColumn label="操作" fixed="right" width="140">
            <template #default="{ row }">
              <ElButton link type="primary" @click="openDialog(row)">编辑</ElButton>
              <ElButton link type="danger" @click="handleDeleteOne(row)">删除</ElButton>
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
      v-model="dialogVisible"
      :title="form.id ? '编辑关键词' : '新增关键词'"
      width="560px"
      destroy-on-close
      @closed="resetForm"
    >
      <ElAlert
        class="dialog-tip"
        type="info"
        :closable="false"
        show-icon
        title="命中说明"
        description="客户消息去除表情与标点后，若命中本规则，则不计入客响统计，且不进入超时提醒池。"
      />
      <ElForm ref="formRef" :model="form" :rules="rules" label-width="100px">
        <ElFormItem label="关键词名称" prop="keyword">
          <ElInput
            v-model="form.keyword"
            maxlength="50"
            show-word-limit
            placeholder="如：好的、感谢"
          />
          <div class="field-tip">必填，最多 50 个字符；同一适用部门下关键词名称不可重复。</div>
        </ElFormItem>
        <ElFormItem label="匹配规则" prop="matchRule">
          <ElRadioGroup v-model="form.matchRule">
            <ElRadio value="exact">完全匹配</ElRadio>
            <ElRadio value="contains">包含匹配</ElRadio>
          </ElRadioGroup>
          <div class="field-tip">
            完全匹配：去除首尾空格后与关键词完全相同才命中。<br />
            包含匹配：消息内容中包含该关键词即命中。
          </div>
        </ElFormItem>
        <ElFormItem label="适用部门" prop="deptIds">
          <ElSelect
            v-model="form.deptIds"
            multiple
            filterable
            style="width: 100%"
            @change="onFormDeptChange"
          >
            <ElOption
              v-for="d in deptOptions"
              :key="d.id"
              :label="d.name"
              :value="d.id"
              :disabled="isFormDeptDisabled(d.id)"
            />
          </ElSelect>
          <div class="field-tip">多选，仅可选权限范围内的部门；父子部门不可同时选中。</div>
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
  import { Plus, Search } from '@element-plus/icons-vue'
  import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
  import { onMounted, reactive, ref } from 'vue'
  import {
    batchDeleteKexiangKeyword,
    fetchKexiangKeywordList,
    saveKexiangKeyword
  } from '@/api/kexiang-keyword'
  import { fetchBizDeptOptions } from '@/api/sales-intent'
  import {
    MATCH_RULE_LABEL,
    type KexiangKeywordItem,
    type KeywordMatchRule
  } from '@/types/kexiang-keyword'
  import KexiangSubTabs from '../kexiang-alert/KexiangSubTabs.vue'

  defineOptions({ name: 'EngineConfigKexiangKeyword' })

  const loading = ref(false)
  const saving = ref(false)
  const dialogVisible = ref(false)
  const tableData = ref<KexiangKeywordItem[]>([])
  const selection = ref<KexiangKeywordItem[]>([])
  const deptOptions = ref<Array<{ id: string; name: string }>>([])
  const formRef = ref<FormInstance>()
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive({ keyword: '', deptIds: [] as string[] })
  const form = reactive({
    id: 0,
    keyword: '',
    matchRule: 'exact' as KeywordMatchRule,
    deptIds: [] as string[]
  })
  const rules: FormRules = {
    keyword: [{ required: true, message: '请填写关键词名称', trigger: 'blur' }],
    matchRule: [{ required: true, message: '请选择匹配规则', trigger: 'change' }],
    deptIds: [{ required: true, type: 'array', message: '请选择适用部门', trigger: 'change' }]
  }

  function indexMethod(index: number) {
    return (pagination.page - 1) * pagination.pageSize + index + 1
  }

  function isChildDept(parentName: string, childName: string) {
    return childName.startsWith(`${parentName}-`)
  }

  function isDeptDisabled(selectedIds: string[], deptId: string) {
    const current = deptOptions.value.find((d) => d.id === deptId)
    if (!current) return false
    return selectedIds.some((id) => {
      if (id === deptId) return false
      const parent = deptOptions.value.find((d) => d.id === id)
      return parent ? isChildDept(parent.name, current.name) : false
    })
  }

  function cleanDeptIds(ids: string[]) {
    const selected = deptOptions.value.filter((d) => ids.includes(d.id))
    return selected
      .filter((d) => !selected.some((p) => p.id !== d.id && isChildDept(p.name, d.name)))
      .map((d) => d.id)
  }

  function isFilterDeptDisabled(deptId: string) {
    return isDeptDisabled(filterForm.deptIds, deptId)
  }

  function onFilterDeptChange(ids: string[]) {
    filterForm.deptIds = cleanDeptIds(ids)
  }

  function isFormDeptDisabled(deptId: string) {
    return isDeptDisabled(form.deptIds, deptId)
  }

  function onFormDeptChange(ids: string[]) {
    form.deptIds = cleanDeptIds(ids)
  }

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchKexiangKeywordList({
        page: pagination.page,
        pageSize: pagination.pageSize,
        keyword: filterForm.keyword || undefined,
        deptIds: filterForm.deptIds.length ? filterForm.deptIds : undefined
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
    filterForm.keyword = ''
    filterForm.deptIds = []
    handleSearch()
  }

  function resetForm() {
    form.id = 0
    form.keyword = ''
    form.matchRule = 'exact'
    form.deptIds = []
    formRef.value?.clearValidate()
  }

  function openDialog(row?: KexiangKeywordItem) {
    if (row) {
      form.id = row.id
      form.keyword = row.keyword
      form.matchRule = row.matchRule
      form.deptIds = [...row.deptIds]
    } else {
      resetForm()
    }
    dialogVisible.value = true
  }

  async function handleSave() {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return
    saving.value = true
    try {
      await saveKexiangKeyword({
        id: form.id || undefined,
        keyword: form.keyword.trim(),
        matchRule: form.matchRule,
        deptIds: form.deptIds
      })
      ElMessage.success('保存成功')
      dialogVisible.value = false
      loadList()
    } catch (error: any) {
      ElMessage.error(error.message || '保存失败')
    } finally {
      saving.value = false
    }
  }

  async function doDelete(ids: number[]) {
    await ElMessageBox.confirm('确定要删除选中关键词吗？删除后无法恢复', '删除确认', {
      type: 'warning'
    })
    await batchDeleteKexiangKeyword(ids)
    ElMessage.success('删除成功')
    loadList()
  }

  async function handleBatchDelete() {
    if (!selection.value.length) {
      ElMessage.warning('请先勾选要删除的关键词')
      return
    }
    try {
      await doDelete(selection.value.map((i) => i.id))
    } catch (error: any) {
      if (error === 'cancel' || error === 'close') return
      ElMessage.error(error.message || '删除失败')
    }
  }

  async function handleDeleteOne(row: KexiangKeywordItem) {
    try {
      await doDelete([row.id])
    } catch (error: any) {
      if (error === 'cancel' || error === 'close') return
      ElMessage.error(error.message || '删除失败')
    }
  }

  onMounted(async () => {
    try {
      const res = await fetchBizDeptOptions()
      deptOptions.value = res.data
    } catch (error: any) {
      ElMessage.error(error.message || '部门加载失败')
    }
    loadList()
  })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .dialog-tip {
    margin-bottom: 16px;
  }

  .field-tip {
    margin-top: 6px;
    width: 100%;
    line-height: 1.5;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
</style>
