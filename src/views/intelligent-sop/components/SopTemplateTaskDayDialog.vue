<template>
  <ElDialog
    :model-value="modelValue"
    :title="mode === 'create' ? '新增任务日' : '编辑任务日'"
    width="520px"
    destroy-on-close
    @close="emit('update:modelValue', false)"
  >
    <ElForm label-width="88px">
      <ElFormItem label="名称" required>
        <ElInput
          v-model="form.name"
          maxlength="20"
          show-word-limit
          placeholder="默认任务日1、任务日2…"
        />
      </ElFormItem>
      <ElFormItem :label="scheduleFormLabel" required>
        <SopTemplateDayScheduleForm
          v-model:schedule="form.schedule"
          :scope="scope"
          :restrict-to-plan-start="restrictToPlanStart"
        />
      </ElFormItem>
    </ElForm>
    <template #footer>
      <ElButton @click="emit('update:modelValue', false)">取消</ElButton>
      <ElButton type="primary" @click="confirm">确定</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { computed, reactive, watch } from 'vue'
  import { ElMessage } from 'element-plus'

  defineOptions({ name: 'SopTemplateTaskDayDialog' })

  import { defaultDaySchedule } from '@/constants/intelligent-sop-day-schedule'
  import type { SopTemplateDaySchedule, SopTemplateScope } from '@/types/intelligent-sop'
  import SopTemplateDayScheduleForm from './SopTemplateDayScheduleForm.vue'

  const props = withDefaults(
    defineProps<{
      modelValue: boolean
      mode: 'create' | 'edit'
      scope: Pick<SopTemplateScope, 'courseType' | 'termType' | 'termTypes' | 'isCompletedTerm'>
      initialName?: string
      initialSchedule?: SopTemplateDaySchedule
      defaultPlanOffset?: number
      /** 标签触发：任务日仅配置开始执行时间 */
      restrictToPlanStart?: boolean
    }>(),
    { restrictToPlanStart: false }
  )

  const scheduleFormLabel = computed(() =>
    props.restrictToPlanStart ? '开始执行时间' : '时间条件'
  )

  const emit = defineEmits<{
    'update:modelValue': [open: boolean]
    confirm: [
      payload: {
        name: string
        schedule: SopTemplateDaySchedule
      }
    ]
  }>()

  const form = reactive({
    name: '',
    schedule: defaultDaySchedule(0) as SopTemplateDaySchedule
  })

  function resetForm() {
    form.name = props.initialName ?? ''
    const base = props.initialSchedule
      ? { ...props.initialSchedule }
      : defaultDaySchedule(props.defaultPlanOffset ?? 0)
    if (props.restrictToPlanStart) {
      form.schedule = {
        anchorType: 'plan_start_offset',
        planOffsetDays: Math.max(0, base.planOffsetDays ?? props.defaultPlanOffset ?? 0)
      }
    } else {
      form.schedule = base
    }
  }

  watch(
    () => props.modelValue,
    (open) => {
      if (open) resetForm()
    }
  )

  function confirm() {
    if (!form.name.trim()) {
      ElMessage.warning('请填写任务日名称')
      return
    }
    emit('confirm', {
      name: form.name.trim(),
      schedule: { ...form.schedule }
    })
    emit('update:modelValue', false)
  }
</script>
