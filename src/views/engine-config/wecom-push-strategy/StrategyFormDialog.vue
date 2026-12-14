<template>
  <ElDialog
    :model-value="visible"
    :title="title"
    width="820px"
    destroy-on-close
    @update:model-value="emit('update:visible', $event)"
  >
    <ElScrollbar max-height="65vh">
      <ElForm
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="130px"
        :disabled="mode === 'view'"
      >
        <ElFormItem label="策略名称" prop="name">
          <ElInput v-model="form.name" maxlength="50" show-word-limit placeholder="请输入策略名称" />
        </ElFormItem>
        <ElFormItem label="规则类型" prop="ruleType">
          <ElSelect v-model="form.ruleType" style="width: 100%" @change="onRuleTypeChange">
            <ElOption
              v-for="(label, value) in RULE_TYPE_LABEL"
              :key="value"
              :label="label"
              :value="value"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="触发时间" prop="triggerMode">
          <ElRadioGroup v-model="form.triggerMode">
            <ElRadio
              v-for="opt in triggerOptions"
              :key="opt.value"
              :value="opt.value"
              :disabled="triggerOptions.length === 1"
            >
              {{ opt.label }}
            </ElRadio>
          </ElRadioGroup>
        </ElFormItem>

        <ElDivider content-position="left">推送计划（最多 20 条）</ElDivider>
        <div v-for="(plan, index) in form.plans" :key="plan.id" class="plan-block">
          <div class="plan-title">
            <span>计划 {{ index + 1 }}</span>
            <ElButton
              link
              type="danger"
              :disabled="mode === 'view' || form.plans.length <= 1"
              @click="removePlan(index)"
            >
              删除
            </ElButton>
          </div>
          <ElFormItem label="时间类型" :required="true">
            <ElRadioGroup v-model="plan.timeType">
              <ElRadio value="after_trigger">按触发时间</ElRadio>
              <ElRadio value="fixed_time">按固定时间</ElRadio>
            </ElRadioGroup>
          </ElFormItem>
          <ElFormItem v-if="plan.timeType === 'after_trigger'" label="触发后">
            <ElInputNumber v-model="plan.afterMinutes" :min="0" :max="99999" :precision="0" />
            <span class="field-tip">分钟后推送</span>
          </ElFormItem>
          <template v-else>
            <ElFormItem label="第 N 天">
              <ElInputNumber v-model="plan.dayN" :min="1" :max="365" :precision="0" />
            </ElFormItem>
            <ElFormItem label="时刻">
              <ElTimePicker v-model="plan.clock" value-format="HH:mm" format="HH:mm" />
            </ElFormItem>
          </template>
          <ElFormItem label="推送文案" :required="true">
            <ElInput
              v-model="plan.content"
              type="textarea"
              :rows="3"
              maxlength="500"
              show-word-limit
              placeholder="请输入推送文案"
            />
            <div v-if="mode !== 'view'" class="var-row">
              <span class="field-tip">插入变量：</span>
              <ElButton
                v-for="v in visibleVars"
                :key="v.key"
                link
                type="primary"
                size="small"
                @click="insertVar(plan, v.key)"
              >
                {{ v.key }}
              </ElButton>
            </div>
          </ElFormItem>
        </div>
        <ElButton
          v-if="mode !== 'view'"
          :disabled="form.plans.length >= 20"
          style="margin-bottom: 16px"
          @click="addPlan"
        >
          添加推送计划
        </ElButton>

        <ElDivider content-position="left">企微二维码模板</ElDivider>
        <ElFormItem label="模板类型" prop="qrTemplate.type">
          <ElRadioGroup v-model="form.qrTemplate.type" @change="onQrTypeChange">
            <ElRadio value="default">默认</ElRadio>
            <ElRadio value="custom">自定义</ElRadio>
          </ElRadioGroup>
        </ElFormItem>
        <template v-if="form.qrTemplate.type === 'custom'">
          <ElFormItem label="展示参数">
            <ElCheckbox v-model="form.qrTemplate.showAvatar">头像</ElCheckbox>
            <ElCheckbox v-model="form.qrTemplate.showName">姓名</ElCheckbox>
            <ElCheckbox v-model="form.qrTemplate.showCompany">公司</ElCheckbox>
            <ElCheckbox v-model="form.qrTemplate.showTitle">职位</ElCheckbox>
            <ElCheckbox v-model="form.qrTemplate.showWecomBadge">企微标识</ElCheckbox>
            <ElCheckbox v-model="form.qrTemplate.showGuide">引导语</ElCheckbox>
          </ElFormItem>
          <ElFormItem v-if="form.qrTemplate.showGuide" label="引导语" required>
            <ElInput
              v-model="form.qrTemplate.guideText"
              maxlength="100"
              show-word-limit
              placeholder="请输入引导语"
            />
          </ElFormItem>
          <div class="qr-preview">
            <div class="qr-card">
              <div v-if="form.qrTemplate.showAvatar" class="qr-avatar" />
              <div v-if="form.qrTemplate.showName" class="qr-name">顾问姓名</div>
              <div v-if="form.qrTemplate.showCompany" class="qr-sub">公司名称</div>
              <div v-if="form.qrTemplate.showTitle" class="qr-sub">职位</div>
              <div class="qr-code" />
              <div v-if="form.qrTemplate.showWecomBadge" class="qr-badge">企业微信</div>
              <div v-if="form.qrTemplate.showGuide" class="qr-guide">
                {{ form.qrTemplate.guideText || '引导语预览' }}
              </div>
            </div>
          </div>
        </template>

        <ElFormItem label="备注">
          <ElInput
            v-model="form.remark"
            type="textarea"
            :rows="2"
            maxlength="500"
            show-word-limit
          />
        </ElFormItem>
      </ElForm>
    </ElScrollbar>
    <template v-if="mode !== 'view'" #footer>
      <ElButton @click="emit('update:visible', false)">取消</ElButton>
      <ElButton type="primary" :loading="saving" @click="handleSave">保存</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
  import { computed, reactive, ref, watch } from 'vue'
  import { saveWecomPushStrategy } from '@/api/wecom-push'
  import {
    COPY_VARS,
    RULE_TYPE_LABEL,
    defaultQrTemplate,
    emptyPlan,
    type PushPlanRow,
    type RuleType,
    type TriggerMode,
    type WecomPushStrategy
  } from '@/types/wecom-push'

  const props = defineProps<{
    visible: boolean
    mode: 'create' | 'edit' | 'copy' | 'view'
    record?: WecomPushStrategy | null
  }>()

  const emit = defineEmits<{
    'update:visible': [value: boolean]
    saved: []
  }>()

  const formRef = ref<FormInstance>()
  const saving = ref(false)
  const form = reactive({
    id: 0,
    name: '',
    ruleType: 'repurchase_preassign' as RuleType,
    triggerMode: 'preassign_upload' as TriggerMode,
    plans: [emptyPlan()] as PushPlanRow[],
    qrTemplate: defaultQrTemplate(),
    remark: ''
  })

  const title = computed(() => {
    if (props.mode === 'edit') return '编辑推企微码策略'
    if (props.mode === 'copy') return '复制推企微码策略'
    if (props.mode === 'view') return '查看推企微码策略'
    return '新增推企微码策略'
  })

  const triggerOptions = computed(() => {
    if (form.ruleType === 'repurchase_preassign') {
      return [{ label: '预分配上传成功', value: 'preassign_upload' as TriggerMode }]
    }
    return [{ label: '按分配时间', value: 'on_assign' as TriggerMode }]
  })

  const visibleVars = computed(() =>
    COPY_VARS.filter((v) => !(form.ruleType === 'repurchase_preassign' && v.hideOnPreassign))
  )

  const rules: FormRules = {
    name: [{ required: true, message: '请填写推企微码策略名称', trigger: 'blur' }],
    ruleType: [{ required: true, message: '请选择规则类型', trigger: 'change' }],
    triggerMode: [{ required: true, message: '请选择触发时间', trigger: 'change' }]
  }

  function triggerForRule(type: RuleType): TriggerMode {
    return type === 'repurchase_preassign' ? 'preassign_upload' : 'on_assign'
  }

  function onRuleTypeChange(type: RuleType) {
    form.triggerMode = triggerForRule(type)
  }

  function onQrTypeChange(type: string | number | boolean | undefined) {
    if (type === 'default') {
      Object.assign(form.qrTemplate, defaultQrTemplate())
    } else {
      form.qrTemplate.type = 'custom'
    }
  }

  function addPlan() {
    if (form.plans.length >= 20) return
    form.plans.push(emptyPlan())
  }

  function removePlan(index: number) {
    if (form.plans.length <= 1) return
    form.plans.splice(index, 1)
  }

  function insertVar(plan: PushPlanRow, key: string) {
    plan.content = `${plan.content || ''}{{${key}}}`
  }

  function buildCopyName(name: string) {
    const suffix = '（副本）'
    const max = 50
    if (name.length + suffix.length <= max) return `${name}${suffix}`
    return `${name.slice(0, max - suffix.length)}${suffix}`
  }

  function resetForm() {
    form.id = 0
    form.name = ''
    form.ruleType = 'repurchase_preassign'
    form.triggerMode = 'preassign_upload'
    form.plans = [emptyPlan()]
    form.qrTemplate = defaultQrTemplate()
    form.remark = ''
  }

  function clonePlans(plans: PushPlanRow[]) {
    return plans.map((p) => ({
      ...p,
      id: emptyPlan().id
    }))
  }

  function fillForm(row: WecomPushStrategy, asCopy = false) {
    form.id = asCopy ? 0 : row.id
    form.name = asCopy ? buildCopyName(row.name) : row.name
    form.ruleType = row.ruleType
    form.triggerMode = row.triggerMode
    form.plans = asCopy
      ? clonePlans(row.plans)
      : row.plans.map((p) => ({ ...p }))
    form.qrTemplate = { ...row.qrTemplate }
    form.remark = row.remark
  }

  function validatePlans(): string | null {
    if (!form.plans.length) return '请完善推送计划'
    const keys: string[] = []
    for (const p of form.plans) {
      if (!p.content?.trim()) return '请完善推送计划'
      if (p.timeType === 'after_trigger') {
        if (p.afterMinutes == null || p.afterMinutes < 0) return '请完善推送计划'
        keys.push(`a_${p.afterMinutes}`)
      } else {
        if (!p.dayN || !p.clock) return '请完善推送计划'
        keys.push(`f_${p.dayN}_${p.clock}`)
      }
    }
    if (new Set(keys).size !== keys.length) return '推送计划时间点不可重复'
    if (
      form.qrTemplate.type === 'custom' &&
      form.qrTemplate.showGuide &&
      !form.qrTemplate.guideText?.trim()
    ) {
      return '模板中引导语为空，请输入'
    }
    return null
  }

  watch(
    () => [props.visible, props.record, props.mode] as const,
    ([visible]) => {
      if (!visible) return
      if (props.record && (props.mode === 'edit' || props.mode === 'view')) {
        fillForm(props.record)
      } else if (props.record && props.mode === 'copy') {
        fillForm(props.record, true)
      } else {
        resetForm()
      }
    }
  )

  async function handleSave() {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return
    const planError = validatePlans()
    if (planError) {
      ElMessage.warning(planError)
      return
    }
    saving.value = true
    try {
      await saveWecomPushStrategy({
        id: form.id || undefined,
        name: form.name.trim(),
        ruleType: form.ruleType,
        triggerMode: form.triggerMode,
        plans: form.plans.map((p) => ({ ...p })),
        qrTemplate: { ...form.qrTemplate },
        remark: form.remark
      })
      ElMessage.success('保存成功')
      emit('update:visible', false)
      emit('saved')
    } catch (error: any) {
      ElMessage.error(error.message || '保存失败')
    } finally {
      saving.value = false
    }
  }
</script>

<style lang="scss" scoped>
  .plan-block {
    margin-bottom: 12px;
    padding: 12px;
    background: var(--el-fill-color-lighter);
    border-radius: 8px;
  }

  .plan-title {
    display: flex;
    justify-content: space-between;
    margin-bottom: 8px;
    font-weight: 500;
  }

  .field-tip {
    margin-left: 8px;
    color: var(--el-text-color-secondary);
    font-size: 12px;
  }

  .var-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px;
    margin-top: 6px;
  }

  .qr-preview {
    margin: 0 0 16px 130px;
  }

  .qr-card {
    width: 200px;
    padding: 16px;
    text-align: center;
    background: linear-gradient(160deg, #f7fafc 0%, #eef2f6 100%);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 10px;
  }

  .qr-avatar {
    width: 48px;
    height: 48px;
    margin: 0 auto 8px;
    background: var(--el-color-info-light-7);
    border-radius: 50%;
  }

  .qr-name {
    font-weight: 600;
    font-size: 14px;
  }

  .qr-sub {
    color: var(--el-text-color-secondary);
    font-size: 12px;
  }

  .qr-code {
    width: 100px;
    height: 100px;
    margin: 12px auto;
    background: repeating-linear-gradient(
      45deg,
      #dcdfe6,
      #dcdfe6 4px,
      #f2f3f5 4px,
      #f2f3f5 8px
    );
  }

  .qr-badge {
    color: var(--el-color-primary);
    font-size: 12px;
  }

  .qr-guide {
    margin-top: 8px;
    color: var(--el-text-color-regular);
    font-size: 12px;
    line-height: 1.4;
  }
</style>
