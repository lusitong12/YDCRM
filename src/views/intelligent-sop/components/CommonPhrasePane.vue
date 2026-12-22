<template>
  <div class="common-phrase-pane">
    <div class="table-toolbar">
      <div class="left">
        <ElInput v-model="titleSearch" placeholder="文案标题" clearable style="width: 200px" />
        <ElSelect
          v-model="deptFilter"
          multiple
          collapse-tags
          collapse-tags-tooltip
          clearable
          filterable
          placeholder="适用部门"
          style="width: 200px"
        >
          <ElOption v-for="d in deptFilterOptions" :key="d.id" :label="d.label" :value="d.id" />
        </ElSelect>
        <ElSelect v-model="statusFilter" clearable placeholder="状态" style="width: 110px">
          <ElOption label="启用" value="enabled" />
          <ElOption label="禁用" value="disabled" />
        </ElSelect>
        <ElButton :disabled="!selectedIds.length" @click="batchStatus('enabled')"
          >批量启用</ElButton
        >
        <ElButton :disabled="!selectedIds.length" @click="batchStatus('disabled')"
          >批量禁用</ElButton
        >
        <ElButton type="primary" @click="query">查询</ElButton>
        <ElButton @click="resetFilters">重置</ElButton>
      </div>
      <ElButton type="primary" @click="openCreate">新增</ElButton>
    </div>

    <ElTable
      v-loading="loading"
      :data="pagedFiltered"
      max-height="400"
      row-key="id"
      @selection-change="onSelectionChange"
    >
      <ElTableColumn type="selection" width="44" />
      <ElTableColumn prop="title" label="文案标题" min-width="140" show-overflow-tooltip />
      <ElTableColumn prop="deptNames" label="适用部门" min-width="160" show-overflow-tooltip />
      <ElTableColumn label="正文摘要" min-width="220" show-overflow-tooltip>
        <template #default="{ row }">{{ preview(row.content) }}</template>
      </ElTableColumn>
      <ElTableColumn label="状态" width="72">
        <template #default="{ row }: { row: IntelliSopCommonPhrase }">
          <ElTag :type="row.status === 'enabled' ? 'success' : 'info'" size="small">
            {{ MATERIAL_ENABLE_LABEL[row.status] }}
          </ElTag>
        </template>
      </ElTableColumn>
      <ElTableColumn prop="updatedBy" label="更新人" width="88" show-overflow-tooltip />
      <ElTableColumn prop="updatedDept" label="更新部门" min-width="120" show-overflow-tooltip />
      <ElTableColumn prop="updatedAt" label="更新时间" width="140" />
      <ElTableColumn label="操作" width="160" fixed="right" class-name="op-col-nowrap">
        <template #default="{ row }">
          <ElButton link type="primary" @click="openEdit(row)">编辑</ElButton>
          <ElButton link type="danger" @click="removeRow(row)">删除</ElButton>
        </template>
      </ElTableColumn>
    </ElTable>

    <div class="pagination-container">
      <ElPagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="onSizeChange"
      />
    </div>

    <ElDialog v-model="dialogVisible" :title="dialogTitle" width="640px" destroy-on-close>
      <ElAlert
        v-if="dialogMode === 'edit' && refCount > 0"
        type="warning"
        :closable="false"
        show-icon
        class="ref-alert"
        :title="`目前有 ${refCount} 个素材引用本动态文案，编辑后引用该文案的素材将全部同步变更`"
      />
      <ElForm label-width="96px">
        <ElFormItem label="文案标题" required>
          <ElInput v-model="editing.title" maxlength="40" show-word-limit />
        </ElFormItem>
        <ElFormItem label="适用部门" required>
          <DeptTreePicker
            v-model="editing.deptIds"
            class="dept-field"
            :data="deptTree"
            value-field="id"
            coverage-mode
            show-self-node
            placeholder="请选择适用部门（选上级含下级，新增下级自动纳入）"
          />
        </ElFormItem>
        <ElFormItem label="正文" required>
          <TextInsertToolbar
            v-model="editing.content"
            :get-textarea="getContentTextarea"
            :enable-phrase="false"
          />
          <ElInput
            ref="contentInputRef"
            v-model="editing.content"
            type="textarea"
            :rows="8"
            maxlength="2000"
            show-word-limit
            placeholder="支持插入用户昵称、表情；素材引用时按本标题动态取正文"
          />
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="dialogVisible = false">取消</ElButton>
        <ElButton type="primary" :loading="saving" @click="save">保存</ElButton>
      </template>
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted, reactive, ref } from 'vue'
  import { ElMessage, ElMessageBox, type InputInstance } from 'element-plus'
  import {
    batchIntelliSopCommonPhraseStatus,
    deleteIntelliSopCommonPhrase,
    fetchIntelliSopCommonPhrases,
    listIntelliSopPhraseRefMaterials,
    saveIntelliSopCommonPhrase
  } from '@/api/intelligent-sop'
  import { MATERIAL_ENABLE_LABEL, type IntelliSopCommonPhrase } from '@/types/intelligent-sop'
  import {
    deptCoverageIntersects,
    INTELLI_SOP_DEPT_TREE
  } from '@/constants/intelligent-sop-dept-tree'
  import { useClientPagination } from '@/views/intelligent-sop/composables/use-client-pagination'
  import DeptTreePicker from '@/views/mini-program-ops/components/DeptTreePicker.vue'
  import TextInsertToolbar from './TextInsertToolbar.vue'

  defineOptions({ name: 'CommonPhrasePane' })

  const emit = defineEmits<{ changed: [] }>()

  const loading = ref(false)
  const saving = ref(false)
  const list = ref<IntelliSopCommonPhrase[]>([])
  const titleSearch = ref('')
  const deptFilter = ref<string[]>([])
  const statusFilter = ref<'' | IntelliSopCommonPhrase['status']>('')
  /** 已生效的筛选项：点击「查询」后才写入 */
  const appliedTitle = ref('')
  const appliedDept = ref<string[]>([])
  const appliedStatus = ref<'' | IntelliSopCommonPhrase['status']>('')
  const selectedIds = ref<string[]>([])
  const dialogVisible = ref(false)
  const dialogMode = ref<'create' | 'edit'>('create')
  const contentInputRef = ref<InputInstance>()
  /** 当前编辑文案被素材引用的数量 */
  const refCount = ref(0)

  const deptTree = INTELLI_SOP_DEPT_TREE

  /** 适用部门下拉项（树拍平） */
  const deptFilterOptions = computed(() => {
    const opts: { id: string; label: string }[] = []
    const walk = (nodes: typeof deptTree) => {
      nodes.forEach((n) => {
        opts.push({ id: String(n.id), label: n.label })
        if (n.children?.length) walk(n.children)
      })
    }
    walk(deptTree)
    return opts
  })

  const editing = reactive<IntelliSopCommonPhrase>({
    id: '',
    title: '',
    content: '',
    status: 'enabled',
    deptIds: [],
    updatedBy: '',
    updatedDept: '',
    updatedAt: ''
  })

  const dialogTitle = computed(() =>
    dialogMode.value === 'create' ? '新增动态文案' : '编辑动态文案'
  )

  const filtered = computed(() => {
    let rows = list.value
    const kw = appliedTitle.value.trim()
    if (kw) rows = rows.filter((row) => row.title.includes(kw))
    if (appliedDept.value.length) {
      rows = rows.filter((row) => deptCoverageIntersects(row.deptIds, appliedDept.value))
    }
    if (appliedStatus.value) {
      rows = rows.filter((row) => row.status === appliedStatus.value)
    }
    return rows
  })

  const {
    page,
    pageSize,
    total,
    pagedList: pagedFiltered,
    onSizeChange
  } = useClientPagination(filtered)

  /** 点击「查询」：将当前输入写入生效筛选 */
  function query() {
    appliedTitle.value = titleSearch.value
    appliedDept.value = [...deptFilter.value]
    appliedStatus.value = statusFilter.value
  }

  /** 点击「重置」：清空输入并同步清空生效筛选 */
  function resetFilters() {
    titleSearch.value = ''
    deptFilter.value = []
    statusFilter.value = ''
    appliedTitle.value = ''
    appliedDept.value = []
    appliedStatus.value = ''
  }

  function preview(content: string) {
    const text = content.replace(/\s+/g, ' ').trim()
    return text.length > 48 ? `${text.slice(0, 48)}…` : text
  }

  function getContentTextarea() {
    return contentInputRef.value?.textarea ?? null
  }

  function onSelectionChange(rows: IntelliSopCommonPhrase[]) {
    selectedIds.value = rows.map((row) => row.id)
  }

  async function load() {
    loading.value = true
    try {
      const res = await fetchIntelliSopCommonPhrases()
      list.value = res.data
    } finally {
      loading.value = false
    }
  }

  function resetEditing() {
    Object.assign(editing, {
      id: '',
      title: '',
      content: '',
      status: 'enabled',
      deptIds: [],
      updatedBy: '',
      updatedDept: '',
      updatedAt: ''
    })
  }

  function openCreate() {
    dialogMode.value = 'create'
    resetEditing()
    editing.deptIds = ['dept-biz1']
    refCount.value = 0
    dialogVisible.value = true
  }

  function openEdit(row: IntelliSopCommonPhrase) {
    dialogMode.value = 'edit'
    Object.assign(editing, row, { deptIds: [...(row.deptIds || [])] })
    dialogVisible.value = true
    void loadRefCount(row.title)
  }

  /** 读取引用该动态文案的素材数（编辑弹窗提示用） */
  async function loadRefCount(title: string) {
    try {
      const res = await listIntelliSopPhraseRefMaterials(title)
      refCount.value = res.data.length
    } catch {
      refCount.value = 0
    }
  }

  /** 禁用前的引用守卫：有素材引用则阻断 */
  async function guardBeforeDisable(rows: IntelliSopCommonPhrase[]) {
    for (const row of rows) {
      const res = await listIntelliSopPhraseRefMaterials(row.title)
      if (res.data.length) {
        ElMessage.warning(`包含已被 文本话术素材引用的动态文案，无法禁用`)
        return false
      }
    }
    return true
  }

  async function save() {
    if (!editing.title.trim()) {
      ElMessage.warning('请填写文案标题')
      return
    }
    if (!editing.deptIds?.length) {
      ElMessage.warning('请选择适用部门')
      return
    }
    if (!editing.content.trim()) {
      ElMessage.warning('请填写文案正文')
      return
    }
    // 编辑态且已被素材引用：保存前二次确认
    if (dialogMode.value === 'edit' && refCount.value > 0) {
      try {
        await ElMessageBox.confirm(
          `有 ${refCount.value} 个素材引用该动态文案，编辑后会同步更新，确认是否保存？`,
          '保存动态文案',
          { confirmButtonText: '确认保存', cancelButtonText: '取消', type: 'warning' }
        )
      } catch {
        return
      }
    }
    saving.value = true
    try {
      await saveIntelliSopCommonPhrase({ ...editing })
      ElMessage.success('已保存，引用该文案的素材预览将同步更新')
      dialogVisible.value = false
      await load()
      emit('changed')
    } catch (error) {
      ElMessage.error(error instanceof Error ? error.message : '保存失败')
    } finally {
      saving.value = false
    }
  }

  async function removeRow(row: IntelliSopCommonPhrase) {
    const res = await listIntelliSopPhraseRefMaterials(row.title)
    if (res.data.length) {
      ElMessage.warning(`动态文案「${row.title}」已被 ${res.data.length} 个素材引用，无法删除`)
      return
    }
    try {
      await ElMessageBox.confirm(`确定删除该动态文案吗？`, '删除动态文案')
      await deleteIntelliSopCommonPhrase(row.id)
      ElMessage.success('已删除')
      await load()
      emit('changed')
    } catch (error) {
      if (error === 'cancel' || error === 'close') return
      ElMessage.error(error instanceof Error ? error.message : '删除失败')
    }
  }

  async function batchStatus(status: IntelliSopCommonPhrase['status']) {
    if (status === 'disabled') {
      const targets = list.value.filter((row) => selectedIds.value.includes(row.id))
      if (!(await guardBeforeDisable(targets))) return
    }
    const enable = status === 'enabled'
    try {
      await ElMessageBox.confirm(
        enable ? '确认批量启用所选动态文案吗？' : '确认批量禁用所选动态文案吗？',
        enable ? '批量启用' : '批量禁用',
        { confirmButtonText: '确认', cancelButtonText: '取消', type: 'warning' }
      )
    } catch {
      return
    }
    try {
      await batchIntelliSopCommonPhraseStatus(selectedIds.value, status)
      ElMessage.success(enable ? '已批量启用' : '已批量禁用')
      selectedIds.value = []
      await load()
      emit('changed')
    } catch (error) {
      ElMessage.error(error instanceof Error ? error.message : '操作失败')
    }
  }

  onMounted(load)
</script>

<style lang="scss" scoped>
  .table-toolbar {
    display: flex;
    gap: 12px;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;

    .left {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }
  }

  .pagination-container {
    display: flex;
    justify-content: flex-end;
    margin-top: 16px;
  }

  .dept-field {
    width: 100%;
  }

  .ref-alert {
    margin-bottom: 12px;
  }
</style>
