<template>
  <section class="card">
    <div class="step-title">企微互动</div>
    <ol class="steps">
      <li :class="{ done: view.status !== 'pending' }">收到企微作业消息</li>
      <li :class="{ done: opened }">打开互动说明</li>
      <li :class="{ done: completed }">回复消息，生成作业记录</li>
    </ol>

    <div v-if="view.status === 'rejected'" class="reject-box">
      顾问确认：不正确。{{ view.rejectReason || '' }}
    </div>
    <div v-else-if="view.status === 'pending'" class="reject-box">
      尚未收到企微。请先手动发送、模拟到点发送，或模拟学员回复触发固定消息。
    </div>
    <div v-else-if="view.status === 'sent'" class="strategy-panel">
      <p class="panel-tip">打开作业消息后即可回复。回复内容会进入作业批改台。</p>
      <button type="button" class="primary-btn" :disabled="opening" @click="enterHomework">
        打开互动
      </button>
    </div>
    <div v-else-if="view.status === 'opened'" class="strategy-panel">
      <textarea
        v-model="reply"
        class="reply-input"
        rows="4"
        placeholder="请回复回收关键词相关内容，例如：A / B"
      />
      <button type="button" class="primary-btn" :disabled="submitting" @click="doReply">
        发送回复
      </button>
    </div>
    <div v-else-if="view.status === 'submitted' || view.status === 'done'" class="success-box">
      <div class="success-title">{{
        view.status === 'done' ? '顾问确认为正确' : '已回复，待人工确认'
      }}</div>
      <div class="success-sub">{{ view.wecomReply || '回复已进入批改台' }}</div>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { ElMessage } from 'element-plus'
  import { computed, ref } from 'vue'
  import { openStudentHomework, replyWecomHomework } from '@/api/mini-program-ops'
  import type { StudentHomeworkView } from '@/types/mini-program-ops'

  const props = defineProps<{
    view: StudentHomeworkView
    taskId: number
    studentId: string
    from: string
  }>()

  const emit = defineEmits<{
    'update:view': [StudentHomeworkView]
  }>()

  const submitting = ref(false)
  const opening = ref(false)
  const reply = ref('')

  const opened = computed(
    () =>
      props.view.status === 'opened' ||
      props.view.status === 'submitted' ||
      props.view.status === 'done' ||
      props.view.status === 'rejected'
  )

  const completed = computed(
    () =>
      props.view.status === 'submitted' ||
      props.view.status === 'done' ||
      props.view.status === 'rejected'
  )

  async function enterHomework() {
    opening.value = true
    try {
      const res = await openStudentHomework(props.taskId, props.studentId, props.from)
      emit('update:view', res.data)
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '操作失败')
    } finally {
      opening.value = false
    }
  }

  async function doReply() {
    submitting.value = true
    try {
      const res = await replyWecomHomework(props.taskId, props.studentId, reply.value, props.from)
      emit('update:view', res.data)
      ElMessage.success('已发送回复，作业记录已生成')
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '操作失败')
    } finally {
      submitting.value = false
    }
  }
</script>

<style scoped lang="scss">
  .card {
    margin-bottom: 12px;
    padding: 14px;
    border-radius: 14px;
    background: #fff;
  }

  .step-title {
    margin-bottom: 10px;
    font-size: 14px;
    font-weight: 600;
  }

  .steps {
    margin: 0 0 14px;
    padding-left: 18px;
    font-size: 13px;
    color: #6b7280;
    line-height: 1.8;

    .done {
      color: #0f7b3a;
      font-weight: 600;
    }
  }

  .reject-box {
    margin-bottom: 12px;
    padding: 10px 12px;
    border-radius: 10px;
    background: #fff1f0;
    color: #cf1322;
    font-size: 13px;
  }

  .strategy-panel {
    padding: 12px;
    border-radius: 12px;
    background: #f8fafc;
  }

  .panel-tip {
    margin: 0 0 12px;
    font-size: 12px;
    color: #4b5563;
  }

  .reply-input {
    width: 100%;
    box-sizing: border-box;
    margin-bottom: 12px;
    padding: 10px 12px;
    border: 1px solid #e5e7eb;
    border-radius: 10px;
    font-size: 14px;
    font-family: inherit;
    resize: vertical;
  }

  .primary-btn {
    width: 100%;
    height: 44px;
    border: none;
    border-radius: 10px;
    background: #1677ff;
    color: #fff;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }

  .success-box {
    padding: 16px;
    border-radius: 12px;
    background: #e8f8ef;
    text-align: center;
  }

  .success-title {
    font-size: 16px;
    font-weight: 700;
    color: #0f7b3a;
  }

  .success-sub {
    margin-top: 6px;
    font-size: 12px;
    color: #3f8f62;
  }
</style>
