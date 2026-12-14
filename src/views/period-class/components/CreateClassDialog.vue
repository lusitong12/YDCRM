<template>
  <ElDialog
    :model-value="visible"
    title="新增班级"
    width="560px"
    destroy-on-close
    @update:model-value="emit('update:visible', $event)"
    @closed="resetForm"
  >
    <ElForm ref="formRef" :model="form" :rules="rules" label-width="120px">
      <ElFormItem label="期次名称">
        <ElInput :model-value="termName" readonly />
      </ElFormItem>
      <ElFormItem label="班级名称">
        <div class="hint-text">
          期内最大班{{ maxClassNo }}，本次从{{ maxClassNo + 1 }}班起自动生成
        </div>
      </ElFormItem>
      <ElFormItem label="所属班主任" prop="teacherIds">
        <ElSelect
          v-model="form.teacherIds"
          multiple
          filterable
          collapse-tags
          collapse-tags-tooltip
          placeholder="请选择在职班主任"
          style="width: 100%"
        >
          <ElOption v-for="e in teacherOptions" :key="e.id" :label="e.label" :value="e.id" />
        </ElSelect>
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
  import { createPcClasses, fetchPcEmpOptions } from '@/api/period-class'
  import type { EmpOption } from '@/types/period-class'

  const props = defineProps<{
    visible: boolean
    termId: number
    termName: string
    maxClassNo: number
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
    teacherIds: [] as number[]
  })

  const rules: FormRules = {
    teacherIds: [
      {
        required: true,
        type: 'array',
        min: 1,
        message: '请选择所属班主任',
        trigger: 'change'
      }
    ]
  }

  const teacherOptions = computed(() =>
    empOptions.value.filter(
      (e) => e.status === 'active' && !props.occupiedTeacherIds.includes(e.id)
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
    form.teacherIds = []
    formRef.value?.resetFields()
  }

  async function handleSubmit() {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid || !props.termId) return
    saving.value = true
    try {
      await createPcClasses(props.termId, form.teacherIds)
      ElMessage.success('新增班级成功')
      emit('update:visible', false)
      emit('success')
    } catch (error: any) {
      ElMessage.error(error.message || '新增失败')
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

<style scoped lang="scss">
  .hint-text {
    color: #909399;
    font-size: 13px;
    line-height: 1.5;
  }
</style>
