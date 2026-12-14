<template>
  <ElDialog
    :model-value="visible"
    :title="title"
    width="780px"
    destroy-on-close
    @update:model-value="emit('update:visible', $event)"
    @closed="emit('closed')"
  >
    <ElAlert
      type="info"
      :closable="false"
      show-icon
      class="rule-tip"
      title="按所选加微状态纳入预警；计时起点为客户归属变更（分配）时间。已加微客户不参与本规则。"
    />
    <ElScrollbar max-height="62vh">
      <ElForm ref="formRef" :model="form" :rules="rules" label-width="128px" :disabled="mode === 'view'">
        <ElFormItem label="预警名称" prop="name">
          <ElInput v-model="form.name" maxlength="50" show-word-limit />
        </ElFormItem>
        <ElFormItem label="适用部门" prop="deptIds">
          <ElSelect
            v-model="form.deptIds"
            multiple
            filterable
            style="width: 100%"
            @change="onDeptChange"
          >
            <ElOption
              v-for="d in deptOptions"
              :key="d.id"
              :label="d.name"
              :value="d.id"
              :disabled="isDeptDisabled(d.id)"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="提醒对象" prop="staffRoles">
          <ElCheckboxGroup v-model="form.staffRoles">
            <ElCheckbox value="sales">业务（销售）</ElCheckbox>
            <ElCheckbox value="cs">客服</ElCheckbox>
          </ElCheckboxGroup>
          <div class="field-tip block">提醒当前服务归属对应的业务或客服</div>
        </ElFormItem>
        <ElFormItem label="提醒渠道" prop="notifyChannels">
          <ElCheckboxGroup v-model="form.notifyChannels">
            <ElCheckbox value="crm">CRM 待办</ElCheckbox>
            <ElCheckbox value="wecom">企微应用消息</ElCheckbox>
          </ElCheckboxGroup>
        </ElFormItem>

        <ElDivider content-position="left">客户范围</ElDivider>
        <ElFormItem label="加微状态" prop="addWechatStatuses">
          <ElCheckboxGroup v-model="form.addWechatStatuses">
            <ElCheckbox
              v-for="status in ADD_WECHAT_STATUS_OPTIONS"
              :key="status"
              :value="status"
            >
              {{ ADD_WECHAT_STATUS_LABEL[status] }}
            </ElCheckbox>
          </ElCheckboxGroup>
          <div class="field-tip block">可多选：未加微、已删微</div>
        </ElFormItem>

        <ElDivider content-position="left">业务/客服提醒（分配后未加微）</ElDivider>
        <ElFormItem label="首次提醒" prop="employeeRemindMinutes">
          <ElInputNumber v-model="form.employeeRemindMinutes" :min="1" :max="9999" :precision="0" />
          <span class="field-tip">分配后 X 分钟仍未加微，首次提醒</span>
        </ElFormItem>
        <ElFormItem label="提醒频率" prop="employeeIntervalMinutes">
          <ElInputNumber v-model="form.employeeIntervalMinutes" :min="1" :max="9999" :precision="0" />
          <span class="field-tip">每 X 分钟聚合提醒一次</span>
        </ElFormItem>
        <ElFormItem label="最大提醒次数">
          <ElInputNumber v-model="form.maxRemindTimes" :min="0" :max="999" :precision="0" />
          <span class="field-tip">0 表示不限制；已加微或改派后自动结束</span>
        </ElFormItem>

        <ElDivider content-position="left">领导提醒</ElDivider>
        <ElFormItem label="提醒领导" prop="leaderRemindEnabled">
          <ElRadioGroup v-model="form.leaderRemindEnabled">
            <ElRadio value="enabled">启用</ElRadio>
            <ElRadio value="disabled">禁用</ElRadio>
          </ElRadioGroup>
        </ElFormItem>
        <template v-if="form.leaderRemindEnabled === 'enabled'">
          <ElFormItem label="首次提醒" prop="leaderRemindMinutes">
            <ElInputNumber v-model="form.leaderRemindMinutes" :min="1" :max="9999" :precision="0" />
            <span class="field-tip">须大于业务/客服首次提醒时间</span>
          </ElFormItem>
          <ElFormItem label="提醒频率" prop="leaderIntervalMinutes">
            <ElInputNumber v-model="form.leaderIntervalMinutes" :min="1" :max="9999" :precision="0" />
          </ElFormItem>
          <ElFormItem label="提醒对象" prop="leaderTargets">
            <ElSelect v-model="form.leaderTargets" multiple style="width: 100%">
              <ElOption label="直属上级" value="direct" />
              <ElOption label="隔级上级" value="skipLevel" />
            </ElSelect>
          </ElFormItem>
        </template>

        <ElDivider content-position="left">自动结束</ElDivider>
        <ElFormItem label="自动结束" prop="autoEndEnabled">
          <ElRadioGroup v-model="form.autoEndEnabled">
            <ElRadio value="enabled">启用</ElRadio>
            <ElRadio value="disabled">禁用</ElRadio>
          </ElRadioGroup>
          <span v-if="form.autoEndEnabled === 'disabled'" class="field-tip">
            禁用时默认一周后结束提醒
          </span>
        </ElFormItem>
        <ElFormItem v-if="form.autoEndEnabled === 'enabled'" label="结束时间" prop="autoEndMinutes">
          <ElInputNumber v-model="form.autoEndMinutes" :min="1" :max="9999" :precision="0" />
          <span class="field-tip">分配后超过 X 分钟仍未加微则出池</span>
        </ElFormItem>

        <ElDivider content-position="left">提醒时段</ElDivider>
        <ElFormItem label="提醒日类型" prop="reminderDayType">
          <ElRadioGroup v-model="form.reminderDayType">
            <ElRadio value="everyday">每天（含节假日）</ElRadio>
            <ElRadio value="workday">工作日</ElRadio>
            <ElRadio value="holiday">节假日</ElRadio>
          </ElRadioGroup>
        </ElFormItem>
        <ElFormItem label="开始时间" prop="startTime">
          <ElTimePicker v-model="form.startTime" value-format="HH:mm:ss" style="width: 100%" />
        </ElFormItem>
        <ElFormItem label="结束时间" prop="endTime">
          <ElTimePicker v-model="form.endTime" value-format="HH:mm:ss" style="width: 100%" />
        </ElFormItem>
        <ElFormItem label="备注">
          <ElInput v-model="form.remark" type="textarea" :rows="2" maxlength="100" show-word-limit />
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
  import { saveWecomNotAddedAlert } from '@/api/wecom-not-added-alert'
  import type { AlertStatus, LeaderTarget, ReminderDayType } from '@/types/kexiang-alert'
  import {
    ADD_WECHAT_STATUS_LABEL,
    ADD_WECHAT_STATUS_OPTIONS,
    type NotifyChannel,
    type StaffRole,
    type WecomNotAddedAddStatus,
    type WecomNotAddedAlertItem
  } from '@/types/wecom-not-added-alert'

  const props = defineProps<{
    visible: boolean
    mode: 'create' | 'edit' | 'copy' | 'view'
    record?: WecomNotAddedAlertItem | null
    deptOptions: Array<{ id: string; name: string }>
  }>()

  const emit = defineEmits<{
    'update:visible': [value: boolean]
    closed: []
    saved: []
  }>()

  const formRef = ref<FormInstance>()
  const saving = ref(false)
  const form = reactive({
    id: 0,
    name: '',
    staffRoles: ['sales'] as StaffRole[],
    notifyChannels: ['crm', 'wecom'] as NotifyChannel[],
    addWechatStatuses: ['never'] as WecomNotAddedAddStatus[],
    employeeRemindMinutes: 30,
    employeeIntervalMinutes: 60,
    maxRemindTimes: 0,
    leaderRemindEnabled: 'disabled' as AlertStatus,
    leaderRemindMinutes: 60,
    leaderIntervalMinutes: 120,
    leaderTargets: [] as LeaderTarget[],
    autoEndEnabled: 'disabled' as AlertStatus,
    autoEndMinutes: 4320,
    deptIds: [] as string[],
    reminderDayType: 'workday' as ReminderDayType,
    startTime: '09:00:00',
    endTime: '21:00:00',
    remark: ''
  })

  const title = computed(() => {
    if (props.mode === 'edit') return '编辑未加微预警'
    if (props.mode === 'copy') return '复制未加微预警'
    if (props.mode === 'view') return '查看未加微预警'
    return '新增未加微预警'
  })

  const rules: FormRules = {
    name: [{ required: true, message: '请填写预警名称', trigger: 'blur' }],
    deptIds: [{ required: true, type: 'array', message: '请选择适用部门', trigger: 'change' }],
    staffRoles: [{ required: true, type: 'array', message: '请选择提醒对象', trigger: 'change' }],
    notifyChannels: [{ required: true, type: 'array', message: '请选择提醒渠道', trigger: 'change' }],
    addWechatStatuses: [
      { required: true, type: 'array', min: 1, message: '请至少选择一种加微状态', trigger: 'change' }
    ],
    employeeRemindMinutes: [{ required: true, message: '请填写首次提醒时间', trigger: 'change' }],
    employeeIntervalMinutes: [{ required: true, message: '请填写提醒频率', trigger: 'change' }],
    leaderRemindEnabled: [{ required: true, message: '请设置领导提醒', trigger: 'change' }],
    autoEndEnabled: [{ required: true, message: '请设置自动结束', trigger: 'change' }],
    reminderDayType: [{ required: true, message: '请选择提醒日类型', trigger: 'change' }],
    startTime: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
    endTime: [{ required: true, message: '请选择结束时间', trigger: 'change' }]
  }

  function resetForm() {
    form.id = 0
    form.name = ''
    form.staffRoles = ['sales']
    form.notifyChannels = ['crm', 'wecom']
    form.addWechatStatuses = ['never']
    form.employeeRemindMinutes = 30
    form.employeeIntervalMinutes = 60
    form.maxRemindTimes = 0
    form.leaderRemindEnabled = 'disabled'
    form.leaderRemindMinutes = 60
    form.leaderIntervalMinutes = 120
    form.leaderTargets = []
    form.autoEndEnabled = 'disabled'
    form.autoEndMinutes = 4320
    form.deptIds = []
    form.reminderDayType = 'workday'
    form.startTime = '09:00:00'
    form.endTime = '21:00:00'
    form.remark = ''
  }

  function buildCopyName(name: string) {
    const suffix = '（副本）'
    const max = 50
    if (name.length + suffix.length <= max) return `${name}${suffix}`
    return `${name.slice(0, max - suffix.length)}${suffix}`
  }

  function isChildDept(parentName: string, childName: string) {
    return childName.startsWith(`${parentName}-`)
  }

  function isDeptDisabled(deptId: string) {
    const current = props.deptOptions.find((d) => d.id === deptId)
    if (!current) return false
    return form.deptIds.some((id) => {
      if (id === deptId) return false
      const parent = props.deptOptions.find((d) => d.id === id)
      return parent ? isChildDept(parent.name, current.name) : false
    })
  }

  function onDeptChange(ids: string[]) {
    const selected = props.deptOptions.filter((d) => ids.includes(d.id))
    const cleaned = selected.filter(
      (d) => !selected.some((p) => p.id !== d.id && isChildDept(p.name, d.name))
    )
    form.deptIds = cleaned.map((d) => d.id)
  }

  function fillForm(row: WecomNotAddedAlertItem, asCopy = false) {
    form.id = asCopy ? 0 : row.id
    form.name = asCopy ? buildCopyName(row.name) : row.name
    form.staffRoles = [...row.staffRoles]
    form.notifyChannels = [...row.notifyChannels]
    form.addWechatStatuses = row.addWechatStatuses?.length
      ? [...row.addWechatStatuses]
      : ['never']
    form.employeeRemindMinutes = row.employeeRemindMinutes
    form.employeeIntervalMinutes = row.employeeIntervalMinutes
    form.maxRemindTimes = row.maxRemindTimes
    form.leaderRemindEnabled = row.leaderRemindEnabled
    form.leaderRemindMinutes = row.leaderRemindMinutes || 60
    form.leaderIntervalMinutes = row.leaderIntervalMinutes || 120
    form.leaderTargets = [...row.leaderTargets]
    form.autoEndEnabled = row.autoEndEnabled
    form.autoEndMinutes = row.autoEndMinutes || 4320
    form.deptIds = [...row.deptIds]
    form.reminderDayType = row.reminderDayType
    form.startTime = row.startTime
    form.endTime = row.endTime
    form.remark = row.remark
  }

  watch(
    () => [props.visible, props.record, props.mode] as const,
    ([visible]) => {
      if (!visible) return
      if (props.record && (props.mode === 'edit' || props.mode === 'view')) fillForm(props.record)
      else if (props.record && props.mode === 'copy') fillForm(props.record, true)
      else resetForm()
    }
  )

  async function handleSave() {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return
    saving.value = true
    try {
      await saveWecomNotAddedAlert({
        id: form.id || undefined,
        name: form.name.trim(),
        staffRoles: form.staffRoles,
        notifyChannels: form.notifyChannels,
        customerScope: 'all',
        addWechatStatuses: form.addWechatStatuses,
        conditions: [],
        employeeRemindMinutes: form.employeeRemindMinutes,
        employeeIntervalMinutes: form.employeeIntervalMinutes,
        maxRemindTimes: form.maxRemindTimes,
        leaderRemindEnabled: form.leaderRemindEnabled,
        leaderRemindMinutes: form.leaderRemindMinutes,
        leaderIntervalMinutes: form.leaderIntervalMinutes,
        leaderTargets: form.leaderTargets,
        autoEndEnabled: form.autoEndEnabled,
        autoEndMinutes: form.autoEndMinutes,
        deptIds: form.deptIds,
        reminderDayType: form.reminderDayType,
        startTime: form.startTime,
        endTime: form.endTime,
        remark: form.remark
      })
      ElMessage.success('保存成功')
      emit('update:visible', false)
      emit('saved')
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : '保存失败'
      ElMessage.error(msg)
    } finally {
      saving.value = false
    }
  }
</script>

<style lang="scss" scoped>
  .rule-tip {
    margin-bottom: 12px;
  }

  .field-tip {
    margin-left: 8px;
    color: var(--el-text-color-secondary);
    font-size: 12px;

    &.block {
      display: block;
      margin-left: 0;
      margin-top: 4px;
    }
  }
</style>
