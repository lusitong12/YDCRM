<template>
  <div class="crm-list-page template-editor">
    <ElPageHeader @back="goBack">
      <template #content>
        <span class="title">{{ pageTitle }}</span>
      </template>
    </ElPageHeader>

    <ElCard shadow="never" class="section-card section-card-first">
      <template #header>基本信息</template>
      <SopTemplateBasicInfoForm
        ref="basicInfoRef"
        v-model="form"
        plan-start-label="触发条件"
        enable-tag-trigger
        @scope-change="onBasicScopeChange"
      />
    </ElCard>

    <ElCard shadow="never" class="section-card task-settings-card">
      <template #header>任务设置</template>
      <ElRow :gutter="16" class="editor-body">
        <ElCol :span="7">
          <SopTemplateDayPanel
            v-model:days="form.days"
            :active-day="activeDay"
            :scope="form.scope"
            :restrict-to-plan-start="isTagTrigger"
            @select="activeDay = $event"
            @created="onTaskDayChanged"
            @removed="onTaskDayChanged"
          />
        </ElCol>
        <ElCol :span="17">
          <div class="task-channel">
            <div class="task-channel__title">私聊子任务</div>
            <SopTemplateTaskCard
              v-for="task in currentTasks"
              :key="task.id"
              :task="task"
              :day-index="activeDay"
              :template-reach="form.audienceConfig.estimatedReach"
              :template-summary="form.audienceSummary"
              :template-baseline-groups="templateAudienceBaselineGroups"
              :show-tag-time-option="showTagTimeOption"
              @remove="removeTask(task.id)"
              @pick-material="openMaterialPicker(task)"
              @schedule-change="onScheduleChange(task)"
            />
            <ElButton type="primary" plain class="add-task" @click="addTask">+ 添加新任务</ElButton>
          </div>
        </ElCol>
      </ElRow>
    </ElCard>

    <div class="footer-bar">
      <ElButton @click="goBack">取消</ElButton>
      <ElButton type="primary" :loading="saving" @click="save">保存模板</ElButton>
    </div>

    <MaterialPickerDialog
      v-model="materialPickerOpen"
      :materials="materials"
      :groups="materialGroups"
      @picked="onMaterialsPicked"
    />
  </div>
</template>

<script setup lang="ts">
  defineOptions({ name: 'IntelligentSopTemplateEditor' })

  import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { ElMessage } from 'element-plus'
  import {
    fetchIntelliSopMaterialGroups,
    fetchIntelliSopMaterials,
    fetchIntelliSopTemplateDetail,
    saveIntelliSopTemplate
  } from '@/api/intelligent-sop'
  import type {
    IntelliSopMaterial,
    IntelliSopMaterialGroup,
    IntelliSopTemplate,
    SopTemplateDay,
    SopTemplateTask
  } from '@/types/intelligent-sop'
  import {
    createEmptyTask,
    normalizeTemplateTask,
    patchScheduleAnchor,
    resolveSendTimeToken
  } from '@/utils/intelligent-sop-schedule'
  import {
    SOP_TASK_MAX_CONTENTS,
    taskContentFromMaterial
  } from '@/utils/intelligent-sop-task-content'
  import {
    defaultTemplateScope,
    normalizeTemplateScope
  } from '@/constants/intelligent-sop-template-scope'
  import { normalizeInstanceNameSuffix } from '@/constants/intelligent-sop-instance-name'
  import {
    defaultPlanStartBaseAnchor,
    defaultPlanStartExecMode,
    defaultPlanStartOffsetDays,
    formatPlanStartHint
  } from '@/constants/intelligent-sop-plan-start'
  import { defaultExecConfig } from '@/constants/intelligent-sop-exec-config'
  import {
    defaultAudienceConfig,
    ensureConditionGroups,
    findTaskAudienceBaselineDuplicate,
    formatAudienceSummary,
    formatConditionLabel,
    normalizeAudienceConfig
  } from '@/constants/sop-audience-filter'
  import { ensureTaskAudienceConditionGroups } from '@/constants/sop-audience-task-extra'
  import {
    createTemplateDay,
    normalizeTemplateDays
  } from '@/constants/intelligent-sop-day-schedule'
  import {
    defaultTaskGenRemindConfig,
    normalizeTaskGenRemindConfig
  } from '@/constants/intelligent-sop-task-gen-remind'
  import SopTemplateBasicInfoForm from './components/SopTemplateBasicInfoForm.vue'
  import SopTemplateDayPanel from './components/SopTemplateDayPanel.vue'
  import SopTemplateTaskCard from './components/SopTemplateTaskCard.vue'
  import MaterialPickerDialog from './components/MaterialPickerDialog.vue'

  const route = useRoute()
  const router = useRouter()
  const saving = ref(false)
  const activeDay = ref(1)
  const materials = ref<IntelliSopMaterial[]>([])
  const materialGroups = ref<IntelliSopMaterialGroup[]>([])
  const materialPickerOpen = ref(false)
  const pickerTask = ref<SopTemplateTask | null>(null)
  const basicInfoRef = ref<InstanceType<typeof SopTemplateBasicInfoForm> | null>(null)

  const emptyTemplate = (): IntelliSopTemplate => ({
    id: '',
    name: '',
    instanceNameSuffix: normalizeInstanceNameSuffix(''),
    creator: '',
    audienceSummary: formatAudienceSummary(defaultAudienceConfig()),
    audienceConfig: defaultAudienceConfig(),
    scope: reactive(defaultTemplateScope()),
    execConfig: defaultExecConfig(),
    objectRule: 'static',
    sendMode: 'precise',
    planStartExecMode: defaultPlanStartExecMode('训练营'),
    planStartDatetime: '',
    planStartOffsetDays: defaultPlanStartOffsetDays(),
    planStartBaseAnchor: defaultPlanStartBaseAnchor('训练营'),
    plannedStartHint: formatPlanStartHint('训练营', 0, 'inbound_start', 'inbound_start'),
    taskGenRemind: defaultTaskGenRemindConfig(),
    status: 'enabled',
    dayCount: 1,
    taskCount: 0,
    updatedAt: '',
    days: [createTemplateDay(1, 0)]
  })

  const form = reactive<IntelliSopTemplate>(emptyTemplate())
  const isNew = computed(() => String(route.params.id || '') === 'new')
  const pageTitle = computed(() => {
    const name = form.name?.trim()
    if (name) return name
    return isNew.value ? '新增私聊SOP模板' : '编辑私聊SOP模板'
  })

  const templateAudienceBaselineGroups = computed(() => {
    const cfg = normalizeAudienceConfig(form.audienceConfig)
    if (cfg.selectMode !== 'condition') return []
    return ensureConditionGroups(cfg)
  })

  const currentDay = computed(() => form.days.find((d) => d.dayIndex === activeDay.value))
  const currentTasks = computed(() => currentDay.value?.tasks ?? [])
  const isTagTrigger = computed(() => form.planStartExecMode === 'tag_trigger')
  const isCurrentDayTriggerDay = computed(() => {
    const day = currentDay.value
    if (!day) return false
    const schedule = day.schedule
    if (!schedule || schedule.anchorType !== 'plan_start_offset') return false
    return (schedule.planOffsetDays ?? 0) === 0
  })
  const showTagTimeOption = computed(() => isTagTrigger.value && isCurrentDayTriggerDay.value)

  function dayAllowsTagTime(day: SopTemplateDay) {
    if (!isTagTrigger.value) return false
    const schedule = day.schedule
    if (!schedule || schedule.anchorType !== 'plan_start_offset') return false
    return (schedule.planOffsetDays ?? 0) === 0
  }

  function normalizeAllTasks() {
    form.days.forEach((day) => {
      const allowTagTime = dayAllowsTagTime(day)
      day.tasks.forEach((task) => {
        if (!allowTagTime && task.schedule?.anchor === 'tag_time') {
          patchScheduleAnchor(task.schedule, 'plan_start')
        }
        normalizeTemplateTask(task, day.dayIndex)
      })
    })
  }

  function onBasicScopeChange() {
    normalizeTemplateDays(form.days, form.scope)
  }

  /** 切到标签触发时，任务日时间条件统一为相对触发日；切走时清掉打标签时间锚点 */
  watch(isTagTrigger, (only) => {
    if (!only) {
      normalizeAllTasks()
      return
    }
    form.days.forEach((day, index) => {
      const offset = day.schedule?.planOffsetDays
      day.schedule = {
        anchorType: 'plan_start_offset',
        planOffsetDays: Math.max(0, offset ?? index)
      }
    })
    normalizeAllTasks()
  })

  watch(
    () =>
      form.days.map((d) => [d.dayIndex, d.schedule?.anchorType, d.schedule?.planOffsetDays ?? 0]),
    () => normalizeAllTasks()
  )

  function goBack() {
    router.push('/intelligent-sop/sop')
  }

  function onTaskDayChanged(dayIndex: number) {
    activeDay.value = dayIndex
    normalizeAllTasks()
  }

  function addTask() {
    const day = currentDay.value
    if (!day) return
    const order = day.tasks.length + 1
    day.tasks.push(createEmptyTask(order, day.dayIndex))
  }

  function removeTask(taskId: string) {
    const day = currentDay.value
    if (!day) return
    day.tasks = day.tasks.filter((t) => t.id !== taskId)
  }

  function onScheduleChange(task: SopTemplateTask) {
    const day = currentDay.value
    if (!day) return
    task.sendTime = resolveSendTimeToken(task.schedule, day.dayIndex)
  }

  function ensureTaskContentCapacity(task: SopTemplateTask, addCount = 1) {
    if (task.contents.length + addCount <= SOP_TASK_MAX_CONTENTS) return true
    ElMessage.warning(`同一任务最多 ${SOP_TASK_MAX_CONTENTS} 条发送内容`)
    return false
  }

  function openMaterialPicker(task: SopTemplateTask) {
    if (!ensureTaskContentCapacity(task)) return
    pickerTask.value = task
    materialPickerOpen.value = true
  }

  function onMaterialsPicked(items: IntelliSopMaterial[]) {
    const task = pickerTask.value
    if (!task || !items.length) return
    const existingIds = new Set(
      task.contents.filter((c) => c.materialId).map((c) => c.materialId as string)
    )
    let skipped = 0
    let added = 0
    for (const mat of items) {
      if (existingIds.has(mat.id)) {
        skipped++
        continue
      }
      if (task.contents.length >= SOP_TASK_MAX_CONTENTS) {
        ElMessage.warning(`同一任务最多 ${SOP_TASK_MAX_CONTENTS} 条，已添加 ${added} 条`)
        break
      }
      task.contents.push(taskContentFromMaterial(mat))
      existingIds.add(mat.id)
      added++
    }
    if (skipped > 0) ElMessage.info('已跳过本任务中已存在的素材')
  }

  async function load() {
    const id = String(route.params.id || '')
    const [mat, grp] = await Promise.all([
      fetchIntelliSopMaterials(),
      fetchIntelliSopMaterialGroups()
    ])
    materials.value = mat.data
    materialGroups.value = grp.data
    if (id === 'new') {
      Object.assign(form, emptyTemplate())
      form.scope = reactive(defaultTemplateScope())
      await nextTick()
      basicInfoRef.value?.normalizePlanStart()
      return
    }
    const res = await fetchIntelliSopTemplateDetail(id)
    Object.assign(form, res.data)
    form.instanceNameSuffix = normalizeInstanceNameSuffix(res.data.instanceNameSuffix)
    form.scope = reactive(normalizeTemplateScope(res.data.scope ?? defaultTemplateScope()))
    if (!form.audienceConfig) {
      form.audienceConfig = defaultAudienceConfig()
    } else {
      Object.assign(form.audienceConfig, normalizeAudienceConfig(form.audienceConfig))
    }
    if (!form.execConfig) form.execConfig = defaultExecConfig()
    form.sendMode = 'precise'
    form.taskGenRemind = normalizeTaskGenRemindConfig(form.taskGenRemind)
    await nextTick()
    basicInfoRef.value?.applyScopeNormalize()
    basicInfoRef.value?.normalizePlanStart()
    normalizeTemplateDays(form.days, form.scope)
    form.audienceSummary = formatAudienceSummary(form.audienceConfig)
    normalizeAllTasks()
    activeDay.value = form.days[0]?.dayIndex ?? 1
  }

  async function save() {
    const basicError = basicInfoRef.value?.prepareForSave()
    if (basicError) {
      ElMessage.warning(basicError)
      return
    }
    for (const day of form.days) {
      for (const task of day.tasks) {
        if (!task.name?.trim()) {
          ElMessage.warning(`任务日 ${day.dayIndex} 存在未填写的任务名称`)
          return
        }
      }
    }
    const baselineGroups = templateAudienceBaselineGroups.value
    for (const day of form.days) {
      for (const task of day.tasks) {
        const extra = task.taskAudienceExtra
        if (!extra?.enabled || !baselineGroups.length) continue
        const dup = findTaskAudienceBaselineDuplicate(
          ensureTaskAudienceConditionGroups(extra),
          baselineGroups
        )
        if (dup) {
          ElMessage.warning(
            `子任务「${task.name}」不可与基本信息重复：${formatConditionLabel(dup)}`
          )
          return
        }
      }
    }
    normalizeTemplateDays(form.days, form.scope)
    normalizeAllTasks()
    saving.value = true
    try {
      await saveIntelliSopTemplate({ ...form, days: form.days as SopTemplateDay[] })
      ElMessage.success('模板已保存')
      goBack()
    } finally {
      saving.value = false
    }
  }

  onMounted(load)
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .crm-list-page.template-editor {
    height: auto;
    min-height: 0;
    overflow: visible;
    padding-bottom: 8px;
  }

  .title {
    font-weight: 600;
  }

  .section-card {
    flex-shrink: 0;
    margin-top: 12px;
  }

  .section-card-first {
    margin-top: 0;
  }

  .section-card :deep(.el-card__body) {
    overflow: visible;
  }

  .section-card :deep(.el-card__header) {
    padding: 14px 20px;
    font-size: 14px;
    font-weight: 600;
    color: var(--el-text-color-primary);
    border-bottom: 1px solid var(--el-border-color-lighter);
  }

  .task-settings-card {
    margin-bottom: 8px;
  }

  .task-channel {
    min-height: 200px;

    &__title {
      margin-bottom: 12px;
      padding-bottom: 8px;
      font-size: 13px;
      font-weight: 600;
      color: var(--el-text-color-primary);
      border-bottom: 1px solid var(--el-border-color-lighter);
    }
  }

  .instance-name-rule {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
    width: 100%;

    &__class {
      flex-shrink: 0;
      font-size: 14px;
      color: var(--el-text-color-regular);
      white-space: nowrap;
    }

    &__plus {
      flex-shrink: 0;
      color: var(--el-text-color-secondary);
    }

    &__suffix {
      flex: 1;
      min-width: 160px;
      max-width: 320px;
    }
  }

  .compact-item :deep(.el-form-item__label) {
    font-weight: 500;
  }

  .editor-body {
    margin-top: 0;
  }

  .add-task {
    width: 100%;
    margin-top: 8px;
  }

  .footer-bar {
    display: flex;
    gap: 12px;
    justify-content: flex-end;
    padding: 16px 0;
  }
</style>
