<template>
  <section class="card">
    <div class="step-title">回测步骤</div>
    <ol class="steps">
      <li :class="{ done: view.status !== 'pending' }">收到企微作业消息</li>
      <li :class="{ done: opened }">进入「{{ strategyName }}」</li>
      <li :class="{ done: completed }">完成回测，生成作业记录</li>
    </ol>

    <div v-if="view.status === 'rejected'" class="reject-box">
      顾问确认：不正确。{{ view.rejectReason || '' }}
    </div>

    <div v-else-if="view.status === 'pending'" class="reject-box">
      尚未收到企微。请先手动发送、模拟到点发送，或模拟学员回复触发固定消息。
    </div>

    <div v-else-if="view.status === 'sent'" class="strategy-panel">
      <div class="panel-label">回测策略</div>
      <div class="panel-name">{{ strategyName }}</div>
      <p class="panel-tip"
        >到软件中打开该策略即记为「打开」。完成本策略回测后生成作业记录，对错由顾问确认。</p
      >
      <button type="button" class="primary-btn" :disabled="opening" @click="enterStrategy">
        进入该策略
      </button>
    </div>

    <div v-else-if="view.status === 'opened'" class="strategy-panel mock-page">
      <div class="panel-label">策略回测中（模拟软件）</div>
      <div class="panel-name">{{ strategyName }}</div>
      <ul class="metric-list">
        <li>累计收益 {{ preview.totalReturn }}</li>
        <li>年化 {{ preview.annualReturn }}</li>
        <li>胜率 {{ preview.winRate }}</li>
        <li>最大回撤 {{ preview.maxDrawdown }}</li>
      </ul>
      <button type="button" class="primary-btn" :disabled="submitting" @click="doBehavior">
        完成回测
      </button>
    </div>

    <div v-else-if="view.status === 'submitted' || view.status === 'done'" class="success-box">
      <div class="success-title">{{
        view.status === 'done' ? '顾问确认为正确' : '已完成，待人工确认'
      }}</div>
      <div class="success-sub">
        累计收益 {{ view.totalReturn || preview.totalReturn }} · 作业记录已进入批改台
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { ElMessage } from 'element-plus'
  import { computed, ref } from 'vue'
  import { completeBehaviorHomework, openStudentHomework } from '@/api/mini-program-ops'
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

  const strategyName = computed(() => props.view.strategyName || '买卖方法回测')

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

  const preview = computed(() =>
    (props.view.strategyName || '').includes('因子组合回测')
      ? { totalReturn: '326.5%', annualReturn: '118.0%', winRate: '62.0%', maxDrawdown: '21.3%' }
      : { totalReturn: '86.2%', annualReturn: '41.5%', winRate: '58.0%', maxDrawdown: '12.4%' }
  )

  async function enterStrategy() {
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

  async function doBehavior() {
    submitting.value = true
    try {
      const res = await completeBehaviorHomework(props.taskId, props.studentId, props.from)
      emit('update:view', res.data)
      ElMessage.success('回测已完成，已生成作业记录')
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

  .mock-page {
    border: 1px dashed #91caff;
    background: #f0f7ff;
  }

  .panel-label {
    font-size: 12px;
    color: #6b7280;
  }

  .panel-name {
    margin: 4px 0 8px;
    font-size: 15px;
    font-weight: 600;
  }

  .panel-tip {
    margin: 0 0 12px;
    font-size: 12px;
    color: #4b5563;
  }

  .metric-list {
    margin: 0 0 12px;
    padding-left: 18px;
    font-size: 13px;
    color: #1f2937;
    line-height: 1.8;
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
