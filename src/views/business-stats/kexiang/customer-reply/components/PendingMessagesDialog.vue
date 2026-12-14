<template>
  <ElDialog
    v-model="visible"
    title="待回复消息"
    width="640px"
    destroy-on-close
    @open="loadMessages"
  >
    <div v-loading="loading" class="msg-dialog-body">
      <ElScrollbar max-height="360px">
        <div v-if="!loading && messages.length === 0" class="empty-hint">暂无待回复消息</div>
        <div v-for="item in messages" :key="item.id" class="msg-item">
          <div class="msg-content">{{ item.content }}</div>
          <div class="msg-time">{{ item.sendTime }}</div>
        </div>
      </ElScrollbar>
    </div>
    <template #footer>
      <ElButton type="primary" @click="visible = false">关闭</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { ElMessage } from 'element-plus'
  import { ref, watch } from 'vue'
  import { fetchPendingMessages } from '@/api/kexiang-report'
  import type { PendingMessageItem } from '@/types/kexiang-report'

  defineOptions({ name: 'KexiangPendingMessagesDialog' })

  const props = defineProps<{ modelValue: boolean; pendingId: number | null }>()
  const emit = defineEmits<{ 'update:modelValue': [boolean] }>()

  const visible = ref(false)
  const loading = ref(false)
  const messages = ref<PendingMessageItem[]>([])

  watch(
    () => props.modelValue,
    (val) => {
      visible.value = val
    }
  )
  watch(visible, (val) => emit('update:modelValue', val))

  async function loadMessages() {
    if (!props.pendingId) {
      messages.value = []
      return
    }
    loading.value = true
    try {
      const res = await fetchPendingMessages(props.pendingId)
      messages.value = res.data
    } catch (error: any) {
      ElMessage.error(error.message || '加载失败')
    } finally {
      loading.value = false
    }
  }
</script>

<style lang="scss" scoped>
  .msg-dialog-body {
    min-height: 120px;
  }

  .empty-hint {
    padding: 40px 0;
    text-align: center;
    color: var(--el-text-color-secondary);
  }

  .msg-item {
    padding: 12px 0;
    border-bottom: 1px solid var(--el-border-color-lighter);

    &:last-child {
      border-bottom: none;
    }

    .msg-content {
      font-size: 14px;
      line-height: 1.6;
      color: var(--el-text-color-primary);
      white-space: pre-wrap;
      word-break: break-word;
    }

    .msg-time {
      margin-top: 6px;
      font-size: 12px;
      color: var(--el-text-color-secondary);
    }
  }
</style>
