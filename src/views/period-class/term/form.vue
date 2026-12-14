<template>
  <!-- 建期建班-期次新增/编辑 -->
  <div class="pc-form-page">
    <ElCard shadow="never" class="breadcrumb-card">
      <div class="breadcrumb-content">
        <ElButton text @click="handleBack">
          <ElIcon><ArrowLeft /></ElIcon>
          返回期次列表
        </ElButton>
        <span class="divider">|</span>
        <span class="page-info">{{ pageTitle }}</span>
      </div>
    </ElCard>

    <ElCard shadow="never" class="form-card">
      <ElForm ref="formRef" :model="form" :rules="rules" label-width="110px" style="max-width: 720px">
        <ElFormItem label="期次名称" prop="name">
          <ElInput v-model="form.name" maxlength="100" show-word-limit placeholder="请输入期次名称" />
        </ElFormItem>
        <ElFormItem label="期型" prop="termTypeId">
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
        <ElFormItem label="讲师" prop="teacherId">
          <ElSelect
            v-model="form.teacherId"
            filterable
            placeholder="请选择讲师"
            style="width: 100%"
          >
            <ElOption
              v-for="item in teacherOptions"
              :key="item.id"
              :label="item.label"
              :value="item.id"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="进线开始" prop="intakeStart">
          <ElDatePicker
            v-model="form.intakeStart"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            placeholder="请选择"
            style="width: 100%"
          />
        </ElFormItem>
        <ElFormItem label="进线结束" prop="intakeEnd">
          <ElDatePicker
            v-model="form.intakeEnd"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            placeholder="请选择"
            style="width: 100%"
          />
        </ElFormItem>
        <ElFormItem label="开课时间" prop="classStart">
          <ElDatePicker
            v-model="form.classStart"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            placeholder="请选择"
            style="width: 100%"
          />
        </ElFormItem>
      </ElForm>

      <div class="stage-block">
        <div class="stage-title">课程阶段</div>
        <StageEditor
          v-model="form.stages"
          :stage-options="stageOptions"
          :show-time="false"
        />
      </div>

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
    fetchPcEmpOptions,
    fetchPcTermDetail,
    fetchTermTypeDetail,
    fetchTermTypeList,
    savePcTerm
  } from '@/api/period-class'
  import type {
    CourseStageItem,
    EmpOption,
    StageLine,
    TermTypeItem
  } from '@/types/period-class'
  import StageEditor from '@/views/period-class/components/StageEditor.vue'

  defineOptions({ name: 'PeriodClassTermForm' })

  const route = useRoute()
  const router = useRouter()
  const formRef = ref<FormInstance>()
  const saving = ref(false)
  const termTypeOptions = ref<TermTypeItem[]>([])
  const teacherOptions = ref<EmpOption[]>([])
  const stageOptions = ref<CourseStageItem[]>([])

  const editId = computed(() => {
    const n = Number(route.query.id)
    return Number.isFinite(n) && n > 0 ? n : 0
  })
  const pageTitle = computed(() => (editId.value ? '编辑期次' : '新增期次'))

  function genUid() {
    return `s_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
  }

  const form = reactive({
    name: '',
    termTypeId: undefined as number | undefined,
    teacherId: undefined as number | undefined,
    intakeStart: '',
    intakeEnd: '',
    classStart: '',
    stages: [] as StageLine[]
  })

  const rules: FormRules = {
    name: [{ required: true, message: '请填写期次名称', trigger: 'blur' }],
    termTypeId: [{ required: true, message: '请选择期型', trigger: 'change' }],
    teacherId: [{ required: true, message: '请选择讲师', trigger: 'change' }],
    intakeStart: [{ required: true, message: '请选择进线开始时间', trigger: 'change' }],
    intakeEnd: [{ required: true, message: '请选择进线结束时间', trigger: 'change' }],
    classStart: [{ required: true, message: '请选择开课时间', trigger: 'change' }]
  }

  async function loadOptions() {
    const [tt, emp, stages] = await Promise.all([
      fetchTermTypeList({ page: 1, pageSize: 100 }),
      fetchPcEmpOptions(true),
      fetchEnabledCourseStages()
    ])
    termTypeOptions.value = tt.data.list
    teacherOptions.value = emp.data
    stageOptions.value = stages.data
  }

  async function onTermTypeChange(id: number) {
    if (!id) {
      form.stages = []
      return
    }
    try {
      const res = await fetchTermTypeDetail(id)
      form.stages = (res.data.stages || []).map((s) => ({
        ...s,
        uid: s.uid || genUid()
      }))
    } catch (error: any) {
      ElMessage.error(error.message || '加载期型阶段失败')
    }
  }

  async function loadDetail() {
    if (!editId.value) return
    const res = await fetchPcTermDetail(editId.value)
    const row = res.data
    form.name = row.name
    form.termTypeId = row.termTypeId
    form.teacherId = row.teacherId
    form.intakeStart = row.intakeStart
    form.intakeEnd = row.intakeEnd
    form.classStart = row.classStart
    form.stages = (row.stages || []).map((s) => ({ ...s }))
  }

  async function handleSave() {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return
    if (!form.termTypeId || !form.teacherId) return
    if (!form.stages.length) {
      ElMessage.warning('请配置课程阶段')
      return
    }
    if (form.stages.some((s) => !s.stageId)) {
      ElMessage.warning('请完善课程阶段')
      return
    }
    saving.value = true
    try {
      await savePcTerm({
        id: editId.value || undefined,
        name: form.name.trim(),
        termTypeId: form.termTypeId,
        teacherId: form.teacherId,
        intakeStart: form.intakeStart,
        intakeEnd: form.intakeEnd,
        classStart: form.classStart,
        stages: form.stages
      })
      ElMessage.success('保存成功')
      router.push('/period-class/term')
    } catch (error: any) {
      ElMessage.error(error.message || '保存失败')
    } finally {
      saving.value = false
    }
  }

  function handleBack() {
    router.push('/period-class/term')
  }

  onMounted(async () => {
    try {
      await loadOptions()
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
    max-width: 960px;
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
