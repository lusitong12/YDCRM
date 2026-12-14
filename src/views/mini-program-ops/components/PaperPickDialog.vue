<!-- 策略表单 · 选择 CRM 组卷（列表 + 预览 + 确定） -->
<template>
  <ElDialog
    :model-value="modelValue"
    title="选择组卷"
    width="760px"
    destroy-on-close
    @update:model-value="emit('update:modelValue', $event)"
  >
    <ElForm :model="query" class="filter-row" inline @submit.prevent>
      <ElFormItem label="问卷名称">
        <ElInput v-model="query.name" clearable placeholder="名称" style="width: 200px" />
      </ElFormItem>
      <ElFormItem>
        <ElButton type="primary" @click="loadList">查询</ElButton>
      </ElFormItem>
    </ElForm>
    <ElTable v-loading="loading" :data="list" height="360" highlight-current-row @row-click="onRowClick">
      <ElTableColumn type="index" width="50" />
      <ElTableColumn prop="name" label="问卷名称" min-width="160" show-overflow-tooltip />
      <ElTableColumn label="题量" width="70" align="center">
        <template #default="{ row }">{{ row.questionIds?.length || 0 }}</template>
      </ElTableColumn>
      <ElTableColumn prop="description" label="说明" min-width="160" show-overflow-tooltip />
      <ElTableColumn label="操作" width="140" fixed="right">
        <template #default="{ row }">
          <ElButton link type="primary" @click.stop="openPreview(row.id)">预览</ElButton>
          <ElButton link type="primary" @click.stop="selectRow(row)">选择</ElButton>
        </template>
      </ElTableColumn>
    </ElTable>
    <template #footer>
      <ElButton @click="emit('update:modelValue', false)">取消</ElButton>
      <ElButton type="primary" :disabled="!picked" @click="confirmPick">确定</ElButton>
    </template>
    <PaperPreviewDialog v-model="previewOpen" :paper-id="previewPaperId" title="问卷预览" />
  </ElDialog>
</template>

<script setup lang="ts">
  import { reactive, ref, watch } from 'vue'
  import { ElMessage } from 'element-plus'
  import { fetchPaperList } from '@/api/mini-program-ops'
  import type { TeachingPaper } from '@/types/mini-program-ops'
  import PaperPreviewDialog from './PaperPreviewDialog.vue'

  const props = defineProps<{ modelValue: boolean }>()
  const emit = defineEmits<{
    'update:modelValue': [boolean]
    picked: [TeachingPaper]
  }>()

  const loading = ref(false)
  const list = ref<TeachingPaper[]>([])
  const picked = ref<TeachingPaper | null>(null)
  const previewOpen = ref(false)
  const previewPaperId = ref<number>()
  const query = reactive({ name: '', page: 1, pageSize: 50, status: 'enabled' as const })

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchPaperList(query)
      list.value = res.data.records.filter((p) => p.status === 'enabled')
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '加载失败')
    } finally {
      loading.value = false
    }
  }

  function onRowClick(row: TeachingPaper) {
    picked.value = row
  }

  function selectRow(row: TeachingPaper) {
    picked.value = row
    confirmPick()
  }

  function openPreview(id: number) {
    previewPaperId.value = id
    previewOpen.value = true
  }

  function confirmPick() {
    if (!picked.value) {
      ElMessage.warning('请先选择一份组卷')
      return
    }
    emit('picked', picked.value)
    emit('update:modelValue', false)
  }

  watch(
    () => props.modelValue,
    (open) => {
      if (!open) return
      picked.value = null
      query.name = ''
      loadList()
    }
  )
</script>

<style scoped lang="scss">
  .filter-row {
    margin-bottom: 12px;

    :deep(.el-form-item) {
      margin-bottom: 0;
    }
  }
</style>
