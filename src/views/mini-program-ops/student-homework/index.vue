<template>
  <!-- 小程序 · 客户做作业 / 提交作业 -->
  <div v-loading="loading" class="mp-shell">
    <div class="mp-phone">
      <header class="mp-nav">
        <button type="button" class="nav-back" @click="goBack">返回</button>
        <span class="nav-title">做作业</span>
        <span class="nav-right" />
      </header>

      <div v-if="view" class="mp-body">
        <div class="entry-pill">
          {{ view.entrySource === 'course' ? '来自课次入口' : '来自作业链接' }}
        </div>

        <section class="card">
          <div class="hw-title">{{ view.title }}</div>
          <div class="hw-meta">{{ view.lessonName }}</div>
          <div class="hw-meta">截止 {{ view.deadline }}</div>
          <div class="tag-row">
            <span class="tag">{{ HOMEWORK_KIND_LABEL[view.kind] }}</span>
            <span class="tag" :class="statusClass">{{ COLLECT_STATUS_LABEL[view.status] }}</span>
          </div>
          <p class="hw-desc">{{ view.description || '请按要求完成作业。' }}</p>
          <ul v-if="view.contentFiles?.length" class="file-list">
            <li v-for="file in view.contentFiles" :key="file.name">
              <img
                v-if="isContentImage(file.name)"
                class="file-thumb"
                :src="file.url"
                :alt="file.name"
              />
              <a v-else class="file-link" :href="file.url" :download="file.name">{{ file.name }}</a>
            </li>
          </ul>
        </section>

        <StrategyHomework
          v-if="view.kind === 'strategy'"
          :view="view"
          :task-id="taskId"
          :student-id="studentId"
          :from="from"
          @update:view="onViewUpdate"
        />
        <SurveyHomework
          v-else-if="view.kind === 'survey'"
          :view="view"
          :task-id="taskId"
          :student-id="studentId"
          :from="from"
          @update:view="onViewUpdate"
        />
        <WecomHomework
          v-else-if="view.kind === 'wecom'"
          :view="view"
          :task-id="taskId"
          :student-id="studentId"
          :from="from"
          @update:view="onViewUpdate"
        />
        <UploadHomework
          v-else-if="view.kind === 'upload'"
          :view="view"
          :task-id="taskId"
          :student-id="studentId"
          :from="from"
          @update:view="onViewUpdate"
        />

        <div class="demo-bar">
          <button type="button" class="ghost-btn" @click="switchEntry('link')">链接进入</button>
          <button type="button" class="ghost-btn" @click="switchEntry('course')">课次进入</button>
          <button type="button" class="ghost-btn" @click="goCourseList">课次列表</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ElMessage } from 'element-plus'
  import { computed, onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { fetchStudentHomework } from '@/api/mini-program-ops'
  import {
    COLLECT_STATUS_LABEL,
    HOMEWORK_KIND_LABEL,
    type StudentHomeworkView
  } from '@/types/mini-program-ops'
  import StrategyHomework from './StrategyHomework.vue'
  import SurveyHomework from './SurveyHomework.vue'
  import UploadHomework from './UploadHomework.vue'
  import WecomHomework from './WecomHomework.vue'

  defineOptions({ name: 'TeachingOpsMpStudentHomework' })

  const route = useRoute()
  const router = useRouter()
  const loading = ref(false)
  const view = ref<StudentHomeworkView | null>(null)

  const taskId = computed(() => Number(route.params.taskId))
  const studentId = computed(() => String(route.query.studentId || 'S1001'))
  const from = computed(() => String(route.query.from || 'link'))

  const statusClass = computed(() => {
    const s = view.value?.status
    if (s === 'done') return 'ok'
    if (s === 'overdue' || s === 'rejected') return 'danger'
    if (s === 'opened' || s === 'submitted') return 'warn'
    return ''
  })

  function onViewUpdate(next: StudentHomeworkView) {
    view.value = next
  }

  function isContentImage(name: string) {
    return /\.(png|jpe?g|gif|webp)$/i.test(name)
  }

  async function load() {
    if (!taskId.value) return
    loading.value = true
    try {
      const res = await fetchStudentHomework(taskId.value, studentId.value, from.value)
      view.value = res.data
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '加载失败')
    } finally {
      loading.value = false
    }
  }

  function switchEntry(entry: 'link' | 'course') {
    router.replace({ path: route.path, query: { ...route.query, from: entry } })
  }

  function goCourseList() {
    router.push('/mini-program/course-homework')
  }

  function goBack() {
    goCourseList()
  }

  onMounted(load)
  watch(
    () => [route.params.taskId, route.query.studentId, route.query.from],
    () => load()
  )
</script>

<style scoped lang="scss">
  .mp-shell {
    min-height: 100vh;
    display: flex;
    justify-content: center;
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

  .nav-back {
    border: none;
    background: transparent;
    color: #1677ff;
    font-size: 13px;
    cursor: pointer;
  }

  .nav-title {
    text-align: center;
    font-size: 16px;
    font-weight: 600;
  }

  .mp-body {
    padding: 14px 14px 24px;
  }

  .entry-pill {
    display: inline-block;
    margin-bottom: 10px;
    padding: 4px 10px;
    border-radius: 999px;
    background: #e8f3ff;
    color: #1677ff;
    font-size: 12px;
  }

  .card {
    margin-bottom: 12px;
    padding: 14px;
    border-radius: 14px;
    background: #fff;
  }

  .hw-title {
    font-size: 17px;
    font-weight: 700;
    color: #111827;
    line-height: 1.4;
  }

  .hw-meta {
    margin-top: 4px;
    font-size: 12px;
    color: #6b7280;
  }

  .tag-row {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 10px;
  }

  .tag {
    padding: 2px 8px;
    border-radius: 6px;
    background: #f3f4f6;
    font-size: 12px;
    color: #374151;

    &.ok {
      background: #e8f8ef;
      color: #0f7b3a;
    }

    &.warn {
      background: #fff7e6;
      color: #ad6800;
    }

    &.danger {
      background: #fff1f0;
      color: #cf1322;
    }
  }

  .hw-desc {
    margin: 10px 0 0;
    font-size: 13px;
    line-height: 1.6;
    color: #4b5563;
  }

  .file-list {
    margin: 10px 0 0;
    padding: 0;
    list-style: none;
  }

  .file-thumb {
    display: block;
    max-width: 100%;
    max-height: 160px;
    border-radius: 8px;
  }

  .file-link {
    display: inline-block;
    margin-top: 4px;
    font-size: 13px;
    color: #1677ff;
  }

  .demo-bar {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 8px;
  }

  .ghost-btn {
    border: 1px solid #d1d5db;
    border-radius: 8px;
    background: #fff;
    padding: 6px 10px;
    font-size: 12px;
    color: #4b5563;
    cursor: pointer;
  }
</style>
