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
        :readonly="isViewMode"
        :lock-scope-fields="scopeLockedByTasks"
      />
    </ElCard>

    <ElCard shadow="never" class="section-card scope-card">
      <template #header>客户圈选</template>
      <SopTemplateScopeCard
        :form="form"
        :readonly="isViewMode"
        :lock-scope-fields="scopeLockedByTasks"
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
            :readonly="isViewMode"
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
              :readonly="isViewMode"
              :template-reach="form.audienceConfig.estimatedReach"
              :template-summary="form.audienceSummary"
              :template-baseline-groups="templateAudienceBaselineGroups"
              :show-tag-time-option="showTagTimeOption"
              :hide-course-time="isCompletedTermYes || isTagTrigger"
              :hide-fixed-time="isTagTrigger"
              @remove="removeTask(task.id)"
              @pick-material="openMaterialPicker(task)"
              @replace-material="(idx) => openReplaceMaterial(task, idx)"
              @schedule-change="onScheduleChange(task)"
            />
            <ElButton
              v-if="!isViewMode"
              type="primary"
              plain
              class="add-task"
              @click="addTask"
              >+ 添加新任务</ElButton
            >
          </div>
        </ElCol>
      </ElRow>
    </ElCard>

    <div v-if="!isViewMode" class="footer-bar">
      <ElButton @click="goBack">取消</ElButton>
      <ElButton type="primary" :loading="saving" @click="save">保存模板</ElButton>
    </div>

    <MaterialPickerDialog
      v-model="materialPickerOpen"
      :materials="materials"
      :groups="materialGroups"
      :single="Boolean(replaceTarget)"
      @picked="onMaterialsPicked"
      @pick="onSingleMaterialPicked"
    />

    <SopOverlapConfirmDialog
      v-model="overlapDialogOpen"
      :self="overlapSelf"
      :others="overlapOthers"
      :results="overlapResults"
      @confirm="doSave"
    />
  </div>
</template>

<script setup lang="ts">
  defineOptions({ name: 'IntelligentSopTemplateEditor' })

  import { computed, nextTick, onMounted, reactive, ref, toRaw, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import {
    fetchIntelliSopMaterialGroups,
    fetchIntelliSopMaterials,
    fetchIntelliSopTemplateDetail,
    fetchIntelliSopTemplates,
    saveIntelliSopTemplate
  } from '@/api/intelligent-sop'
  import type {
    IntelliSopMaterial,
    IntelliSopMaterialGroup,
    IntelliSopTemplate,
    SopTemplateDay,
    SopTemplateTask,
    SopTemplateTaskContent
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
  import SopTemplateScopeCard from './components/SopTemplateScopeCard.vue'
  import SopTemplateDayPanel from './components/SopTemplateDayPanel.vue'
  import SopTemplateTaskCard from './components/SopTemplateTaskCard.vue'
  import MaterialPickerDialog from './components/MaterialPickerDialog.vue'
  import { compareTemplateOverlap } from '@/utils/intelligent-sop-template-overlap'
  import SopOverlapConfirmDialog from './components/SopOverlapConfirmDialog.vue'

  const route = useRoute()
  const router = useRouter()
  const saving = ref(false)
  const activeDay = ref(1)
  const materials = ref<IntelliSopMaterial[]>([])
  const materialGroups = ref<IntelliSopMaterialGroup[]>([])
  const materialPickerOpen = ref(false)
  const pickerTask = ref<SopTemplateTask | null>(null)
  const replaceTarget = ref<{ task: SopTemplateTask; contentIndex: number } | null>(null)
  const basicInfoRef = ref<InstanceType<typeof SopTemplateBasicInfoForm> | null>(null)
  const overlapDialogOpen = ref(false)
  const overlapSelf = ref<IntelliSopTemplate | null>(null)
  const overlapOthers = ref<IntelliSopTemplate[]>([])
  const overlapResults = ref<ReturnType<typeof compareTemplateOverlap>>([])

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
  const isCopy = computed(() => isNew.value && Boolean(route.query.copyFrom))
  const isViewMode = computed(() => String(route.query.mode || '') === 'view')
  /**
   * 模板已产生任务后锁定「课程类型 / 适用期型 / 期次状态 / 触发条件」。
   * 复制模板（copyFrom）是新建，不继承锁定。
   */
  const scopeLockedByTasks = computed(
    () => !isNew.value && Boolean(form.hasGeneratedTasks) && !isViewMode.value
  )
  const pageTitle = computed(() => {
    const name = form.name?.trim()
    if (isViewMode.value) return name || '私聊SOP模板'
    if (name) return name
    if (isCopy.value) return '复制私聊SOP模板'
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
  const isCompletedTermYes = computed(() => form.scope.isCompletedTerm === 'yes')
  /** 标签触发时，所有任务日的子任务发送时间都只用「打标签时间」 */
  const showTagTimeOption = computed(() => isTagTrigger.value)

  function dayAllowsTagTime(_day: SopTemplateDay) {
    return isTagTrigger.value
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
    // 「客户圈选」确认为独立卡片后，范围变更仍需联动触发条件的可选口径
    basicInfoRef.value?.normalizePlanStart()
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
    if (isViewMode.value) return
    if (!ensureTaskContentCapacity(task)) return
    replaceTarget.value = null
    pickerTask.value = task
    materialPickerOpen.value = true
  }

  function openReplaceMaterial(task: SopTemplateTask, contentIndex: number) {
    if (isViewMode.value) return
    const row = task.contents[contentIndex]
    if (!row?.materialId || row.deleted) return
    replaceTarget.value = { task, contentIndex }
    pickerTask.value = task
    materialPickerOpen.value = true
  }

  function applyMaterialToContent(content: SopTemplateTaskContent, mat: IntelliSopMaterial) {
    const next = taskContentFromMaterial(mat)
    content.kind = next.kind
    content.materialId = next.materialId
    content.materialName = next.materialName
    content.preview = next.preview
    content.rawContent = next.rawContent
    content.needReviewBeforeSend = next.needReviewBeforeSend
    content.deleted = false
  }

  function countSameMaterialInTemplate(materialId: string) {
    let n = 0
    form.days.forEach((day) => {
      day.tasks.forEach((task) => {
        task.contents.forEach((c) => {
          if (!c.deleted && c.materialId === materialId) n += 1
        })
      })
    })
    return n
  }

  function replaceAllSameMaterial(oldMaterialId: string, mat: IntelliSopMaterial) {
    form.days.forEach((day) => {
      day.tasks.forEach((task) => {
        task.contents.forEach((c) => {
          if (!c.deleted && c.materialId === oldMaterialId) applyMaterialToContent(c, mat)
        })
      })
    })
  }

  /** 替换模式（single）下选择器触发 pick（单个素材），统一转成数组复用替换逻辑 */
  function onSingleMaterialPicked(mat: IntelliSopMaterial) {
    onMaterialsPicked([mat])
  }

  async function onMaterialsPicked(items: IntelliSopMaterial[]) {
    const mat = items[0]
    if (!mat) return

    if (replaceTarget.value) {
      const { task, contentIndex } = replaceTarget.value
      const current = task.contents[contentIndex]
      if (!current) {
        replaceTarget.value = null
        return
      }
      const oldId = current.materialId || ''
      const oldName = current.materialName || '素材'
      const sameCount = oldId ? countSameMaterialInTemplate(oldId) : 1
      if (sameCount > 1 && oldId) {
        try {
          await ElMessageBox.confirm(
            `本 SOP 中共有 ${sameCount} 处引用同一素材「${oldName}」。\n是否同步全部替换为「${mat.title || mat.name}」？`,
            '同素材同步替换',
            {
              type: 'warning',
              confirmButtonText: '全部同步替换',
              cancelButtonText: '仅替换当前',
              distinguishCancelAndClose: true,
              dangerouslyUseHTMLString: false
            }
          )
          replaceAllSameMaterial(oldId, mat)
          ElMessage.success(`已全部同步替换 ${sameCount} 处素材`)
        } catch (action) {
          if (action === 'cancel') {
            applyMaterialToContent(current, mat)
            ElMessage.success('已仅替换当前素材')
          }
          // close：取消本次替换，不改动
        }
      } else {
        applyMaterialToContent(current, mat)
        ElMessage.success('已替换当前素材')
      }
      replaceTarget.value = null
      return
    }

    const task = pickerTask.value
    if (!task || !items.length) return
    const existingIds = new Set(
      task.contents.filter((c) => c.materialId).map((c) => c.materialId as string)
    )
    let skipped = 0
    let added = 0
    for (const item of items) {
      if (existingIds.has(item.id)) {
        skipped++
        continue
      }
      if (task.contents.length >= SOP_TASK_MAX_CONTENTS) {
        ElMessage.warning(`同一任务最多 ${SOP_TASK_MAX_CONTENTS} 条，已添加 ${added} 条`)
        break
      }
      task.contents.push(taskContentFromMaterial(item))
      existingIds.add(item.id)
      added++
    }
    if (skipped > 0) ElMessage.info('已跳过本任务中已存在的素材')
  }

  /** 原型演示：新建模板预置两个任务和一处「同一素材被引用 2 次」的场景，便于演示同素材替换弹窗 */
  function seedReplaceDemo(template: IntelliSopTemplate, mats: IntelliSopMaterial[]) {
    const day = template.days[0]
    if (!day || !mats.length) return
    const shared = mats.find((m) => m.id === 'm-text-2') || mats[0]
    const extra = mats.find((m) => m.id === 'm-img-1') || mats[1] || shared
    const task1 = createEmptyTask(1, day.dayIndex)
    task1.name = '理念期·课前催到课'
    task1.contents = [taskContentFromMaterial(shared)]
    const task2 = createEmptyTask(2, day.dayIndex)
    task2.name = '售卖期·行情跟进'
    task2.contents = [taskContentFromMaterial(shared), taskContentFromMaterial(extra)]
    day.tasks = [task1, task2]
    template.taskCount = day.tasks.length
  }

  function cloneTemplateAsNew(source: IntelliSopTemplate): IntelliSopTemplate {
    const cloned = structuredClone(source) as IntelliSopTemplate
    cloned.id = ''
    const baseName = (source.name || '未命名模板').replace(/-副本$/, '')
    cloned.name = `${baseName}-副本`.slice(0, 20)
    cloned.status = 'disabled'
    cloned.updatedAt = ''
    cloned.updater = undefined
    cloned.days = (cloned.days || []).map((day, di) => ({
      ...day,
      tasks: (day.tasks || []).map((task, ti) => ({
        ...task,
        id: `task-copy-${di}-${ti}-${Date.now()}`,
        contents: (task.contents || []).map((c, ci) => ({
          ...c,
          id: `c-copy-${di}-${ti}-${ci}-${Date.now()}`
        }))
      }))
    }))
    return cloned
  }

  async function applyTemplateDetail(data: IntelliSopTemplate) {
    Object.assign(form, data)
    form.instanceNameSuffix = normalizeInstanceNameSuffix(data.instanceNameSuffix)
    form.scope = reactive(normalizeTemplateScope(data.scope ?? defaultTemplateScope()))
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

  async function load() {
    const id = String(route.params.id || '')
    const copyFrom = String(route.query.copyFrom || '')
    const [mat, grp] = await Promise.all([
      fetchIntelliSopMaterials(),
      fetchIntelliSopMaterialGroups()
    ])
    materials.value = mat.data
    materialGroups.value = grp.data
    if (id === 'new' && copyFrom) {
      const res = await fetchIntelliSopTemplateDetail(copyFrom)
      await applyTemplateDetail(cloneTemplateAsNew(res.data))
      ElMessage.success('已复制模板，请确认后保存为新模板')
      return
    }
    if (id === 'new') {
      Object.assign(form, emptyTemplate())
      form.scope = reactive(defaultTemplateScope())
      seedReplaceDemo(form, materials.value)
      await nextTick()
      basicInfoRef.value?.normalizePlanStart()
      basicInfoRef.value?.applyScopeNormalize()
      return
    }
    const res = await fetchIntelliSopTemplateDetail(id)
    await applyTemplateDetail(res.data)
  }

  /**
   * 保存前检查用户重叠：只要用户重叠就提示，不阻断。
   * 弹窗逐条列出重合模板名称，确认后照常保存；各模板独立执行、不做限流。
   */
  async function checkOverlapThenSave() {
    try {
      const res = await fetchIntelliSopTemplates()
      const others = (res.data || []).filter((t) => t.id !== form.id)
      const results = compareTemplateOverlap(form, others)
      if (!results.length) {
        await doSave()
        return
      }
      // form 为 reactive Proxy，structuredClone 无法克隆，改用 toRaw + JSON 深拷贝
      overlapSelf.value = JSON.parse(JSON.stringify(toRaw(form))) as IntelliSopTemplate
      overlapOthers.value = others
      overlapResults.value = results
      overlapDialogOpen.value = true
    } catch {
      // 重叠检测失败不阻断正常保存
      await doSave()
    }
  }

  async function save() {
    if (isViewMode.value) return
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
    await checkOverlapThenSave()
  }

  async function doSave() {
    if (isViewMode.value) return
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
    /* ElCard 默认 overflow:hidden 会让内部 sticky 失效（退化为普通流），需放开 */
    overflow: visible;
  }

  /* 需求6：滚动到「任务设置」后卡片头吸顶，左「任务日」/ 右「私聊子任务」双栏各自滚动 */
  .task-settings-card :deep(.el-card__header) {
    position: sticky;
    top: 0;
    z-index: 6;
    background: var(--el-card-bg-color);
    border-bottom: 1px solid var(--el-border-color-lighter);
  }

  .task-settings-card :deep(.el-card__body) {
    display: flex;
    flex-direction: column;
  }

  /* 需求6：任务设置区域限定为一屏高度，左「任务日」/ 右「私聊子任务」各自独立滚动，互不影响 */
  .task-settings-card .editor-body {
    flex: 1;
    height: calc(100vh - 330px);
    min-height: 340px;
    margin-top: 0;
    overflow: hidden;
  }

  .task-settings-card .editor-body :deep(.el-col) {
    height: 100%;
    overflow-y: auto;
  }

  .task-channel {
    min-height: 200px;

    &__title {
      position: sticky;
      top: 0;
      z-index: 2;
      margin-bottom: 12px;
      padding-bottom: 8px;
      font-size: 13px;
      font-weight: 600;
      color: var(--el-text-color-primary);
      background: var(--el-bg-color);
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

  /* 需求5：保存 / 取消吸底展示 */
  .footer-bar {
    position: sticky;
    bottom: 0;
    z-index: 8;
    display: flex;
    gap: 12px;
    justify-content: flex-end;
    padding: 14px 20px;
    background: var(--el-bg-color);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 12px;
    box-shadow: 0 -2px 10px rgb(0 0 0 / 6%);
  }
</style>
