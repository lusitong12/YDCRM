<template>
  <!-- 小程序 · 课次列表（做作业入口） -->
  <div v-loading="loading" class="mp-shell">
    <div class="mp-phone">
      <header class="mp-nav">
        <button type="button" class="nav-back" @click="goHub">工作台</button>
        <span class="nav-title">我的课程</span>
        <span class="nav-right" />
      </header>

      <div class="mp-body">
        <div class="term-card">
          <div class="term-name">{{ data?.termName || '—' }}</div>
          <div class="term-sub">有作业的课次会标出待提交 / 已提交 / 已批改</div>
        </div>

        <div class="lesson-list">
          <button
            v-for="lesson in data?.lessons || []"
            :key="lesson.id"
            type="button"
            class="lesson-item"
            :class="{ disabled: !lesson.hasHomework }"
            :disabled="!lesson.hasHomework"
            @click="goHomework(lesson.taskId)"
          >
            <div class="lesson-main">
              <div class="lesson-name">{{ lesson.name }}</div>
              <div class="lesson-status">{{ lesson.statusText }}</div>
            </div>
            <span v-if="lesson.hasHomework" class="lesson-action">进入</span>
            <span v-else class="lesson-action muted">—</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ElMessage } from 'element-plus'
  import { onMounted, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { useMenuStore } from '@/store/modules/menu'
  import { fetchMpCourseHomework } from '@/api/mini-program-ops'

  defineOptions({ name: 'TeachingOpsMpCourseHomework' })

  const router = useRouter()
  const menuStore = useMenuStore()
  const loading = ref(false)
  const data = ref<{
    termName: string
    lessons: Array<{
      id: number
      name: string
      hasHomework: boolean
      taskId: number | null
      statusText: string
    }>
  } | null>(null)

  async function load() {
    loading.value = true
    try {
      const res = await fetchMpCourseHomework()
      data.value = res.data
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '加载失败')
    } finally {
      loading.value = false
    }
  }

  function goHomework(taskId: number | null) {
    if (!taskId) return
    router.push({
      path: `/mini-program/student-homework/${taskId}`,
      query: { studentId: 'S1001', from: 'course' }
    })
  }

  function goHub() {
    menuStore.syncPortalMenu('/product-hub')
    router.push('/product-hub').catch(() => undefined)
  }

  onMounted(load)
</script>

<style scoped lang="scss">
  .mp-shell {
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: flex-start;
    padding: 24px 16px;
    background: #0f172a;
  }

  .mp-phone {
    width: 390px;
    max-width: 100%;
    min-height: 720px;
    border-radius: 28px;
    overflow: hidden;
    background: #f3f5f8;
    box-shadow: 0 20px 60px rgb(0 0 0 / 35%);
  }

  .mp-nav {
    display: grid;
    grid-template-columns: 56px 1fr 56px;
    align-items: center;
    height: 48px;
    padding: 0 8px;
    background: #fff;
    border-bottom: 1px solid #e8ebf0;
  }

  .nav-back,
  .nav-right {
    border: none;
    background: transparent;
    font-size: 13px;
    color: #1677ff;
    cursor: pointer;
  }

  .nav-title {
    text-align: center;
    font-size: 16px;
    font-weight: 600;
  }

  .mp-body {
    padding: 16px;
  }

  .term-card {
    padding: 16px;
    border-radius: 14px;
    background: linear-gradient(135deg, #1677ff, #69b1ff);
    color: #fff;
  }

  .term-name {
    font-size: 17px;
    font-weight: 700;
  }

  .term-sub {
    margin-top: 6px;
    font-size: 12px;
    opacity: 0.9;
  }

  .lesson-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-top: 14px;
  }

  .lesson-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 14px 14px;
    border: none;
    border-radius: 12px;
    background: #fff;
    text-align: left;
    cursor: pointer;

    &.disabled {
      cursor: default;
      opacity: 0.72;
    }
  }

  .lesson-name {
    font-size: 15px;
    font-weight: 600;
    color: #1f2937;
  }

  .lesson-status {
    margin-top: 4px;
    font-size: 12px;
    color: #6b7280;
  }

  .lesson-action {
    flex-shrink: 0;
    padding: 6px 12px;
    border-radius: 999px;
    background: #e8f3ff;
    color: #1677ff;
    font-size: 13px;
    font-weight: 600;

    &.muted {
      background: #f3f4f6;
      color: #9ca3af;
    }
  }
</style>
