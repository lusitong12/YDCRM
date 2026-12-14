<template>
  <section class="card">
    <div class="step-title">问卷作答</div>

    <div v-if="view.status === 'pending'" class="reject-box">
      尚未收到企微。请先手动发送、模拟到点发送，或模拟学员回复触发固定消息。
    </div>

    <div v-else-if="view.status === 'sent'" class="open-box">
      <p class="open-tip">打开问卷后即可作答，提交后进入作业批改台。</p>
      <button type="button" class="primary-btn" :disabled="opening" @click="enterHomework">
        打开问卷
      </button>
    </div>

    <div v-else-if="view.status === 'submitted'" class="success-box pending">
      <div class="success-title">已交卷，待批阅</div>
      <div class="success-sub">答卷已提交，请等待老师批阅</div>
    </div>

    <div v-else-if="view.status === 'done'" class="success-box">
      <div class="success-title">已完成</div>
      <div class="success-sub">问卷已批阅通过</div>
    </div>

    <template v-else>
      <div v-if="view.status === 'rejected'" class="reject-box">
        <div class="reject-title">已驳回，请重新作答</div>
        <div class="reject-reason">{{ view.rejectReason || '请按要求重新提交' }}</div>
      </div>

      <div v-for="q in view.questions || []" :key="q.id" class="field">
        <label class="field-label">
          {{ q.title }}
          <span v-if="q.required" class="req">*</span>
          <span class="q-type">{{ QUESTION_TYPE_LABEL[q.type] }}</span>
        </label>

        <div v-if="q.type === 'single'" class="option-list">
          <label v-for="opt in q.options || []" :key="opt.key" class="option-item">
            <input
              v-model="answers[String(q.id)]"
              type="radio"
              :name="`q-${q.id}`"
              :value="opt.key"
            />
            <span>{{ opt.label }}</span>
          </label>
        </div>

        <div v-else-if="q.type === 'multiple'" class="option-list">
          <label v-for="opt in q.options || []" :key="opt.key" class="option-item">
            <input v-model="multiAnswers[String(q.id)]" type="checkbox" :value="opt.key" />
            <span>{{ opt.label }}</span>
          </label>
        </div>

        <textarea
          v-else-if="q.type === 'short'"
          v-model="answers[String(q.id)]"
          class="field-input"
          rows="3"
          placeholder="请输入"
        />

        <input
          v-else
          v-model="answers[String(q.id)]"
          class="field-input"
          type="text"
          placeholder="请输入"
        />
      </div>

      <button type="button" class="primary-btn" :disabled="submitting" @click="doSubmitSurvey">
        提交作业
      </button>
    </template>
  </section>
</template>

<script setup lang="ts">
  import { ElMessage } from 'element-plus'
  import { reactive, ref, watch } from 'vue'
  import { openStudentHomework, submitFormHomework } from '@/api/mini-program-ops'
  import { QUESTION_TYPE_LABEL, type StudentHomeworkView } from '@/types/mini-program-ops'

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
  const answers = reactive<Record<string, string>>({})
  const multiAnswers = reactive<Record<string, string[]>>({})

  function resetAnswers(questions?: StudentHomeworkView['questions']) {
    Object.keys(answers).forEach((k) => delete answers[k])
    Object.keys(multiAnswers).forEach((k) => delete multiAnswers[k])
    ;(questions || []).forEach((q) => {
      if (q.type === 'multiple') multiAnswers[String(q.id)] = []
    })
  }

  watch(
    () => [props.view.taskId, props.studentId, props.from, props.view.status] as const,
    () => {
      resetAnswers(props.view.questions)
    },
    { immediate: true }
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

  function buildSurveyPayload(): Record<string, string> {
    const payload: Record<string, string> = { ...answers }
    Object.keys(multiAnswers).forEach((key) => {
      payload[key] = (multiAnswers[key] || []).join(',')
    })
    return payload
  }

  function validateSurvey(): boolean {
    const qs = props.view.questions || []
    for (const q of qs) {
      if (!q.required) continue
      const key = String(q.id)
      if (q.type === 'multiple') {
        if (!(multiAnswers[key] || []).length) {
          ElMessage.warning(`请完成：${q.title}`)
          return false
        }
      } else if (!(answers[key] || '').trim()) {
        ElMessage.warning(`请完成：${q.title}`)
        return false
      }
    }
    return true
  }

  async function doSubmitSurvey() {
    if (!validateSurvey()) return
    submitting.value = true
    try {
      const res = await submitFormHomework(
        props.taskId,
        props.studentId,
        buildSurveyPayload(),
        props.from
      )
      emit('update:view', res.data)
      ElMessage.success(res.data.status === 'submitted' ? '已交卷，待批阅' : '提交成功')
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '提交失败')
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

  .primary-btn {
    width: 100%;
    height: 42px;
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

  .field {
    margin-bottom: 14px;
  }

  .field-label {
    display: block;
    margin-bottom: 8px;
    font-size: 13px;
    color: #374151;
    line-height: 1.5;
  }

  .req {
    color: #cf1322;
  }

  .q-type {
    margin-left: 6px;
    padding: 1px 6px;
    border-radius: 4px;
    background: #f3f4f6;
    font-size: 11px;
    color: #6b7280;
    font-weight: 400;
  }

  .option-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .option-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 12px;
    border: 1px solid #e5e7eb;
    border-radius: 10px;
    font-size: 14px;
    color: #374151;
    cursor: pointer;

    input {
      flex-shrink: 0;
    }
  }

  .field-input {
    width: 100%;
    box-sizing: border-box;
    padding: 10px 12px;
    border: 1px solid #e5e7eb;
    border-radius: 10px;
    font-size: 14px;
    resize: vertical;
    font-family: inherit;
  }

  .success-box {
    padding: 16px;
    border-radius: 12px;
    background: #e8f8ef;
    text-align: center;

    &.pending {
      background: #fff7e6;

      .success-title {
        color: #ad6800;
      }

      .success-sub {
        color: #b8860b;
      }
    }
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

  .reject-box {
    margin-bottom: 14px;
    padding: 12px;
    border-radius: 10px;
    background: #fff1f0;
    color: #cf1322;
    font-size: 13px;
  }

  .reject-title {
    font-size: 14px;
    font-weight: 600;
    color: #cf1322;
  }

  .reject-reason {
    margin-top: 6px;
    font-size: 12px;
    line-height: 1.5;
    color: #a8071a;
  }

  .open-box {
    padding: 12px;
    border-radius: 12px;
    background: #f8fafc;
  }

  .open-tip {
    margin: 0 0 12px;
    font-size: 12px;
    color: #4b5563;
  }
</style>
