<template>
  <ElDialog
    :model-value="visible"
    title="调期转班"
    width="560px"
    destroy-on-close
    @update:model-value="emit('update:visible', $event)"
    @closed="resetForm"
  >
    <ElForm ref="formRef" :model="form" :rules="rules" label-width="140px">
      <ElFormItem label="目标期次" prop="toTermId">
        <ElSelect
          v-model="form.toTermId"
          filterable
          placeholder="请选择目标期次"
          style="width: 100%"
          @change="onTermChange"
        >
          <ElOption
            v-for="t in termOptions"
            :key="t.id"
            :label="`${t.name}(${t.id})`"
            :value="t.id"
          />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="目标班级所属班主任" prop="toTeacherId">
        <ElSelect
          v-model="form.toTeacherId"
          clearable
          filterable
          placeholder="选填，用于筛选班级"
          style="width: 100%"
          @change="onTeacherChange"
        >
          <ElOption v-for="e in teacherOptions" :key="e.id" :label="e.label" :value="e.id" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="目标班级" prop="toClassId">
        <ElSelect
          v-model="form.toClassId"
          filterable
          placeholder="请选择目标班级"
          style="width: 100%"
        >
          <ElOption
            v-for="c in classOptions"
            :key="c.id"
            :label="`${c.name}(${c.id})-${c.teacherLabel}`"
            :value="c.id"
          />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="调期转班原因" prop="reason">
        <ElInput
          v-model="form.reason"
          type="textarea"
          :rows="3"
          maxlength="200"
          show-word-limit
          placeholder="必填，1-200 字"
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
  import {
    fetchAssignBoard,
    fetchPcEmpOptions,
    fetchPcTermList,
    submitPcTransfer
  } from '@/api/period-class'
  import type { ClassBrief, EmpOption, TermItem } from '@/types/period-class'

  const props = defineProps<{
    visible: boolean
    studentIds: number[]
  }>()

  const emit = defineEmits<{
    'update:visible': [value: boolean]
    success: []
  }>()

  const formRef = ref<FormInstance>()
  const saving = ref(false)
  const termOptions = ref<TermItem[]>([])
  const empOptions = ref<EmpOption[]>([])
  const termClasses = ref<ClassBrief[]>([])

  const form = reactive({
    toTermId: undefined as number | undefined,
    toTeacherId: undefined as number | undefined,
    toClassId: undefined as number | undefined,
    reason: ''
  })

  const rules: FormRules = {
    toTermId: [{ required: true, message: '请选择目标期次', trigger: 'change' }],
    toClassId: [{ required: true, message: '请选择目标班级', trigger: 'change' }],
    reason: [
      { required: true, message: '请输入调期转班原因', trigger: 'blur' },
      { min: 1, max: 200, message: '调期转班原因长度为 1-200 个字符', trigger: 'blur' }
    ]
  }

  const teacherOptions = computed(() => {
    const ids = new Set(termClasses.value.map((c) => c.teacherId))
    return empOptions.value.filter((e) => ids.has(e.id))
  })

  const classOptions = computed(() => {
    if (!form.toTeacherId) return termClasses.value
    return termClasses.value.filter((c) => c.teacherId === form.toTeacherId)
  })

  async function loadTerms() {
    try {
      const res = await fetchPcTermList({ page: 1, pageSize: 200 })
      termOptions.value = res.data.list
    } catch (error: any) {
      ElMessage.error(error.message || '期次加载失败')
    }
  }

  async function loadEmps() {
    try {
      const res = await fetchPcEmpOptions(true)
      empOptions.value = res.data
    } catch (error: any) {
      ElMessage.error(error.message || '员工加载失败')
    }
  }

  async function loadClasses(termId: number) {
    try {
      const res = await fetchAssignBoard(termId)
      termClasses.value = res.data.classes || []
    } catch (error: any) {
      termClasses.value = []
      ElMessage.error(error.message || '班级加载失败')
    }
  }

  function onTermChange(termId: number | undefined) {
    form.toTeacherId = undefined
    form.toClassId = undefined
    termClasses.value = []
    if (termId) loadClasses(termId)
  }

  function onTeacherChange() {
    form.toClassId = undefined
  }

  function resetForm() {
    form.toTermId = undefined
    form.toTeacherId = undefined
    form.toClassId = undefined
    form.reason = ''
    termClasses.value = []
    formRef.value?.resetFields()
  }

  async function handleSubmit() {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid || !form.toTermId || !form.toClassId) return
    if (!props.studentIds.length) {
      ElMessage.error('请选择学员')
      return
    }
    saving.value = true
    try {
      await submitPcTransfer({
        studentIds: props.studentIds,
        toTermId: form.toTermId,
        toTeacherId: form.toTeacherId,
        toClassId: form.toClassId,
        reason: form.reason.trim()
      })
      ElMessage.success('调期转班成功')
      emit('update:visible', false)
      emit('success')
    } catch (error: any) {
      ElMessage.error(error.message || '提交失败')
    } finally {
      saving.value = false
    }
  }

  watch(
    () => props.visible,
    (val) => {
      if (val) {
        resetForm()
        loadTerms()
        loadEmps()
      }
    }
  )
</script>
