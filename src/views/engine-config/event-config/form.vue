<template>
  <!-- 事件配置-新增/编辑/复制/查看 -->
  <div class="event-form-page">
    <ElCard shadow="never" class="breadcrumb-card">
      <div class="breadcrumb-content">
        <ElButton text @click="handleBack">
          <ElIcon><ArrowLeft /></ElIcon>
          返回事件配置
        </ElButton>
        <span class="divider">|</span>
        <span class="page-info">{{ pageTitle }}</span>
      </div>
    </ElCard>

    <ElCard shadow="never">
      <ElForm
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="110px"
        :disabled="isView"
        style="max-width: 780px"
      >
        <ElFormItem label="事件名称" prop="name">
          <ElInput v-model="form.name" maxlength="50" show-word-limit />
        </ElFormItem>
        <ElFormItem label="事件类型" prop="eventType">
          <ElSelect v-model="form.eventType" style="width: 240px" @change="onEventTypeChange">
            <ElOption
              v-for="(label, key) in EVENT_TYPE_LABEL"
              :key="key"
              :label="label"
              :value="key"
            />
          </ElSelect>
        </ElFormItem>

        <EventTriggerFields
          v-model:model="form.trigger"
          :event-type="form.eventType"
          :indicators="indicators"
          :ai-actions="aiActions"
        />

        <ElFormItem label="事件概述" prop="summary">
          <ElInput v-model="form.summary" type="textarea" :rows="4" maxlength="500" show-word-limit />
        </ElFormItem>
        <ElFormItem label="状态">
          <ElSwitch
            v-model="form.status"
            active-value="enabled"
            inactive-value="disabled"
            active-text="启用"
            inactive-text="禁用"
          />
        </ElFormItem>
      </ElForm>

      <div v-if="!isView" class="footer-actions">
        <ElButton @click="handleBack">取消</ElButton>
        <ElButton type="primary" :loading="saving" @click="handleSave">保存</ElButton>
      </div>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { ArrowLeft } from '@element-plus/icons-vue'
  import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
  import { computed, onMounted, reactive, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { fetchAiBehaviorList } from '@/api/ai-behavior'
  import { fetchIndicatorOptions, fetchSopEventDetail, saveSopEvent } from '@/api/sop-event'
  import {
    EVENT_TYPE_LABEL,
    type SopEnableStatus,
    type SopEventTrigger,
    type SopEventType
  } from '@/types/sop-event'
  import EventTriggerFields from './EventTriggerFields.vue'

  defineOptions({ name: 'EngineConfigEventConfigForm' })

  type FormMode = 'create' | 'edit' | 'copy' | 'view'

  const route = useRoute()
  const router = useRouter()
  const formRef = ref<FormInstance>()
  const saving = ref(false)
  const dirty = ref(false)
  const loadedSnapshot = ref('')
  const indicators = ref<Array<{ id: string; name: string }>>([])
  const aiActions = ref<string[]>([])

  const mode = computed<FormMode>(() => (route.query.mode as FormMode) || 'create')
  const isView = computed(() => mode.value === 'view')
  const pageTitle = computed(() => {
    const map: Record<FormMode, string> = {
      create: '新增事件',
      edit: '编辑事件',
      copy: '复制事件',
      view: '查看事件'
    }
    return map[mode.value]
  })

  function emptyTrigger(): SopEventTrigger {
    return {
      taskStatus: 'completed',
      overdueEnabled: false,
      overdueOffset: 2,
      overdueUnit: 'hour',
      timeAnchor: 'lesson1_start',
      timeMode: 'before',
      timeOffset: 2,
      timeUnit: 'hour',
      liveLesson: 'lesson1',
      liveAction: 'exit',
      liveOffset: 30,
      liveUnit: 'minute',
      courseLesson: 'lesson1',
      courseStatusKind: 'attend',
      courseStatusValue: 'attended',
      indicatorIds: [],
      claimStatus: 'all_claimed',
      aiAction: '',
      agentAction: 'qa_agent_fail'
    }
  }

  /** 保存前校验触发条件（与 Mock 规则对齐） */
  function assertTriggerValid(): string | null {
    const t = form.trigger
    const type = form.eventType
    if (type === 'task_status') {
      if (!t.taskStatus) return '请填写触发条件'
      if (t.taskStatus === 'incomplete' && t.overdueEnabled) {
        if (t.overdueOffset == null || !t.overdueUnit) return '请填写逾期规则'
      }
    }
    if (type === 'time') {
      if (!t.timeAnchor) return '请填写触发条件'
      if (t.timeAnchor === 'daily_fixed' && !t.dailyTime) return '请填写固定时间'
      if (t.timeAnchor !== 'daily_fixed') {
        if (!t.timeMode) return '请填写触发条件'
        if (t.timeMode !== 'now' && (t.timeOffset == null || !t.timeUnit)) {
          return '请填写时间偏移量'
        }
      }
    }
    if (type === 'live_room') {
      if (!t.liveLesson || !t.liveAction) return '请填写触发条件'
      if (t.liveAction === 'exit' && (t.liveOffset == null || !t.liveUnit)) {
        return '请填写退出直播间偏移量'
      }
    }
    if (type === 'course') {
      if (!t.courseLesson || !t.courseStatusKind || !t.courseStatusValue) {
        return '请填写课程状态'
      }
    }
    if (type === 'claim_indicator') {
      if (!t.indicatorIds?.length || !t.claimStatus) return '请选择指标与领取状态'
    }
    if (type === 'ai_capture' && !t.aiAction) return '请选择捕捉行为'
    if (type === 'agent' && !t.agentAction) return '请选择触发条件'
    return null
  }

  const form = reactive({
    id: 0,
    name: '',
    eventType: 'time' as SopEventType,
    summary: '',
    status: 'enabled' as SopEnableStatus,
    trigger: emptyTrigger()
  })

  const rules: FormRules = {
    name: [{ required: true, message: '请填写事件名称', trigger: 'blur' }],
    eventType: [{ required: true, message: '请选择事件类型', trigger: 'change' }],
    summary: [{ required: true, message: '请填写事件概述', trigger: 'blur' }]
  }

  function onEventTypeChange() {
    form.trigger = emptyTrigger()
  }

  function snapshot() {
    return JSON.stringify({
      name: form.name,
      eventType: form.eventType,
      summary: form.summary,
      status: form.status,
      trigger: form.trigger
    })
  }

  async function loadOptions() {
    try {
      const [indRes, aiRes] = await Promise.all([
        fetchIndicatorOptions(),
        fetchAiBehaviorList({ page: 1, pageSize: 200 })
      ])
      indicators.value = indRes.data
      aiActions.value = (aiRes.data.list || [])
        .filter((i) => i.status === 'enabled')
        .map((i) => i.action)
    } catch {
      indicators.value = []
      aiActions.value = []
    }
  }

  async function loadDetail() {
    const id = Number(route.query.id)
    if (!id) return
    try {
      const res = await fetchSopEventDetail(id)
      const row = res.data
      if (mode.value === 'edit' && row.status === 'enabled') {
        ElMessage.warning('已启用的事件不可编辑')
        router.replace({
          path: '/engine-config/event-config/form',
          query: { mode: 'view', id: String(row.id) }
        })
        return
      }
      form.id = mode.value === 'copy' ? 0 : row.id
      form.name = mode.value === 'copy' ? `${row.name}（副本）` : row.name
      form.eventType = row.eventType
      form.summary = row.summary
      form.status = mode.value === 'copy' ? 'enabled' : row.status
      form.trigger = { ...emptyTrigger(), ...row.trigger }
      loadedSnapshot.value = snapshot()
      dirty.value = false
    } catch (error: any) {
      ElMessage.error(error.message || '加载失败')
    }
  }

  async function handleBack() {
    dirty.value = snapshot() !== loadedSnapshot.value
    if (!isView.value && dirty.value) {
      try {
        await ElMessageBox.confirm(
          '信息修改但未保存，确定要返回吗？返回后未保存数据将丢失',
          '提示',
          { type: 'warning' }
        )
      } catch {
        return
      }
    }
    router.push('/engine-config/event-config')
  }

  async function handleSave() {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return
    const triggerError = assertTriggerValid()
    if (triggerError) {
      ElMessage.warning(triggerError)
      return
    }
    saving.value = true
    try {
      await saveSopEvent({
        id: form.id || undefined,
        name: form.name,
        eventType: form.eventType,
        summary: form.summary,
        status: form.status,
        trigger: { ...form.trigger }
      })
      ElMessage.success('保存成功')
      router.push('/engine-config/event-config')
    } catch (error: any) {
      ElMessage.error(error.message || '保存失败')
    } finally {
      saving.value = false
    }
  }

  onMounted(async () => {
    await loadOptions()
    if (mode.value === 'create') {
      loadedSnapshot.value = snapshot()
      return
    }
    await loadDetail()
  })
</script>

<style lang="scss" scoped>
  .event-form-page {
    padding: 16px;
  }

  .breadcrumb-card {
    margin-bottom: 16px;
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;

    :deep(.el-card__body) {
      display: flex;
      align-items: center;
      height: 60px;
      padding: 0 20px;
    }
  }

  .breadcrumb-content {
    display: flex;
    gap: 12px;
    align-items: center;
  }

  .divider {
    color: var(--el-border-color);
  }

  .page-info {
    font-weight: 600;
  }

  .footer-actions {
    display: flex;
    gap: 12px;
    margin-top: 24px;
    padding-left: 110px;
  }
</style>
