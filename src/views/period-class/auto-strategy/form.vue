<template>
  <!-- 建期建班-自动建期策略表单 -->
  <div class="pc-form-page">
    <ElCard shadow="never" class="breadcrumb-card">
      <div class="breadcrumb-content">
        <ElButton text @click="handleBack">
          <ElIcon><ArrowLeft /></ElIcon>
          返回策略列表
        </ElButton>
        <span class="divider">|</span>
        <span class="page-info">{{ pageTitle }}</span>
      </div>
    </ElCard>

    <ElCard shadow="never" class="form-card">
      <ElForm
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="110px"
        :disabled="isView"
        style="max-width: 720px"
      >
        <ElFormItem label="策略名称" prop="name">
          <ElInput v-model="form.name" maxlength="100" show-word-limit placeholder="请输入策略名称" />
        </ElFormItem>
        <ElFormItem label="适用期型" prop="termTypeId">
          <ElSelect
            v-model="form.termTypeId"
            filterable
            placeholder="请选择期型"
            style="width: 100%"
            @change="onTermTypeChange"
          >
            <ElOption
              v-for="item in termTypeOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="状态" prop="status">
          <ElSwitch
            v-model="form.status"
            active-value="enabled"
            inactive-value="disabled"
            active-text="启用"
            inactive-text="禁用"
          />
        </ElFormItem>
        <ElFormItem label="备注" prop="remark">
          <ElInput
            v-model="form.remark"
            type="textarea"
            :rows="3"
            maxlength="200"
            show-word-limit
            placeholder="选填"
          />
        </ElFormItem>
      </ElForm>

      <div v-if="form.termTypeId" class="stage-block">
        <div class="stage-title">课程阶段（只读，来自期型）</div>
        <StageEditor
          v-model="previewStages"
          :stage-options="[]"
          readonly
          :show-time="false"
        />
      </div>

      <div v-if="!isView" class="footer-actions">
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
    fetchAutoStrategyDetail,
    fetchTermTypeDetail,
    fetchTermTypeList,
    saveAutoStrategy
  } from '@/api/period-class'
  import type { EnableStatus, StageLine, TermTypeItem } from '@/types/period-class'
  import StageEditor from '@/views/period-class/components/StageEditor.vue'

  defineOptions({ name: 'PeriodClassAutoStrategyForm' })

  const route = useRoute()
  const router = useRouter()
  const formRef = ref<FormInstance>()
  const saving = ref(false)
  const termTypeOptions = ref<TermTypeItem[]>([])
  const previewStages = ref<StageLine[]>([])

  const editId = computed(() => {
    const raw = route.query.id
    const n = Number(raw)
    return Number.isFinite(n) && n > 0 ? n : 0
  })
  const isView = computed(() => route.query.mode === 'view')
  const pageTitle = computed(() => {
    if (isView.value) return '查看自动建期策略'
    if (editId.value) return '编辑自动建期策略'
    return '新增自动建期策略'
  })

  const form = reactive({
    name: '',
    termTypeId: undefined as number | undefined,
    status: 'enabled' as EnableStatus,
    remark: ''
  })

  const rules: FormRules = {
    name: [{ required: true, message: '请填写策略名称', trigger: 'blur' }],
    termTypeId: [{ required: true, message: '请选择适用期型', trigger: 'change' }],
    status: [{ required: true, message: '请选择状态', trigger: 'change' }]
  }

  async function loadTermTypes() {
    const res = await fetchTermTypeList({ page: 1, pageSize: 100 })
    termTypeOptions.value = res.data.list
  }

  async function applyTermType(id: number) {
    const res = await fetchTermTypeDetail(id)
    previewStages.value = (res.data.stages || []).map((s) => ({ ...s }))
  }

  async function onTermTypeChange(id: number) {
    if (!id) {
      previewStages.value = []
      return
    }
    try {
      await applyTermType(id)
    } catch (error: any) {
      ElMessage.error(error.message || '加载期型失败')
    }
  }

  async function loadDetail() {
    if (!editId.value) return
    const res = await fetchAutoStrategyDetail(editId.value)
    const row = res.data
    form.name = row.name
    form.termTypeId = row.termTypeId
    form.status = row.status
    form.remark = row.remark || ''
    previewStages.value = (row.stages || []).map((s) => ({ ...s }))
  }

  async function handleSave() {
    if (isView.value) return
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return
    if (!form.termTypeId) return
    saving.value = true
    try {
      await saveAutoStrategy({
        id: editId.value || undefined,
        name: form.name.trim(),
        termTypeId: form.termTypeId,
        remark: form.remark,
        status: form.status
      })
      ElMessage.success('保存成功')
      router.push('/period-class/auto-strategy')
    } catch (error: any) {
      ElMessage.error(error.message || '保存失败')
    } finally {
      saving.value = false
    }
  }

  function handleBack() {
    router.push('/period-class/auto-strategy')
  }

  onMounted(async () => {
    try {
      await loadTermTypes()
      await loadDetail()
    } catch (error: any) {
      ElMessage.error(error.message || '加载失败')
    }
  })
</script>

<style lang="scss" scoped>
  .pc-form-page {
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
    height: 60px;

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
      padding: 20px;
    }
  }

  .stage-block {
    margin-top: 8px;
    max-width: 900px;
  }

  .stage-title {
    margin-bottom: 8px;
    font-weight: 500;
    color: #303133;
  }

  .footer-actions {
    margin-top: 24px;
  }
</style>
