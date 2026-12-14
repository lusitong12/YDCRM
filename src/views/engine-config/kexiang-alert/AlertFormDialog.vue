<template>
  <ElDialog
    :model-value="visible"
    :title="title"
    width="760px"
    destroy-on-close
    @update:model-value="emit('update:visible', $event)"
    @closed="emit('closed')"
  >
    <ElScrollbar max-height="65vh">
      <ElForm ref="formRef" :model="form" :rules="rules" label-width="120px" :disabled="mode === 'view'">
        <ElFormItem label="客响预警名称" prop="name">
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
        <ElFormItem label="客户范围" prop="customerScope">
          <ElRadioGroup v-model="form.customerScope">
            <ElRadio value="all">全部客户</ElRadio>
            <ElRadio value="condition">按条件获取（满足任一条件即可）</ElRadio>
          </ElRadioGroup>
        </ElFormItem>
        <template v-if="form.customerScope === 'condition'">
          <div v-for="(cond, index) in form.conditions" :key="index" class="condition-block">
            <div class="condition-title">
              <span>条件{{ index + 1 }}</span>
              <ElButton
                link
                type="danger"
                :disabled="mode === 'view' || form.conditions.length <= 1"
                @click="removeCondition(index)"
              >
                删除
              </ElButton>
            </div>
            <ElFormItem label="客户跟进阶段">
              <ElSelect
                v-model="cond.followStages"
                multiple
                collapse-tags
                style="width: 100%"
                @change="(v: string[]) => onStageChange(cond, v)"
              >
                <ElOption v-for="s in FOLLOW_STAGE_OPTIONS" :key="s" :label="s" :value="s" />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="客户意向等级">
              <ElSelect
                v-model="cond.intentLevels"
                multiple
                collapse-tags
                style="width: 100%"
                @change="(v: string[]) => onIntentChange(cond, v)"
              >
                <ElOption v-for="s in INTENT_LEVEL_OPTIONS" :key="s" :label="s" :value="s" />
              </ElSelect>
            </ElFormItem>
          </div>
          <ElButton
            v-if="mode !== 'view'"
            :disabled="form.conditions.length >= 10"
            style="margin-bottom: 12px"
            @click="addCondition"
          >
            添加条件
          </ElButton>
        </template>

        <ElFormItem label="已删企微好友" prop="excludeDeletedWecomFriend">
          <ElRadioGroup v-model="form.excludeDeletedWecomFriend">
            <ElRadio value="enabled">排除（不纳入客响预警客户范围）</ElRadio>
            <ElRadio value="disabled">不排除</ElRadio>
          </ElRadioGroup>
        </ElFormItem>

        <ElDivider content-position="left">员工提醒设置（分钟）</ElDivider>
        <ElFormItem label="提醒时间" prop="employeeRemindMinutes">
          <ElInputNumber v-model="form.employeeRemindMinutes" :min="1" :max="9999" :precision="0" />
          <span class="field-tip">超 X 分钟未回复即提醒员工</span>
        </ElFormItem>
        <ElFormItem label="提醒频率" prop="employeeIntervalMinutes">
          <ElInputNumber v-model="form.employeeIntervalMinutes" :min="1" :max="9999" :precision="0" />
          <span class="field-tip">每 X 分钟聚合提醒一次</span>
        </ElFormItem>

        <ElDivider content-position="left">领导提醒设置</ElDivider>
        <ElFormItem label="提醒领导" prop="leaderRemindEnabled">
          <ElRadioGroup v-model="form.leaderRemindEnabled">
            <ElRadio value="enabled">启用</ElRadio>
            <ElRadio value="disabled">禁用</ElRadio>
          </ElRadioGroup>
        </ElFormItem>
        <template v-if="form.leaderRemindEnabled === 'enabled'">
          <ElFormItem label="提醒时间" prop="leaderRemindMinutes">
            <ElInputNumber v-model="form.leaderRemindMinutes" :min="1" :max="9999" :precision="0" />
            <span class="field-tip">须大于员工提醒时间</span>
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

        <ElDivider content-position="left">自动结束设置</ElDivider>
        <ElFormItem label="自动结束" prop="autoEndEnabled">
          <ElRadioGroup v-model="form.autoEndEnabled">
            <ElRadio value="enabled">启用</ElRadio>
            <ElRadio value="disabled">禁用</ElRadio>
          </ElRadioGroup>
          <span v-if="form.autoEndEnabled === 'disabled'" class="field-tip">
            禁用时默认一周后结束提醒
          </span>
        </ElFormItem>
        <ElFormItem v-if="form.autoEndEnabled === 'enabled'" label="结束提醒时间" prop="autoEndMinutes">
          <ElInputNumber v-model="form.autoEndMinutes" :min="1" :max="9999" :precision="0" />
          <span class="field-tip">等待超过 X 分钟后消息出池</span>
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
  import { saveKexiangAlert } from '@/api/kexiang-alert'
  import {
    FOLLOW_STAGE_OPTIONS,
    INTENT_LEVEL_OPTIONS,
    emptyConditionGroup,
    type AlertConditionGroup,
    type AlertStatus,
    type CustomerScopeType,
    type KexiangAlertItem,
    type LeaderTarget,
    type ReminderDayType
  } from '@/types/kexiang-alert'

  const props = defineProps<{
    visible: boolean
    mode: 'create' | 'edit' | 'copy' | 'view'
    record?: KexiangAlertItem | null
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
    customerScope: 'all' as CustomerScopeType,
    conditions: [emptyConditionGroup()] as AlertConditionGroup[],
    excludeDeletedWecomFriend: 'enabled' as AlertStatus,
    employeeRemindMinutes: 10,
    employeeIntervalMinutes: 30,
    leaderRemindEnabled: 'disabled' as AlertStatus,
    leaderRemindMinutes: 30,
    leaderIntervalMinutes: 60,
    leaderTargets: [] as LeaderTarget[],
    autoEndEnabled: 'disabled' as AlertStatus,
    autoEndMinutes: 240,
    deptIds: [] as string[],
    reminderDayType: 'everyday' as ReminderDayType,
    startTime: '09:00:00',
    endTime: '21:00:00',
    remark: ''
  })

  const title = computed(() => {
    if (props.mode === 'edit') return '编辑客响预警'
    if (props.mode === 'copy') return '复制客响预警'
    if (props.mode === 'view') return '查看客响预警'
    return '新增客响预警'
  })

  const rules: FormRules = {
    name: [{ required: true, message: '请填写客响预警名称', trigger: 'blur' }],
    customerScope: [{ required: true, message: '请选择客户范围', trigger: 'change' }],
    excludeDeletedWecomFriend: [
      { required: true, message: '请配置是否排除已删企微好友', trigger: 'change' }
    ],
    employeeRemindMinutes: [{ required: true, message: '请填写员工提醒设置', trigger: 'change' }],
    employeeIntervalMinutes: [{ required: true, message: '请填写员工提醒设置', trigger: 'change' }],
    leaderRemindEnabled: [{ required: true, message: '请填写领导提醒设置', trigger: 'change' }],
    leaderRemindMinutes: [{ required: true, message: '请填写领导提醒设置', trigger: 'change' }],
    leaderIntervalMinutes: [{ required: true, message: '请填写领导提醒设置', trigger: 'change' }],
    leaderTargets: [{ required: true, type: 'array', message: '请填写领导提醒设置', trigger: 'change' }],
    autoEndEnabled: [{ required: true, message: '请填写自动结束提醒', trigger: 'change' }],
    autoEndMinutes: [{ required: true, message: '请填写自动结束提醒', trigger: 'change' }],
    deptIds: [{ required: true, type: 'array', message: '请填写适用部门', trigger: 'change' }],
    reminderDayType: [{ required: true, message: '请填写提醒时间', trigger: 'change' }],
    startTime: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
    endTime: [{ required: true, message: '请选择结束时间', trigger: 'change' }]
  }

  function resetForm() {
    form.id = 0
    form.name = ''
    form.customerScope = 'all'
    form.conditions = [emptyConditionGroup()]
    form.excludeDeletedWecomFriend = 'enabled'
    form.employeeRemindMinutes = 10
    form.employeeIntervalMinutes = 30
    form.leaderRemindEnabled = 'disabled'
    form.leaderRemindMinutes = 30
    form.leaderIntervalMinutes = 60
    form.leaderTargets = []
    form.autoEndEnabled = 'disabled'
    form.autoEndMinutes = 240
    form.deptIds = []
    form.reminderDayType = 'everyday'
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

  function fillForm(row: KexiangAlertItem, asCopy = false) {
    form.id = asCopy ? 0 : row.id
    form.name = asCopy ? buildCopyName(row.name) : row.name
    form.customerScope = row.customerScope
    form.excludeDeletedWecomFriend = row.excludeDeletedWecomFriend ?? 'enabled'
    form.conditions = row.conditions.length
      ? row.conditions.map((c) => ({
          followStages: [...c.followStages],
          intentLevels: [...c.intentLevels]
        }))
      : [emptyConditionGroup()]
    form.employeeRemindMinutes = row.employeeRemindMinutes
    form.employeeIntervalMinutes = row.employeeIntervalMinutes
    form.leaderRemindEnabled = row.leaderRemindEnabled
    form.leaderRemindMinutes = row.leaderRemindMinutes || 30
    form.leaderIntervalMinutes = row.leaderIntervalMinutes || 60
    form.leaderTargets = [...row.leaderTargets]
    form.autoEndEnabled = row.autoEndEnabled
    form.autoEndMinutes = row.autoEndMinutes || 240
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

  function onStageChange(cond: AlertConditionGroup, values: string[]) {
    if (values.includes('全部')) cond.followStages = ['全部']
  }

  function onIntentChange(cond: AlertConditionGroup, values: string[]) {
    if (values.includes('全部')) cond.intentLevels = ['全部']
  }

  function addCondition() {
    if (form.conditions.length >= 10) return
    form.conditions.push(emptyConditionGroup())
  }

  function removeCondition(index: number) {
    if (form.conditions.length <= 1) return
    form.conditions.splice(index, 1)
  }

  async function handleSave() {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return
    saving.value = true
    try {
      await saveKexiangAlert({
        id: form.id || undefined,
        name: form.name.trim(),
        customerScope: form.customerScope,
        conditions: form.conditions,
        excludeDeletedWecomFriend: form.excludeDeletedWecomFriend,
        employeeRemindMinutes: form.employeeRemindMinutes,
        employeeIntervalMinutes: form.employeeIntervalMinutes,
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
    } catch (error: any) {
      ElMessage.error(error.message || '保存失败')
    } finally {
      saving.value = false
    }
  }
</script>

<style lang="scss" scoped>
  .condition-block {
    margin-bottom: 12px;
    padding: 12px;
    background: var(--el-fill-color-lighter);
    border-radius: 8px;
  }

  .condition-title {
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
</style>
