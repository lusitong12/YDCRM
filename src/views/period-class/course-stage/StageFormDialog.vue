<template>
  <ElDialog
    :model-value="visible"
    :title="mode === 'create' ? '新增课程阶段' : '编辑课程阶段'"
    width="520px"
    destroy-on-close
    @update:model-value="emit('update:visible', $event)"
    @closed="resetForm"
  >
    <ElForm ref="formRef" v-loading="loading" :model="form" :rules="rules" label-width="120px">
      <ElFormItem label="课程阶段名称" prop="name">
        <ElInput
          v-model="form.name"
          maxlength="100"
          show-word-limit
          placeholder="请输入课程阶段名称"
        />
      </ElFormItem>
      <ElFormItem label="所属品牌" prop="brandId">
        <ElSelect
          v-if="mode === 'create'"
          v-model="form.brandId"
          filterable
          placeholder="请选择所属品牌"
          style="width: 100%"
        >
          <ElOption
            v-for="b in brandOptions"
            :key="b.id"
            :label="b.label"
            :value="b.id"
          />
        </ElSelect>
        <span v-else class="readonly-text">{{ form.brandLabel || '-' }}</span>
      </ElFormItem>
      <ElFormItem label="是否启用" prop="status">
        <ElSwitch
          v-model="form.status"
          active-value="enabled"
          inactive-value="disabled"
          active-text="启用"
          inactive-text="禁用"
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
  import { reactive, ref, watch } from 'vue'
  import { fetchCourseStageList, fetchPcBrandOptions, saveCourseStage } from '@/api/period-class'
  import type { BrandOrgOption, EnableStatus } from '@/types/period-class'

  const props = defineProps<{
    visible: boolean
    mode: 'create' | 'edit'
    recordId?: number | null
  }>()

  const emit = defineEmits<{
    'update:visible': [value: boolean]
    saved: []
  }>()

  const formRef = ref<FormInstance>()
  const loading = ref(false)
  const saving = ref(false)
  const brandOptions = ref<BrandOrgOption[]>([])

  const form = reactive({
    id: 0,
    name: '',
    brandId: undefined as number | undefined,
    brandLabel: '',
    status: 'enabled' as EnableStatus
  })

  const rules: FormRules = {
    name: [
      { required: true, message: '请输入课程阶段名称', trigger: 'blur' },
      { min: 1, max: 100, message: '课程阶段名称长度为 1-100 个字符', trigger: 'blur' }
    ],
    brandId: [
      {
        required: true,
        validator: (_r, _v, cb) => {
          if (props.mode === 'edit') {
            cb()
            return
          }
          if (!form.brandId) {
            cb(new Error('请选择所属品牌'))
            return
          }
          cb()
        },
        trigger: 'change'
      }
    ]
  }

  function resetForm() {
    form.id = 0
    form.name = ''
    form.brandId = undefined
    form.brandLabel = ''
    form.status = 'enabled'
    formRef.value?.resetFields()
  }

  async function loadBrandOptions() {
    const res = await fetchPcBrandOptions(true)
    brandOptions.value = res.data
  }

  async function loadRecord(id: number) {
    const res = await fetchCourseStageList({ page: 1, pageSize: 500 })
    const row = res.data.list.find((item) => item.id === id)
    if (!row) throw new Error('课程阶段不存在')
    form.id = row.id
    form.name = row.name
    form.brandId = row.brandId
    form.brandLabel = row.brandLabel
    form.status = row.status
  }

  async function initDialog() {
    loading.value = true
    try {
      if (props.mode === 'create') {
        resetForm()
        await loadBrandOptions()
      } else if (props.recordId) {
        await loadRecord(props.recordId)
      }
    } catch (error: any) {
      ElMessage.error(error.message || '加载失败')
      emit('update:visible', false)
    } finally {
      loading.value = false
    }
  }

  async function handleSubmit() {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return
    saving.value = true
    try {
      await saveCourseStage({
        id: props.mode === 'edit' ? form.id : undefined,
        name: form.name.trim(),
        brandId: form.brandId as number,
        status: form.status
      })
      ElMessage.success(props.mode === 'create' ? '新增成功' : '保存成功')
      emit('update:visible', false)
      emit('saved')
    } catch (error: any) {
      ElMessage.error(error.message || '提交失败')
    } finally {
      saving.value = false
    }
  }

  watch(
    () => props.visible,
    (val) => {
      if (val) initDialog()
    }
  )
</script>

<style scoped lang="scss">
  .readonly-text {
    color: var(--el-text-color-primary);
    line-height: 32px;
  }
</style>
