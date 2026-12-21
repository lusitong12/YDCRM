<template>
  <div class="prompt-panel">
    <div class="prompt-head">
      <span class="title">常用提示词</span>
      <span class="hint">可多选拼入上方指令；最多 {{ MAX_PROMPTS }} 个</span>
      <ElButton
        v-if="prompts.length > 0"
        link
        type="primary"
        class="expand-btn"
        @click="expanded = !expanded"
      >
        {{ expanded ? '收起' : '展开' }}
      </ElButton>
    </div>
    <div v-loading="loading" class="chip-row" :class="{ 'chip-row--collapsed': !expanded }">
      <ElTag
        v-for="item in prompts"
        :key="item.id"
        class="chip"
        :type="selectedIds.has(item.id) ? 'primary' : 'info'"
        effect="plain"
        closable
        @click="toggleSelect(item)"
        @close.stop="onRemove(item)"
      >
        {{ item.text }}
      </ElTag>
      <span v-if="!loading && !prompts.length" class="empty">暂无，请在下方新增</span>
    </div>
    <div class="add-row">
      <ElInput
        v-model="draft"
        placeholder="输入后添加为常用提示词"
        maxlength="80"
        show-word-limit
        :disabled="prompts.length >= MAX_PROMPTS"
        @keyup.enter="onAdd"
      />
      <ElButton
        type="primary"
        plain
        :disabled="!draft.trim() || prompts.length >= MAX_PROMPTS"
        @click="onAdd"
      >
        添加
      </ElButton>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { onMounted, ref, watch } from 'vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import {
    addIntelliSopInstructionPrompt,
    deleteIntelliSopInstructionPrompt,
    fetchIntelliSopInstructionPrompts
  } from '@/api/intelligent-sop'
  import type { IntelliSopInstructionPrompt } from '@/types/intelligent-sop'

  defineOptions({ name: 'MaterialInstructionPrompts' })

  const MAX_PROMPTS = 5
  const INSTRUCTION_JOINER = '；'

  const props = defineProps<{
    /** 弹窗打开时刷新列表 */
    active?: boolean
  }>()

  const instruction = defineModel<string>({ default: '' })

  const loading = ref(false)
  const expanded = ref(false)
  const prompts = ref<IntelliSopInstructionPrompt[]>([])
  const draft = ref('')
  const selectedIds = ref<Set<string>>(new Set())
  let syncingFromChips = false

  function selectionToText() {
    return prompts.value
      .filter((p) => selectedIds.value.has(p.id))
      .map((p) => p.text)
      .join(INSTRUCTION_JOINER)
  }

  function pushSelectionToModel() {
    syncingFromChips = true
    instruction.value = selectionToText()
    syncingFromChips = false
  }

  function toggleSelect(item: IntelliSopInstructionPrompt) {
    const next = new Set(selectedIds.value)
    if (next.has(item.id)) next.delete(item.id)
    else next.add(item.id)
    selectedIds.value = next
    pushSelectionToModel()
  }

  function clearSelection() {
    selectedIds.value = new Set()
  }

  function syncSelectionFromModel(val: string) {
    if (!val.trim()) {
      clearSelection()
      return
    }
    const parts = val
      .split(INSTRUCTION_JOINER)
      .map((s) => s.trim())
      .filter(Boolean)
    const next = new Set<string>()
    prompts.value.forEach((p) => {
      if (parts.includes(p.text)) next.add(p.id)
    })
    selectedIds.value = next
  }

  async function load() {
    loading.value = true
    try {
      const res = await fetchIntelliSopInstructionPrompts()
      prompts.value = res.data
      syncSelectionFromModel(instruction.value)
    } finally {
      loading.value = false
    }
  }

  async function onAdd() {
    const text = draft.value.trim()
    if (!text) return
    if (prompts.value.length >= MAX_PROMPTS) {
      ElMessage.warning(`常用提示词最多 ${MAX_PROMPTS} 个`)
      return
    }
    try {
      const res = await addIntelliSopInstructionPrompt(text)
      prompts.value.push(res.data)
      draft.value = ''
      ElMessage.success('已添加提示词')
    } catch (error) {
      ElMessage.error(error instanceof Error ? error.message : '添加失败')
    }
  }

  async function onRemove(item: IntelliSopInstructionPrompt) {
    try {
      await ElMessageBox.confirm(`确定删除该常用提示词吗？`, '删除提示词', {
        type: 'warning',
        confirmButtonText: '删除'
      })
      await deleteIntelliSopInstructionPrompt(item.id)
      if (selectedIds.value.has(item.id)) {
        const next = new Set(selectedIds.value)
        next.delete(item.id)
        selectedIds.value = next
        pushSelectionToModel()
      }
      prompts.value = prompts.value.filter((p) => p.id !== item.id)
      ElMessage.success('已删除')
    } catch {
      /* cancel */
    }
  }

  watch(instruction, (val) => {
    if (syncingFromChips) return
    syncSelectionFromModel(val)
  })

  watch(
    () => props.active,
    (open) => {
      if (open) {
        clearSelection()
        expanded.value = false
        load()
      }
    }
  )

  onMounted(load)
</script>

<style lang="scss" scoped>
  .prompt-panel {
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
    max-width: 100%;
    margin-top: 10px;
    padding: 10px 12px;
    background: var(--el-fill-color-light);
    border-radius: 6px;
  }

  .prompt-head {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: baseline;
    min-width: 0;
    margin-bottom: 8px;

    .title {
      font-size: 13px;
      font-weight: 600;
    }

    .hint {
      font-size: 12px;
      color: var(--el-text-color-secondary);
    }

    .expand-btn {
      margin-left: auto;
      padding: 0;
    }
  }

  .chip-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    min-width: 0;
    min-height: 28px;
    margin-bottom: 10px;

    &--collapsed {
      flex-wrap: nowrap;
      max-height: 28px;
      overflow: hidden;
    }
  }

  .chip {
    flex-shrink: 0;
    max-width: 100%;
    cursor: pointer;

    :deep(.el-tag__content) {
      max-width: 280px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  .empty {
    font-size: 12px;
    color: var(--el-text-color-placeholder);
  }

  .add-row {
    display: flex;
    gap: 8px;
    align-items: flex-start;

    .el-input {
      flex: 1;
    }
  }
</style>
