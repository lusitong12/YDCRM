<template>
  <ElDialog
    :model-value="visible"
    title="变更班主任"
    width="520px"
    destroy-on-close
    @update:model-value="emit('update:visible', $event)"
    @closed="resetForm"
  >
    <ElForm ref="formRef" :model="form" :rules="rules" label-width="110px">
      <ElFormItem label="原班主任">
        <ElInput :model-value="oldTeacherLabel" readonly />
      </ElFormItem>
      <ElFormItem label="新班主任" prop="newTeacherId">
        <ElSelect
          v-model="form.newTeacherId"
          filterable
          clearable
          placeholder="请选择新班主任"
          style="width: 100%"
        >
          <ElOption v-for="e in teacherOptions" :key="e.id" :label="e.label" :value="e.id" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="变更原因" prop="reason">
        <ElInput
          v-model="form.reason"
          type="textarea"
          :rows="3"
          maxlength="200"
          show-word-limit
          placeholder="选填，最多 200 字"
        />
      </ElFormItem>
    </ElForm>
    <template #footer>
      <ElButton @click="emit('update:visible', false)">取消</ElButton>
      <ElButton type="primary" :loading="saving" @click="handleSubmit">提交</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
  import { computed, reactive, ref, watch } from 'vue'
  import { changeClassTeacher, fetchPcEmpOptions } from '@/api/period-class'
  import type { ClassBrief, EmpOption } from '@/types/period-class'

  const props = defineProps<{
    visible: boolean
    classRow: ClassBrief | null
    /** 本期内已占用的班主任 Id（不含当前班级） */
    occupiedTeacherIds: number[]
  }>()

  const emit = defineEmits<{
    'update:visible': [value: boolean]
    success: []
  }>()

  const formRef = ref<FormInstance>()
  const saving = ref(false)
  const empOptions = ref<EmpOption[]>([])

  const form = reactive({
    newTeacherId: undefined as number | undefined,
    reason: ''
  })

  const rules: FormRules = {
    newTeacherId: [{ required: true, message: '请选择新班主任', trigger: 'change' }],
    reason: [{ max: 200, message: '变更原因最多 200 字', trigger: 'blur' }]
  }

  const oldTeacherLabel = computed(() => props.classRow?.teacherLabel || '-')

  const teacherOptions = computed(() =>
    empOptions.value.filter(
      (e) =>
        e.status === 'active' &&
        e.id !== props.classRow?.teacherId &&
        !props.occupiedTeacherIds.includes(e.id)
    )
  )

  async function loadEmps() {
    try {
      const res = await fetchPcEmpOptions(true)
      empOptions.value = res.data
    } catch (error: any) {
      ElMessage.error(error.message || '员工加载失败')
    }
  }

  function resetForm() {
    form.newTeacherId = undefined
    form.reason = ''
    formRef.value?.resetFields()
  }

  async function handleSubmit() {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid || !props.classRow || !form.newTeacherId) return
    saving.value = true
    try {
      await changeClassTeacher(props.classRow.id, form.newTeacherId, form.reason.trim())
      ElMessage.success('变更班主任成功')
      emit('update:visible', false)
      emit('success')
    } catch (error: any) {
      ElMessage.error(error.message || '变更失败')
    } finally {
      saving.value = false
    }
  }

  watch(
    () => props.visible,
    (val) => {
      if (val) {
        resetForm()
        loadEmps()
      }
    }
  )
</script>
