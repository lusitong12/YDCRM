<template>
  <div class="dynamic-param-pane">
    <div class="table-toolbar">
      <div class="left">
        <ElInput v-model="keyword" placeholder="参数名/参数值" clearable style="width: 200px" />
      </div>
      <ElButton type="primary" @click="openCreate">新增动态参数</ElButton>
    </div>
    <p class="hint"
      >素材正文插入【参数名】后只存引用；在此改参数值，素材库列表与编辑预览同步更新</p
    >
    <ElTable v-loading="loading" :data="filtered" max-height="400" row-key="id">
      <ElTableColumn prop="name" label="参数名" min-width="140" />
      <ElTableColumn prop="value" label="参数值" min-width="160" show-overflow-tooltip />
      <ElTableColumn prop="description" label="说明" min-width="140" show-overflow-tooltip>
        <template #default="{ row }: { row: IntelliSopDynamicParam }">
          {{ row.description || '—' }}
        </template>
      </ElTableColumn>
      <ElTableColumn prop="updatedAt" label="更新" width="140" />
      <ElTableColumn label="操作" width="140" fixed="right">
        <template #default="{ row }: { row: IntelliSopDynamicParam }">
          <ElButton link type="primary" @click="openEdit(row)">编辑</ElButton>
          <ElButton link type="danger" @click="removeRow(row)">删除</ElButton>
        </template>
      </ElTableColumn>
    </ElTable>

    <ElDialog
      v-model="dialogVisible"
      :title="form.id ? '编辑动态参数' : '新增动态参数'"
      width="480px"
      destroy-on-close
      @closed="resetForm"
    >
      <ElForm ref="formRef" :model="form" :rules="rules" label-width="88px">
        <ElFormItem label="参数名" prop="name">
          <ElInput v-model="form.name" maxlength="20" show-word-limit placeholder="如：主策略名" />
        </ElFormItem>
        <ElFormItem label="参数值" prop="value">
          <ElInput v-model="form.value" placeholder="改此值后，素材渲染同步更新" />
        </ElFormItem>
        <ElFormItem label="说明">
          <ElInput v-model="form.description" type="textarea" :rows="2" placeholder="选填" />
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="dialogVisible = false">取消</ElButton>
        <ElButton type="primary" :loading="saving" @click="submit">确定</ElButton>
      </template>
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted, reactive, ref } from 'vue'
  import type { FormInstance, FormRules } from 'element-plus'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import {
    deleteIntelliSopDynamicParam,
    fetchIntelliSopDynamicParams,
    saveIntelliSopDynamicParam
  } from '@/api/intelligent-sop'
  import type { IntelliSopDynamicParam } from '@/types/intelligent-sop'

  defineOptions({ name: 'DynamicParamPane' })

  const emit = defineEmits<{ changed: [] }>()

  const loading = ref(false)
  const saving = ref(false)
  const list = ref<IntelliSopDynamicParam[]>([])
  const keyword = ref('')
  const dialogVisible = ref(false)
  const formRef = ref<FormInstance>()
  const form = reactive({ id: '', name: '', value: '', description: '' })
  const rules: FormRules = {
    name: [{ required: true, message: '请填写参数名', trigger: 'blur' }],
    value: [{ required: true, message: '请填写参数值', trigger: 'blur' }]
  }

  const filtered = computed(() => {
    const kw = keyword.value.trim()
    if (!kw) return list.value
    return list.value.filter(
      (row) =>
        row.name.includes(kw) || row.value.includes(kw) || (row.description || '').includes(kw)
    )
  })

  async function load() {
    loading.value = true
    try {
      const res = await fetchIntelliSopDynamicParams()
      list.value = res.data
    } finally {
      loading.value = false
    }
  }

  function resetForm() {
    form.id = ''
    form.name = ''
    form.value = ''
    form.description = ''
  }

  function openCreate() {
    resetForm()
    dialogVisible.value = true
  }

  function openEdit(row: IntelliSopDynamicParam) {
    form.id = row.id
    form.name = row.name
    form.value = row.value
    form.description = row.description
    dialogVisible.value = true
  }

  async function submit() {
    const ok = await formRef.value?.validate().catch(() => false)
    if (!ok) return
    saving.value = true
    try {
      await saveIntelliSopDynamicParam({
        id: form.id || undefined,
        name: form.name.trim(),
        value: form.value,
        description: form.description
      })
      ElMessage.success('已保存，引用该参数的素材内容将同步更新')
      dialogVisible.value = false
      await load()
      emit('changed')
    } catch (error) {
      ElMessage.error(error instanceof Error ? error.message : '保存失败')
    } finally {
      saving.value = false
    }
  }

  async function removeRow(row: IntelliSopDynamicParam) {
    try {
      await ElMessageBox.confirm(`确定删除参数「${row.name}」？`, '删除动态参数', {
        type: 'warning'
      })
      await deleteIntelliSopDynamicParam(row.id)
      ElMessage.success('已删除')
      await load()
      emit('changed')
    } catch (error) {
      if (error === 'cancel' || error === 'close') return
      ElMessage.error(error instanceof Error ? error.message : '删除失败')
    }
  }

  onMounted(load)
</script>

<style lang="scss" scoped>
  .dynamic-param-pane {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .table-toolbar {
    display: flex;
    gap: 12px;
    align-items: center;
    justify-content: space-between;
  }

  .hint {
    margin: 0;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
</style>
