<template>
  <div class="task-day-panel">
    <div class="task-day-panel__head">
      <span class="task-day-panel__title">任务日</span>
      <ElButton v-if="!readonly" type="primary" plain size="small" @click="openCreate"
        >+ 新增任务日</ElButton
      >
    </div>
    <div
      v-for="day in days"
      :key="day.id || day.dayIndex"
      class="day-item"
      :class="{ active: day.dayIndex === activeDay }"
      @click="emit('select', day.dayIndex)"
    >
      <div class="day-item__body">
        <span class="day-item__label">{{ dayDisplayName(day) }}</span>
        <span class="day-item__sub">{{ dayLabel(day) }}</span>
      </div>
      <div v-if="!readonly" class="day-item__actions" @click.stop>
        <ElButton link type="primary" size="small" @click="openEditDay(day.dayIndex)"
          >编辑</ElButton
        >
        <ElButton
          link
          type="danger"
          size="small"
          :disabled="days.length <= 1"
          @click="removeDay(day.dayIndex)"
        >
          删除
        </ElButton>
      </div>
    </div>

    <SopTemplateTaskDayDialog
      v-model="dialogOpen"
      :mode="dialogMode"
      :scope="scope"
      :initial-name="dialogInitialName"
      :initial-schedule="dialogInitialSchedule"
      :default-plan-offset="defaultPlanOffset"
      :restrict-to-plan-start="restrictToPlanStart"
      @confirm="onDialogConfirm"
    />
  </div>
</template>

<script setup lang="ts">
  import { computed, ref, watchEffect } from 'vue'
  import { ElMessage, ElMessageBox } from 'element-plus'

  defineOptions({ name: 'SopTemplateDayPanel' })

  import {
    createTemplateDay,
    defaultTaskDayName,
    formatDayScheduleLabel,
    normalizeDaySchedule,
    renumberTemplateTaskDays
  } from '@/constants/intelligent-sop-day-schedule'
  import type {
    SopTemplateDay,
    SopTemplateDaySchedule,
    SopTemplateScope
  } from '@/types/intelligent-sop'
  import SopTemplateTaskDayDialog from './SopTemplateTaskDayDialog.vue'

  const days = defineModel<SopTemplateDay[]>('days', { required: true })

  const props = withDefaults(
    defineProps<{
      activeDay: number
      scope: Pick<SopTemplateScope, 'courseType' | 'termType' | 'termTypes' | 'isCompletedTerm'>
      /** 标签触发时新增/编辑任务日仅显示开始执行时间 */
      restrictToPlanStart?: boolean
      /** 查看模式：不可增删改任务日 */
      readonly?: boolean
    }>(),
    { restrictToPlanStart: false, readonly: false }
  )

  const emit = defineEmits<{
    select: [dayIndex: number]
    created: [dayIndex: number]
    removed: [dayIndex: number]
  }>()

  const dialogOpen = ref(false)
  const dialogMode = ref<'create' | 'edit'>('create')
  const editingDayIndex = ref<number | null>(null)
  const dialogInitialName = ref('')
  const dialogInitialSchedule = ref<SopTemplateDaySchedule | undefined>()

  const defaultPlanOffset = computed(() => Math.max(0, days.value.length))

  function dayLabel(day: SopTemplateDay) {
    return formatDayScheduleLabel(day.schedule, props.scope, day.dayIndex)
  }

  function dayDisplayName(day: SopTemplateDay) {
    return day.name?.trim() || defaultTaskDayName(day.dayIndex)
  }

  function nextDefaultDayName() {
    const nextIndex = days.value.length ? Math.max(...days.value.map((d) => d.dayIndex)) + 1 : 1
    return defaultTaskDayName(nextIndex)
  }

  function openCreate() {
    dialogMode.value = 'create'
    editingDayIndex.value = null
    dialogInitialName.value = nextDefaultDayName()
    dialogInitialSchedule.value = undefined
    dialogOpen.value = true
  }

  function openEditDay(dayIndex: number) {
    emit('select', dayIndex)
    const day = days.value.find((d) => d.dayIndex === dayIndex)
    if (!day) return
    dialogMode.value = 'edit'
    editingDayIndex.value = dayIndex
    dialogInitialName.value = day.name?.trim() || defaultTaskDayName(day.dayIndex)
    dialogInitialSchedule.value = day.schedule ? { ...day.schedule } : normalizeDaySchedule(day)
    dialogOpen.value = true
  }

  async function removeDay(dayIndex: number) {
    if (days.value.length <= 1) {
      ElMessage.warning('至少保留一个任务日')
      return
    }
    const day = days.value.find((d) => d.dayIndex === dayIndex)
    if (!day) return
    const title = day.name?.trim() || dayLabel(day)
    try {
      await ElMessageBox.confirm(
        `确定删除该任务日吗？其下子任务将一并删除。`,
        '删除任务日',
        {
          type: 'warning',
          confirmButtonText: '删除',
          cancelButtonText: '取消'
        }
      )
    } catch {
      return
    }
    const pos = days.value.findIndex((d) => d.dayIndex === dayIndex)
    if (pos < 0) return
    days.value.splice(pos, 1)
    renumberTemplateTaskDays(days.value)
    const next =
      days.value[Math.min(pos, days.value.length - 1)]?.dayIndex ?? days.value[0]?.dayIndex ?? 1
    emit('select', next)
    emit('removed', next)
    ElMessage.success('已删除任务日')
  }

  function onDialogConfirm(payload: { name: string; schedule: SopTemplateDaySchedule }) {
    if (dialogMode.value === 'create') {
      const nextIndex = days.value.length ? Math.max(...days.value.map((d) => d.dayIndex)) + 1 : 1
      const day = createTemplateDay(nextIndex, defaultPlanOffset.value)
      day.name = payload.name.trim() || defaultTaskDayName(nextIndex)
      day.schedule = payload.schedule
      days.value.push(day)
      emit('select', nextIndex)
      emit('created', nextIndex)
      ElMessage.success('任务日已添加')
      return
    }
    const day = days.value.find((d) => d.dayIndex === editingDayIndex.value)
    if (!day) return
    day.name = payload.name.trim() || defaultTaskDayName(day.dayIndex)
    day.schedule = payload.schedule
    ElMessage.success('任务日已更新')
  }

  watchEffect(() => {
    days.value.forEach((day) => {
      if (!day.schedule) {
        day.schedule = normalizeDaySchedule(day)
      }
    })
  })
</script>

<style lang="scss" scoped>
  .task-day-panel {
    padding: 4px 4px 8px;

    &__head {
      position: sticky;
      top: 0;
      z-index: 2;
      display: flex;
      gap: 8px;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
      padding-bottom: 8px;
      background: var(--el-bg-color);
      border-bottom: 1px solid var(--el-border-color-lighter);
    }

    &__title {
      font-size: 13px;
      font-weight: 600;
      color: var(--el-text-color-primary);
    }
  }

  .day-item {
    display: flex;
    gap: 8px;
    align-items: flex-start;
    justify-content: space-between;
    padding: 10px 12px;
    margin-bottom: 6px;
    cursor: pointer;
    border-radius: 6px;

    &.active {
      color: var(--el-color-primary);
      background: var(--el-color-primary-light-9);

      .day-item__order {
        color: var(--el-color-primary);
      }
    }

    &__body {
      flex: 1;
      min-width: 0;
    }

    &__actions {
      flex-shrink: 0;
      display: flex;
      gap: 2px;
      align-items: center;
      opacity: 0.85;
    }

    &:hover .day-item__actions {
      opacity: 1;
    }

    &__label {
      display: block;
      font-size: 13px;
      font-weight: 500;
      line-height: 1.35;
    }

    &__sub {
      display: block;
      margin-top: 2px;
      font-size: 12px;
      color: var(--el-text-color-secondary);
    }

    &__review {
      display: block;
      margin-top: 2px;
      font-size: 11px;
      color: var(--el-text-color-secondary);
    }
  }
</style>
