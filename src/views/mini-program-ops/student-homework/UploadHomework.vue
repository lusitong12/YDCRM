<template>
  <section class="card">
    <div class="step-title">图片上传</div>

    <div v-if="view.status === 'submitted'" class="success-box pending">
      <div class="success-title">已交卷，待批阅</div>
      <div class="success-sub">图片已提交，请等待老师批阅</div>
    </div>

    <div v-else-if="view.status === 'done'" class="success-box">
      <div class="success-title">已完成</div>
      <div class="success-sub">上传作业已批阅通过</div>
    </div>

    <template v-else>
      <div v-if="view.status === 'rejected'" class="reject-box">
        <div class="reject-title">已驳回，请重新上传</div>
        <div class="reject-reason">{{ view.rejectReason || '请按要求重新提交' }}</div>
      </div>

      <p class="upload-hint">{{ view.uploadHint || '请上传作业相关图片。' }}</p>
      <p class="upload-limit">最多 {{ view.maxImages ?? 3 }} 张</p>

      <div class="preview-grid">
        <div v-for="(url, idx) in imageUrls" :key="url" class="preview-item">
          <img :src="url" alt="预览" />
          <button type="button" class="preview-remove" @click="removeImage(idx)">×</button>
        </div>
        <label
          v-if="imageUrls.length < (view.maxImages ?? 3)"
          class="preview-add"
        >
          <input
            type="file"
            accept="image/*"
            multiple
            hidden
            @change="onPickImages"
          />
          <span>+</span>
        </label>
      </div>

      <button
        type="button"
        class="primary-btn"
        :disabled="submitting || imageUrls.length === 0"
        @click="doSubmitUpload"
      >
        提交作业
      </button>
    </template>
  </section>
</template>

<script setup lang="ts">
  import { ElMessage } from 'element-plus'
  import { onBeforeUnmount, ref, watch } from 'vue'
  import { submitUploadHomework } from '@/api/mini-program-ops'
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
  const imageUrls = ref<string[]>([])

  function revokeImageUrls() {
    imageUrls.value.forEach((url) => URL.revokeObjectURL(url))
    imageUrls.value = []
  }

  watch(
    () => [props.view.taskId, props.studentId, props.from, props.view.status] as const,
    () => {
      revokeImageUrls()
    },
    { immediate: true }
  )

  onBeforeUnmount(revokeImageUrls)

  function onPickImages(event: Event) {
    const input = event.target as HTMLInputElement
    const files = Array.from(input.files || [])
    input.value = ''
    const max = props.view.maxImages ?? 3
    const remain = max - imageUrls.value.length
    if (remain <= 0) {
      ElMessage.warning(`最多上传 ${max} 张`)
      return
    }
    const picked = files.slice(0, remain)
    imageUrls.value = [
      ...imageUrls.value,
      ...picked.map((f) => URL.createObjectURL(f))
    ]
    if (files.length > remain) {
      ElMessage.warning(`最多上传 ${max} 张，已截取前 ${remain} 张`)
    }
  }

  function removeImage(idx: number) {
    const url = imageUrls.value[idx]
    if (url) URL.revokeObjectURL(url)
    imageUrls.value = imageUrls.value.filter((_, i) => i !== idx)
  }

  async function doSubmitUpload() {
    if (imageUrls.value.length === 0) {
      ElMessage.warning('请至少添加一张图片')
      return
    }
    submitting.value = true
    try {
      const res = await submitUploadHomework(
        props.taskId,
        props.studentId,
        imageUrls.value.length,
        props.from
      )
      emit('update:view', res.data)
      revokeImageUrls()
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

  .upload-hint {
    margin: 0 0 6px;
    font-size: 13px;
    line-height: 1.6;
    color: #4b5563;
  }

  .upload-limit {
    margin: 0 0 12px;
    font-size: 12px;
    color: #9ca3af;
  }

  .preview-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
    margin-bottom: 14px;
  }

  .preview-item {
    position: relative;
    aspect-ratio: 1;
    border-radius: 10px;
    overflow: hidden;
    background: #f3f4f6;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .preview-remove {
    position: absolute;
    top: 4px;
    right: 4px;
    width: 22px;
    height: 22px;
    border: none;
    border-radius: 50%;
    background: rgb(0 0 0 / 55%);
    color: #fff;
    font-size: 14px;
    line-height: 1;
    cursor: pointer;
  }

  .preview-add {
    display: flex;
    align-items: center;
    justify-content: center;
    aspect-ratio: 1;
    border: 1px dashed #d1d5db;
    border-radius: 10px;
    background: #fafafa;
    color: #9ca3af;
    font-size: 28px;
    cursor: pointer;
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
</style>
