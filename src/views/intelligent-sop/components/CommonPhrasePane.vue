<template>
  <div class="common-phrase-pane">
    <div class="table-toolbar">
      <div class="left">
        <ElInput v-model="titleSearch" placeholder="文案标题" clearable style="width: 200px" />
        <ElButton :disabled="!selectedIds.length" @click="batchStatus('enabled')"
          >批量启用</ElButton
        >
        <ElButton :disabled="!selectedIds.length" @click="batchStatus('disabled')"
          >批量禁用</ElButton
        >
      </div>
      <ElButton type="primary" @click="openCreate">新增动态文案</ElButton>
    </div>

    <ElTable
      v-loading="loading"
      :data="filtered"
      max-height="400"
      row-key="id"
      @selection-change="onSelectionChange"
    >
      <ElTableColumn type="selection" width="44" />
      <ElTableColumn prop="title" label="文案标题" min-width="140" show-overflow-tooltip />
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
      <ElTableColumn
        prop="updatedBy"
        label="更新人（所在部门）"
        min-width="140"
        show-overflow-tooltip
      />
      <ElTableColumn prop="updatedAt" label="更新时间" width="140" />
      <ElTableColumn label="操作" width="160" fixed="right">
        <template #default="{ row }">
          <ElButton link type="primary" @click="openEdit(row)">编辑</ElButton>
          <ElButton link type="danger" @click="removeRow(row)">删除</ElButton>
        </template>
      </ElTableColumn>
    </ElTable>

    <ElDialog v-model="dialogVisible" :title="dialogTitle" width="640px" destroy-on-close>
      <ElForm label-width="96px">
        <ElFormItem label="文案标题" required>
          <ElInput v-model="editing.title" maxlength="40" show-word-limit />
        </ElFormItem>
        <ElFormItem label="状态">
          <ElRadioGroup v-model="editing.status">
            <ElRadio value="enabled">启用</ElRadio>
            <ElRadio value="disabled">禁用</ElRadio>
          </ElRadioGroup>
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
    saveIntelliSopCommonPhrase
  } from '@/api/intelligent-sop'
  import { MATERIAL_ENABLE_LABEL, type IntelliSopCommonPhrase } from '@/types/intelligent-sop'
  import TextInsertToolbar from './TextInsertToolbar.vue'

  defineOptions({ name: 'CommonPhrasePane' })

  const emit = defineEmits<{ changed: [] }>()

  const loading = ref(false)
  const saving = ref(false)
  const list = ref<IntelliSopCommonPhrase[]>([])
  const titleSearch = ref('')
  const selectedIds = ref<string[]>([])
  const dialogVisible = ref(false)
  const dialogMode = ref<'create' | 'edit'>('create')
  const contentInputRef = ref<InputInstance>()

  const editing = reactive<IntelliSopCommonPhrase>({
    id: '',
    title: '',
    content: '',
    status: 'enabled',
    updatedBy: '',
    updatedAt: ''
  })

  const dialogTitle = computed(() =>
    dialogMode.value === 'create' ? '新增动态文案' : '编辑动态文案'
  )

  const filtered = computed(() => {
    const kw = titleSearch.value.trim()
    if (!kw) return list.value
    return list.value.filter((row) => row.title.includes(kw))
  })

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
      updatedBy: '',
      updatedAt: ''
    })
  }

  function openCreate() {
    dialogMode.value = 'create'
    resetEditing()
    dialogVisible.value = true
  }

  function openEdit(row: IntelliSopCommonPhrase) {
    dialogMode.value = 'edit'
    Object.assign(editing, row)
    dialogVisible.value = true
  }

  async function save() {
    if (!editing.title.trim()) {
      ElMessage.warning('请填写文案标题')
      return
    }
    if (!editing.content.trim()) {
      ElMessage.warning('请填写文案正文')
      return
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
    try {
      await ElMessageBox.confirm(`确定删除「${row.title}」？`, '删除动态文案')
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
    await batchIntelliSopCommonPhraseStatus(selectedIds.value, status)
    ElMessage.success(status === 'enabled' ? '已批量启用' : '已批量禁用')
    selectedIds.value = []
    await load()
    emit('changed')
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
</style>
