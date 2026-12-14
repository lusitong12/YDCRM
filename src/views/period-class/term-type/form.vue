<template>
  <div class="term-type-form-page">
    <ElCard shadow="never" class="breadcrumb-card">
      <div class="breadcrumb-content">
        <ElButton text @click="handleBack">
          <ElIcon><ArrowLeft /></ElIcon>
          返回期型列表
        </ElButton>
        <span class="divider">|</span>
        <span class="page-info">{{ isEdit ? '编辑期型' : '新增期型' }}</span>
      </div>
    </ElCard>

    <ElCard v-loading="loading" shadow="never" class="form-card">
      <ElForm ref="formRef" :model="form" :rules="rules" label-width="110px">
        <ElFormItem label="期型名称" prop="name">
          <ElInput
            v-model="form.name"
            maxlength="100"
            show-word-limit
            placeholder="请输入期型名称"
            style="width: 420px"
          />
        </ElFormItem>
        <ElFormItem label="所属品牌" prop="brandId">
          <ElSelect
            v-model="form.brandId"
            filterable
            placeholder="请选择所属品牌"
            style="width: 420px"
          >
            <ElOption
              v-for="b in brandOptions"
              :key="b.id"
              :label="b.label"
              :value="b.id"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="课程阶段" required>
          <StageEditor v-model="form.stages" :stage-options="stageOptions" />
        </ElFormItem>
      </ElForm>

      <div class="footer-actions">
        <ElButton @click="handleBack">取消</ElButton>
        <ElButton type="primary" :loading="saving" @click="handleSave">保存</ElButton>
      </div>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { ArrowLeft } from '@element-plus/icons-vue'
  import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
  import { computed, onMounted, reactive, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import {
    fetchEnabledCourseStages,
    fetchPcBrandOptions,
    fetchTermTypeDetail,
    saveTermType
  } from '@/api/period-class'
  import type { BrandOrgOption, CourseStageItem, StageLine } from '@/types/period-class'
  import StageEditor from '@/views/period-class/components/StageEditor.vue'

  defineOptions({ name: 'PeriodClassTermTypeForm' })

  const route = useRoute()
  const router = useRouter()
  const formRef = ref<FormInstance>()
  const loading = ref(false)
  const saving = ref(false)
  const brandOptions = ref<BrandOrgOption[]>([])
  const stageOptions = ref<CourseStageItem[]>([])

  const editId = computed(() => {
    const raw = route.query.id
    const id = Number(Array.isArray(raw) ? raw[0] : raw)
    return Number.isFinite(id) && id > 0 ? id : null
  })
  const isEdit = computed(() => editId.value != null)

  function createEmptyStage(): StageLine {
    return {
      uid: `s_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      stageId: null,
      stageName: '',
      days: 1
    }
  }

  const form = reactive({
    name: '',
    brandId: undefined as number | undefined,
    stages: [createEmptyStage()] as StageLine[]
  })

  const rules: FormRules = {
    name: [
      { required: true, message: '请输入期型名称', trigger: 'blur' },
      { min: 1, max: 100, message: '期型名称长度为 1-100 个字符', trigger: 'blur' }
    ],
    brandId: [{ required: true, message: '请选择所属品牌', trigger: 'change' }]
  }

  function handleBack() {
    router.back()
  }

  async function loadOptions() {
    const [brandRes, stageRes] = await Promise.all([
      fetchPcBrandOptions(true),
      fetchEnabledCourseStages()
    ])
    brandOptions.value = brandRes.data
    stageOptions.value = stageRes.data
  }

  async function loadDetail() {
    if (!editId.value) return
    const res = await fetchTermTypeDetail(editId.value)
    const detail = res.data
    form.name = detail.name
    form.stages = detail.stages?.length
      ? detail.stages.map((s) => ({ ...s }))
      : [createEmptyStage()]
    const matched = brandOptions.value.find((b) => b.label === detail.brandLabel)
    form.brandId = matched?.id
  }

  async function handleSave() {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return
    if (!form.stages.length) {
      ElMessage.error('至少配置一条课程阶段')
      return
    }
    saving.value = true
    try {
      await saveTermType({
        id: editId.value ?? undefined,
        name: form.name.trim(),
        brandId: form.brandId as number,
        stages: form.stages
      })
      ElMessage.success('保存成功')
      router.back()
    } catch (error: any) {
      ElMessage.error(error.message || '保存失败')
    } finally {
      saving.value = false
    }
  }

  onMounted(async () => {
    loading.value = true
    try {
      await loadOptions()
      await loadDetail()
    } catch (error: any) {
      ElMessage.error(error.message || '加载失败')
    } finally {
      loading.value = false
    }
  })
</script>

<style scoped lang="scss">
  .term-type-form-page {
    height: 100%;
    display: flex;
    flex-direction: column;
    gap: 16px;
    overflow: auto;
  }

  .breadcrumb-card,
  .form-card {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;
  }

  .breadcrumb-card {
    flex-shrink: 0;

    :deep(.el-card__body) {
      padding: 0 20px;
      height: 60px;
      display: flex;
      align-items: center;
    }
  }

  .breadcrumb-content {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;

    .divider {
      color: #dcdfe6;
    }

    .page-info {
      font-size: 14px;
      color: #303133;
      font-weight: 500;
    }
  }

  .form-card {
    :deep(.el-card__body) {
      padding: 24px 20px;
    }
  }

  .footer-actions {
    margin-top: 24px;
    padding-left: 110px;

    .el-button + .el-button {
      margin-left: 12px;
    }
  }
</style>
