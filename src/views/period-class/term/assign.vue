<template>
  <!-- 建期建班-分班派量 -->
  <div class="crm-list-page">
    <ElCard shadow="never" class="breadcrumb-card">
      <div class="breadcrumb-content">
        <ElButton text @click="handleBack">
          <ElIcon><ArrowLeft /></ElIcon>
          返回期次管理
        </ElButton>
        <span class="divider">|</span>
        <span class="page-info">分班派量</span>
      </div>
    </ElCard>

    <ElCard shadow="never" class="filter-card">
      <div class="board-summary">
        <div class="summary-item">
          <span class="label">当前期次</span>
          <span class="value">{{ board.termName || '-' }}</span>
        </div>
        <div class="summary-item">
          <span class="label">班级数</span>
          <span class="value">{{ board.classCount }}</span>
        </div>
        <div class="summary-item">
          <span class="label">期次进线量</span>
          <span class="value">{{ board.intakeAmount }}</span>
        </div>
      </div>
    </ElCard>

    <ElCard shadow="never" class="table-card">
      <div class="table-toolbar">
        <ElButton type="primary" :icon="Plus" @click="createVisible = true">新增班级</ElButton>
      </div>
      <div class="table-container">
        <ElTable v-loading="loading" :data="board.classes" height="100%">
          <ElTableColumn prop="id" label="班级Id" width="100" />
          <ElTableColumn label="期次/班级/销售" min-width="280" show-overflow-tooltip>
            <template #default="{ row }">
              <ElButton link type="primary" @click="goClassDetail(row.id)">
                {{ board.termName }} / {{ row.name }} / {{ row.teacherLabel }}
              </ElButton>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="targetCount" label="目标量" width="100" align="right" />
          <ElTableColumn prop="receivedCount" label="已接量" width="100" align="right" />
          <ElTableColumn prop="gapCount" label="差额" width="100" align="right" />
          <ElTableColumn label="操作" fixed="right" width="120">
            <template #default="{ row }">
              <ElButton link type="primary" @click="openChangeTeacher(row)">变更班主任</ElButton>
            </template>
          </ElTableColumn>
        </ElTable>
      </div>
    </ElCard>

    <CreateClassDialog
      v-model:visible="createVisible"
      :term-id="termId"
      :term-name="board.termName"
      :max-class-no="maxClassNo"
      :occupied-teacher-ids="occupiedTeacherIds"
      @success="loadBoard"
    />
    <ChangeTeacherDialog
      v-model:visible="changeVisible"
      :class-row="currentClass"
      :occupied-teacher-ids="occupiedTeacherIdsExceptCurrent"
      @success="loadBoard"
    />
  </div>
</template>

<script setup lang="ts">
  import { ArrowLeft, Plus } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { computed, onMounted, reactive, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { fetchAssignBoard } from '@/api/period-class'
  import type { ClassBrief } from '@/types/period-class'
  import ChangeTeacherDialog from '../components/ChangeTeacherDialog.vue'
  import CreateClassDialog from '../components/CreateClassDialog.vue'

  defineOptions({ name: 'PeriodClassAssign' })

  const route = useRoute()
  const router = useRouter()
  const loading = ref(false)
  const createVisible = ref(false)
  const changeVisible = ref(false)
  const currentClass = ref<ClassBrief | null>(null)

  const board = reactive({
    termId: 0,
    termName: '',
    classCount: 0,
    intakeAmount: 0,
    classes: [] as ClassBrief[]
  })

  const termId = computed(() => Number(route.params.id) || 0)

  const maxClassNo = computed(() => board.classes.reduce((m, c) => Math.max(m, c.classNo || 0), 0))

  const occupiedTeacherIds = computed(() => board.classes.map((c) => c.teacherId))

  const occupiedTeacherIdsExceptCurrent = computed(() =>
    board.classes.filter((c) => c.id !== currentClass.value?.id).map((c) => c.teacherId)
  )

  async function loadBoard() {
    if (!termId.value) {
      ElMessage.error('期次 Id 无效')
      return
    }
    loading.value = true
    try {
      const res = await fetchAssignBoard(termId.value)
      board.termId = res.data.termId
      board.termName = res.data.termName
      board.classCount = res.data.classCount
      board.intakeAmount = res.data.intakeAmount
      board.classes = res.data.classes || []
    } catch (error: any) {
      ElMessage.error(error.message || '加载失败')
    } finally {
      loading.value = false
    }
  }

  function handleBack() {
    router.push('/period-class/term')
  }

  function goClassDetail(id: number) {
    router.push(`/period-class/class/${id}`)
  }

  function openChangeTeacher(row: ClassBrief) {
    currentClass.value = row
    changeVisible.value = true
  }

  watch(termId, () => loadBoard())

  onMounted(loadBoard)
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .breadcrumb-card {
    flex-shrink: 0;
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;

    :deep(.el-card__body) {
      padding: 0 20px;
      height: 60px;
      display: flex;
      align-items: center;
    }

    .breadcrumb-content {
      display: flex;
      align-items: center;
      gap: 12px;
      width: 100%;

      .divider {
        color: #dcdfe6;
        font-size: 14px;
      }

      .page-info {
        font-size: 14px;
        color: #303133;
        font-weight: 500;
      }
    }
  }

  .board-summary {
    display: flex;
    flex-wrap: wrap;
    gap: 24px 40px;

    .summary-item {
      display: flex;
      align-items: baseline;
      gap: 8px;

      .label {
        color: #909399;
        font-size: 13px;
      }

      .value {
        color: #303133;
        font-size: 16px;
        font-weight: 600;
      }
    }
  }
</style>
