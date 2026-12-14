<template>
  <ElDialog
    :model-value="modelValue"
    title="客户跟进"
    width="680px"
    destroy-on-close
    @close="emit('update:modelValue', false)"
  >
    <ElForm ref="followRef" :model="followForm" :rules="followRules" label-width="100px">
      <ElFormItem label="客户">
        <ElInput :model-value="followForm.customerName" disabled />
      </ElFormItem>
      <ElFormItem label="上课课次">
        <ElTable :data="lessonList" size="small">
          <ElTableColumn prop="dayLabel" label="上课天数" width="90" />
          <ElTableColumn prop="date" label="日期" width="120" />
          <ElTableColumn label="约课链接" min-width="140">
            <template #default="{ row }">
              <ElButton
                v-for="link in row.links"
                :key="link"
                link
                type="primary"
                @click="openBookLink(link)"
              >
                {{ link }}
              </ElButton>
            </template>
          </ElTableColumn>
          <ElTableColumn label="约课状态" width="120">
            <template #default="{ row }">
              <ElRadioGroup v-model="row.bookStatus" :disabled="row.bookStatus === 'success'">
                <ElRadio value="success">成功</ElRadio>
                <ElRadio value="fail">失败</ElRadio>
              </ElRadioGroup>
            </template>
          </ElTableColumn>
        </ElTable>
      </ElFormItem>
      <ElFormItem label="作业状态">
        <ElRadioGroup v-model="followForm.homeworkStatus">
          <ElRadio value="submitted">提交</ElRadio>
          <ElRadio value="none">未提</ElRadio>
        </ElRadioGroup>
      </ElFormItem>
      <ElFormItem label="认可">
        <template v-if="isExperienceCamp">
          <ElCheckbox v-model="followForm.expressRecognition">表达认可</ElCheckbox>
        </template>
        <template v-else>
          <ElCheckbox v-model="followForm.quantRecognition">量化理念认可</ElCheckbox>
          <ElCheckbox v-model="followForm.advancedRecognition">高精尖理念认可</ElCheckbox>
          <ElCheckbox v-model="followForm.strategyRecognition">策略执行</ElCheckbox>
        </template>
      </ElFormItem>
      <ElFormItem label="客户股票">
        <ElInput v-model="followForm.stock" placeholder="输入后可回显" />
      </ElFormItem>
      <ElFormItem label="客户资金量">
        <ElSelect v-model="followForm.fundAmount" clearable style="width: 100%">
          <ElOption label="10万以下" value="10万以下" />
          <ElOption label="10-50万" value="10-50万" />
          <ElOption label="50万+" value="50万+" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="沟通内容" prop="content">
        <ElInput
          v-model="followForm.content"
          type="textarea"
          :rows="3"
          maxlength="500"
          show-word-limit
        />
      </ElFormItem>
    </ElForm>
    <template #footer>
      <ElButton @click="emit('update:modelValue', false)">取消</ElButton>
      <ElButton type="primary" :loading="followSaving" @click="handleFollow">提交</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
  import { computed, reactive, ref, watch } from 'vue'
  import { fetchFollowLessons, submitCustomerFollow } from '@/api/sales-intent'
  import type { CustomerPoolItem, FollowLessonItem } from '@/types/sales-intent'

  const props = defineProps<{
    modelValue: boolean
    customer: CustomerPoolItem | null
  }>()

  const emit = defineEmits<{
    'update:modelValue': [boolean]
    success: []
  }>()

  const followSaving = ref(false)
  const lessonList = ref<FollowLessonItem[]>([])
  const followRef = ref<FormInstance>()
  const followForm = reactive({
    id: 0,
    customerName: '',
    courseType: '',
    homeworkStatus: 'none',
    expressRecognition: false,
    quantRecognition: false,
    advancedRecognition: false,
    strategyRecognition: false,
    stock: '',
    fundAmount: '',
    content: ''
  })
  const followRules: FormRules = {
    content: [{ required: true, message: '请填写沟通内容', trigger: 'blur' }]
  }

  const isExperienceCamp = computed(
    () => followForm.courseType.includes('训练营') || followForm.courseType.includes('体验')
  )

  function openBookLink(link: string) {
    ElMessage.info(`打开约课链接：${link}`)
  }

  async function prepare(row: CustomerPoolItem) {
    followForm.id = row.id
    followForm.customerName = `${row.customerName}（${row.customerNickname}）`
    followForm.courseType = row.courseType
    followForm.homeworkStatus = 'none'
    followForm.expressRecognition = false
    followForm.quantRecognition = false
    followForm.advancedRecognition = false
    followForm.strategyRecognition = false
    followForm.stock = ''
    followForm.fundAmount = row.fundAmount || ''
    followForm.content = ''
    try {
      const res = await fetchFollowLessons(row.id)
      lessonList.value = res.data.map((i) => ({ ...i }))
    } catch (error: any) {
      lessonList.value = []
      ElMessage.warning(error?.message || '课次加载失败')
    }
  }

  async function handleFollow() {
    const valid = await followRef.value?.validate().catch(() => false)
    if (!valid) return
    followSaving.value = true
    try {
      const recognition = isExperienceCamp.value
        ? followForm.expressRecognition
          ? '表达认可'
          : undefined
        : [
            followForm.quantRecognition ? '量化理念认可' : '',
            followForm.advancedRecognition ? '高精尖理念认可' : '',
            followForm.strategyRecognition ? '策略执行' : ''
          ]
            .filter(Boolean)
            .join(',')
      const lessonStatus = lessonList.value
        .map((i) => `${i.dayLabel}:${i.bookStatus || 'unset'}`)
        .join(',')
      await submitCustomerFollow({
        id: followForm.id,
        content: followForm.content.trim(),
        stock: followForm.stock || undefined,
        fundAmount: followForm.fundAmount || undefined,
        lessonStatus,
        homeworkStatus: followForm.homeworkStatus,
        recognition
      })
      ElMessage.success('跟进提交成功，已写入沟通记录')
      emit('update:modelValue', false)
      emit('success')
    } catch (error: any) {
      ElMessage.error(error.message || '提交失败')
    } finally {
      followSaving.value = false
    }
  }

  watch(
    () => [props.modelValue, props.customer] as const,
    ([visible, customer]) => {
      if (visible && customer) prepare(customer)
    }
  )
</script>
