<template>
  <ElDialog :model-value="visible" title="执行详情" width="760px" @close="emit('close')">
    <p class="meta">{{ termName }} · {{ staffName }} · {{ dateLabel }}</p>
    <div v-if="!tasks.length" class="empty">当日没有已发出的内容</div>
    <div v-for="task in tasks" :key="task.id" class="task">
      <div class="task-head">
        <span>计划 {{ task.plannedSendAt }} · 审核 {{ task.reviewedAt }}</span>
        <ElTag size="small" :type="task.disposition === 'on_time' ? 'success' : 'warning'">
          {{ task.disposition === 'on_time' ? '按时已发' : '逾期审核已发' }}
        </ElTag>
      </div>
      <div v-for="piece in task.contents" :key="piece.order" class="piece">
        <span class="piece-title">内容{{ piece.order }}</span>
        <ElTag size="small" effect="plain">{{ kindLabel(piece.kind) }}</ElTag>
        <p v-if="piece.body">{{ piece.body }}</p>
        <p v-else class="name">{{ piece.name }}</p>
      </div>
      <p class="prompt">
        {{
          task.modified ? `修改指令：${task.promptNote || '已改内容后发送'}` : '未修改，直接发送'
        }}
      </p>
    </div>
    <template #footer>
      <ElButton @click="emit('close')">关闭</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { INTELLI_MATERIAL_KIND_LABEL, type MaterialKind } from '@/types/intelligent-sop'
  import type { SopExecDetailTask } from '@/utils/intelligent-sop-exec-report'

  defineOptions({ name: 'SopExecDetailDialog' })

  defineProps<{
    visible: boolean
    termName: string
    staffName: string
    dateLabel: string
    tasks: SopExecDetailTask[]
  }>()

  const emit = defineEmits<{ close: [] }>()

  function kindLabel(kind: MaterialKind) {
    return INTELLI_MATERIAL_KIND_LABEL[kind]
  }
</script>

<style lang="scss" scoped>
  .meta {
    margin: 0 0 12px;
    color: var(--el-text-color-secondary);
  }

  .empty {
    color: var(--el-text-color-secondary);
  }

  .task {
    padding: 12px 0;
    border-top: 1px solid var(--el-border-color-lighter);
  }

  .task-head,
  .piece {
    display: flex;
    gap: 8px;
    align-items: center;
  }

  .piece {
    margin-top: 8px;
    align-items: flex-start;
  }

  .piece p,
  .prompt {
    margin: 0;
  }

  .piece-title {
    flex-shrink: 0;
    font-weight: 600;
  }

  .name {
    color: var(--el-text-color-regular);
  }

  .prompt {
    margin-top: 8px;
    color: var(--el-text-color-secondary);
  }
</style>
