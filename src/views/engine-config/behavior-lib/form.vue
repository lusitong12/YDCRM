<template>
  <!-- 行为库-新增/编辑/复制/查看 -->
  <div class="behavior-form-page">
    <ElCard shadow="never" class="breadcrumb-card">
      <div class="breadcrumb-content">
        <ElButton text @click="handleBack">
          <ElIcon><ArrowLeft /></ElIcon>
          返回行为库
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
        style="max-width: 720px"
      >
        <div class="section-title">基础信息</div>
        <ElFormItem label="行为名称" prop="name">
          <ElInput v-model="form.name" maxlength="50" show-word-limit placeholder="请填写行为名称" />
        </ElFormItem>
        <ElFormItem label="处理角色" prop="handlerRole">
          <ElRadioGroup v-model="form.handlerRole" @change="onHandlerRoleChange">
            <ElRadio value="manual">人工处理</ElRadio>
            <ElRadio value="system">系统处理</ElRadio>
          </ElRadioGroup>
        </ElFormItem>
        <ElFormItem label="行为类型" prop="behaviorType">
          <ElSelect v-model="form.behaviorType" style="width: 240px" @change="onBehaviorTypeChange">
            <ElOption
              v-for="opt in behaviorTypeOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="行为概述" prop="summary">
          <ElInput
            v-model="form.summary"
            type="textarea"
            :rows="4"
            maxlength="500"
            show-word-limit
            placeholder="请填写行为概述"
          />
        </ElFormItem>
        <ElFormItem label="状态" prop="status">
          <ElSwitch
            v-model="form.status"
            active-value="enabled"
            inactive-value="disabled"
            active-text="启用"
            inactive-text="禁用"
          />
        </ElFormItem>

        <div class="section-title">行为定义</div>
        <ElFormItem label="指标类型" prop="metricType">
          <ElSelect v-model="form.metricType" style="width: 280px">
            <ElOption
              v-for="opt in metricOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem
          v-if="form.metricType === 'call_duration'"
          label="条件规则"
          prop="conditionRule"
          required
        >
          <div class="rule-row">
            <ElSelect v-model="form.conditionRule.operator" style="width: 120px">
              <ElOption label="大于" value="gt" />
              <ElOption label="小于" value="lt" />
              <ElOption label="等于" value="eq" />
              <ElOption label="大于等于" value="gte" />
              <ElOption label="小于等于" value="lte" />
            </ElSelect>
            <ElInputNumber
              v-model="form.conditionRule.offset"
              :min="0"
              :max="9999"
              :controls="false"
              :precision="0"
              style="width: 120px"
            />
            <ElSelect v-model="form.conditionRule.unit" style="width: 100px">
              <ElOption label="秒" value="second" />
              <ElOption label="分" value="minute" />
              <ElOption label="小时" value="hour" />
              <ElOption label="天" value="day" />
            </ElSelect>
          </div>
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
  import { fetchSopBehaviorDetail, saveSopBehavior } from '@/api/sop-behavior'
  import type {
    BehaviorHandlerRole,
    BehaviorMetricType,
    BehaviorType,
    CompareOperator,
    SopEnableStatus,
    TimeUnit
  } from '@/types/sop-behavior'

  defineOptions({ name: 'EngineConfigBehaviorLibForm' })

  type FormMode = 'create' | 'edit' | 'copy' | 'view'

  const route = useRoute()
  const router = useRouter()
  const formRef = ref<FormInstance>()
  const saving = ref(false)
  const dirty = ref(false)
  const loadedSnapshot = ref('')

  const mode = computed<FormMode>(() => (route.query.mode as FormMode) || 'create')
  const isView = computed(() => mode.value === 'view')
  const pageTitle = computed(() => {
    const map: Record<FormMode, string> = {
      create: '新增行为',
      edit: '编辑行为',
      copy: '复制行为',
      view: '查看行为'
    }
    return map[mode.value]
  })

  const form = reactive({
    id: 0,
    name: '',
    handlerRole: 'manual' as BehaviorHandlerRole,
    behaviorType: 'outbound_call' as BehaviorType,
    summary: '',
    status: 'enabled' as SopEnableStatus,
    metricType: 'call_duration' as BehaviorMetricType,
    conditionRule: {
      operator: 'gte' as CompareOperator,
      offset: 60,
      unit: 'second' as TimeUnit
    }
  })

  const behaviorTypeOptions = computed(() => {
    if (form.handlerRole === 'manual') {
      return [{ label: '外呼任务', value: 'outbound_call' as BehaviorType }]
    }
    return [
      { label: '逾期打标', value: 'overdue_tag' as BehaviorType },
      { label: '取消任务', value: 'cancel_task' as BehaviorType }
    ]
  })

  const metricOptions = computed(() => {
    if (form.behaviorType === 'outbound_call') {
      return [{ label: '外呼/企微通话时长', value: 'call_duration' as BehaviorMetricType }]
    }
    if (form.behaviorType === 'overdue_tag') {
      return [{ label: '原任务打逾期标签', value: 'tag_overdue' as BehaviorMetricType }]
    }
    return [{ label: '原任务自动取消', value: 'auto_cancel' as BehaviorMetricType }]
  })

  const rules: FormRules = {
    name: [{ required: true, message: '请填写行为名称', trigger: 'blur' }],
    handlerRole: [{ required: true, message: '请选择处理类型', trigger: 'change' }],
    behaviorType: [{ required: true, message: '请选择行为类型', trigger: 'change' }],
    summary: [{ required: true, message: '请填写行为概述', trigger: 'blur' }],
    metricType: [{ required: true, message: '请选择指标类型', trigger: 'change' }],
    conditionRule: [
      {
        validator: (_r, _v, cb) => {
          if (form.metricType !== 'call_duration') return cb()
          const rule = form.conditionRule
          if (!rule.operator || rule.offset == null || !rule.unit) {
            return cb(new Error('请填写条件规则'))
          }
          cb()
        },
        trigger: 'change'
      }
    ]
  }

  function onHandlerRoleChange() {
    form.behaviorType = behaviorTypeOptions.value[0].value
    onBehaviorTypeChange()
  }

  function onBehaviorTypeChange() {
    form.metricType = metricOptions.value[0].value
  }

  function snapshot() {
    return JSON.stringify({
      name: form.name,
      handlerRole: form.handlerRole,
      behaviorType: form.behaviorType,
      summary: form.summary,
      status: form.status,
      metricType: form.metricType,
      conditionRule: form.conditionRule
    })
  }

  function markDirtyWatch() {
    dirty.value = snapshot() !== loadedSnapshot.value
  }

  async function loadDetail() {
    const id = Number(route.query.id)
    if (!id) return
    try {
      const res = await fetchSopBehaviorDetail(id)
      const row = res.data
      form.id = mode.value === 'copy' ? 0 : row.id
      form.name = mode.value === 'copy' ? `${row.name}（副本）` : row.name
      form.handlerRole = row.handlerRole
      form.behaviorType = row.behaviorType
      form.summary = row.summary
      form.status = mode.value === 'copy' ? 'enabled' : row.status
      form.metricType = row.metricType
      if (row.conditionRule) {
        form.conditionRule = { ...row.conditionRule }
      }
      if (mode.value === 'edit' && row.status === 'enabled') {
        ElMessage.warning('已启用的行为不可编辑')
        router.replace({
          path: '/engine-config/behavior-lib/form',
          query: { mode: 'view', id: String(row.id) }
        })
        return
      }
      loadedSnapshot.value = snapshot()
      dirty.value = false
    } catch (error: any) {
      ElMessage.error(error.message || '加载失败')
    }
  }

  async function handleBack() {
    markDirtyWatch()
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
    router.push('/engine-config/behavior-lib')
  }

  async function handleSave() {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return
    saving.value = true
    try {
      await saveSopBehavior({
        id: form.id || undefined,
        name: form.name,
        handlerRole: form.handlerRole,
        behaviorType: form.behaviorType,
        summary: form.summary,
        status: form.status,
        metricType: form.metricType,
        conditionRule:
          form.metricType === 'call_duration' ? { ...form.conditionRule } : undefined
      })
      ElMessage.success('保存成功')
      dirty.value = false
      router.push('/engine-config/behavior-lib')
    } catch (error: any) {
      ElMessage.error(error.message || '保存失败')
    } finally {
      saving.value = false
    }
  }

  onMounted(async () => {
    if (mode.value === 'create') {
      loadedSnapshot.value = snapshot()
      return
    }
    await loadDetail()
  })
</script>

<style lang="scss" scoped>
  .behavior-form-page {
    padding: 16px;
  }

  .breadcrumb-card {
    flex-shrink: 0;
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;
    margin-bottom: 16px;

    :deep(.el-card__body) {
      padding: 0 20px;
      height: 60px;
      display: flex;
      align-items: center;
    }
  }

  .breadcrumb-content {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .divider {
    color: var(--el-border-color);
  }

  .page-info {
    font-weight: 600;
    color: var(--el-text-color-primary);
  }

  .section-title {
    margin: 8px 0 16px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }

  .rule-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }

  .footer-actions {
    display: flex;
    gap: 12px;
    margin-top: 24px;
    padding-left: 110px;
  }
</style>
