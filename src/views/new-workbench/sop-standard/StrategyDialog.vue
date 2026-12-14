<template>
  <!-- 策略新增与编辑 -->
  <ElDialog
    :model-value="modelValue"
    :title="form.id ? '编辑策略' : '新增策略'"
    width="820px"
    @close="emit('update:modelValue', false)"
    @closed="resetForm"
  >
    <ElForm ref="formRef" :model="form" :rules="rules" label-width="100px">
      <ElFormItem label="策略名称" prop="name">
        <ElInput v-model="form.name" maxlength="30" placeholder="请输入策略名称" />
      </ElFormItem>
      <ElFormItem label="部门" prop="deptName">
        <ElSelect v-model="form.deptName" placeholder="请选择部门" style="width: 100%">
          <ElOption v-for="item in DEPT_OPTIONS" :key="item" :label="item" :value="item" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="排除客户" prop="excludeMode">
        <ElRadioGroup v-model="form.excludeMode">
          <ElRadio value="tag">按标签</ElRadio>
          <ElRadio value="customer">指定客户</ElRadio>
        </ElRadioGroup>
      </ElFormItem>
      <ElFormItem v-if="form.excludeMode === 'tag'" label="排除标签">
        <ElSelect
          v-model="form.excludeTags"
          multiple
          clearable
          placeholder="不选则不排除"
          style="width: 100%"
        >
          <ElOption v-for="item in TAG_OPTIONS" :key="item" :label="item" :value="item" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem v-else label="指定客户">
        <ElSelect
          v-model="form.excludeCustomerIds"
          multiple
          clearable
          filterable
          placeholder="不选则不排除"
          style="width: 100%"
        >
          <ElOption
            v-for="item in customerOptions"
            :key="item.id"
            :label="`${item.name}（${item.deptName}）`"
            :value="item.id"
          />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="班范围" prop="classScope">
        <ElRadioGroup v-model="form.classScope">
          <ElRadio value="all">全部班</ElRadio>
          <ElRadio value="selected">指定班</ElRadio>
        </ElRadioGroup>
      </ElFormItem>
      <ElFormItem v-if="form.classScope === 'selected'" label="指定班" prop="classNames">
        <ElSelect v-model="form.classNames" multiple placeholder="请选择班" style="width: 100%">
          <ElOption v-for="item in CLASS_OPTIONS" :key="item" :label="item" :value="item" />
        </ElSelect>
      </ElFormItem>
      <AudienceField
        v-model:audience="form.audience"
        v-model:behavior-exclude="form.behaviorExclude"
        v-model:channel="form.channel"
        :dept-name="form.deptName"
      />
      <ElFormItem label="发送素材" prop="materials">
        <MaterialField v-if="modelValue" :key="materialKey" v-model="form.materials" />
      </ElFormItem>
      <ElFormItem label="发送时间" prop="schedule">
        <SendTimeField v-model="form.schedule" @change="formRef?.validateField('schedule')" />
      </ElFormItem>
    </ElForm>
    <template #footer>
      <ElButton @click="emit('update:modelValue', false)">取消</ElButton>
      <ElButton :loading="saving" @click="submit('draft')">存草稿</ElButton>
      <ElButton type="primary" :loading="saving" @click="submit('published')">发布</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { computed, reactive, ref, watch } from 'vue'
  import type { FormInstance, FormRules } from 'element-plus'
  import { ElMessage } from 'element-plus'
  import { saveStrategy } from '@/api/sop-standard'
  import {
    CLASS_OPTIONS,
    CUSTOMER_OPTIONS,
    DEPT_OPTIONS,
    MATERIAL_LIMIT,
    TAG_OPTIONS,
    emptyAudience,
    emptyBehaviorExclude,
    emptySchedule,
    scheduleError,
    type ExcludeMode,
    type SendChannel,
    type SopMaterial,
    type SopSchedule,
    type SopStrategy,
    type StrategyStatus
  } from '@/types/sop-standard'
  import AudienceField from './AudienceField.vue'
  import MaterialField from './MaterialField.vue'
  import SendTimeField from './SendTimeField.vue'

  const props = defineProps<{ modelValue: boolean; row: SopStrategy | null }>()
  const emit = defineEmits<{ 'update:modelValue': [boolean]; saved: [] }>()

  const formRef = ref<FormInstance>()
  const saving = ref(false)
  const materialKey = ref(0)
  const form = reactive({
    id: '',
    name: '',
    deptName: '',
    classScope: 'all' as 'all' | 'selected',
    classNames: [] as string[],
    excludeMode: 'tag' as ExcludeMode,
    excludeTags: [] as string[],
    excludeCustomerIds: [] as string[],
    channel: 'private' as SendChannel,
    audience: emptyAudience(),
    behaviorExclude: emptyBehaviorExclude(),
    materials: [] as SopMaterial[],
    schedule: emptySchedule() as SopSchedule
  })
  const customerOptions = computed(() =>
    form.deptName
      ? CUSTOMER_OPTIONS.filter((item) => item.deptName === form.deptName)
      : CUSTOMER_OPTIONS
  )

  const rules: FormRules = {
    name: [{ required: true, message: '请填写策略名称', trigger: 'blur' }],
    deptName: [{ required: true, message: '请选择部门', trigger: 'change' }],
    materials: [
      {
        validator: (_rule, value: SopMaterial[], callback) => {
          if (!value.length) callback(new Error('请引用或上传素材'))
          else if (value.length > MATERIAL_LIMIT) callback(new Error('一次最多 10 条素材'))
          else callback()
        },
        trigger: 'change'
      }
    ],
    schedule: [
      {
        validator: (_rule, value: SopSchedule, callback) => {
          const message = scheduleError(value)
          if (message) callback(new Error(message))
          else callback()
        },
        trigger: 'change'
      }
    ],
    classNames: [
      {
        validator: (_rule, value: string[], callback) => {
          if (form.classScope === 'selected' && value.length === 0) callback(new Error('请选择班'))
          else callback()
        },
        trigger: 'change'
      }
    ]
  }

  watch(
    () => form.deptName,
    () => {
      const allowed = new Set(customerOptions.value.map((item) => item.id))
      form.excludeCustomerIds = form.excludeCustomerIds.filter((id) => allowed.has(id))
    }
  )

  watch(
    () => props.modelValue,
    (visible) => {
      if (!visible) return
      materialKey.value += 1
      const row = props.row
      form.id = row?.id || ''
      form.name = row?.name || ''
      form.deptName = row?.deptName || ''
      form.classScope = row?.classScope || 'all'
      form.classNames = row?.classNames ? [...row.classNames] : []
      form.excludeMode = row?.excludeMode || 'tag'
      form.excludeTags = row?.excludeTags ? [...row.excludeTags] : []
      form.excludeCustomerIds = row?.excludeCustomerIds ? [...row.excludeCustomerIds] : []
      form.channel = row?.channel || 'private'
      form.audience = row?.audience
        ? {
            ...row.audience,
            intentTiers: [...row.audience.intentTiers],
            includeTags: [...row.audience.includeTags],
            customerIds: [...row.audience.customerIds]
          }
        : emptyAudience()
      form.behaviorExclude = row?.behaviorExclude
        ? { ...row.behaviorExclude }
        : emptyBehaviorExclude()
      form.materials = row?.materials ? row.materials.map((item) => ({ ...item })) : []
      form.schedule = row?.schedule
        ? { ...row.schedule, weekdays: [...row.schedule.weekdays] }
        : emptySchedule()
    }
  )

  function resetForm() {
    formRef.value?.resetFields()
  }

  async function submit(status: StrategyStatus) {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return
    saving.value = true
    try {
      await saveStrategy({
        id: form.id || undefined,
        name: form.name,
        deptName: form.deptName,
        classScope: form.classScope,
        classNames: form.classScope === 'all' ? [] : form.classNames,
        excludeMode: form.excludeMode,
        excludeTags: form.excludeMode === 'tag' ? [...form.excludeTags] : [],
        excludeCustomerIds: form.excludeMode === 'customer' ? [...form.excludeCustomerIds] : [],
        channel: form.channel,
        audience: {
          ...form.audience,
          intentTiers: [...form.audience.intentTiers],
          includeTags: [...form.audience.includeTags],
          customerIds: [...form.audience.customerIds]
        },
        behaviorExclude: { ...form.behaviorExclude },
        materials: form.materials.map((item) => ({ ...item })),
        schedule: { ...form.schedule, weekdays: [...form.schedule.weekdays] },
        status
      })
      ElMessage.success(status === 'published' ? '已发布' : '已保存草稿')
      emit('update:modelValue', false)
      emit('saved')
    } catch (error) {
      ElMessage.error(error instanceof Error ? error.message : '保存失败')
    } finally {
      saving.value = false
    }
  }
</script>
