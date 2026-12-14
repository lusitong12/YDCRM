<!-- 新建/编辑作业 -->
<template>
  <div class="page-container homework-edit-page">
    <el-card class="breadcrumb-card" shadow="never">
      <div class="breadcrumb-content">
        <div class="breadcrumb-left">
          <el-button text @click="handleBack">
            <el-icon><ArrowLeft /></el-icon>
            返回作业列表
          </el-button>
          <span class="divider">|</span>
          <span class="page-info">{{ isEdit ? '编辑作业' : '新建作业' }}</span>
        </div>
        <div class="breadcrumb-actions">
          <el-button @click="handleBack">取消</el-button>
          <el-button type="primary" :loading="submitLoading" @click="handleSubmit">保存</el-button>
        </div>
      </div>
    </el-card>

    <el-scrollbar v-loading="loading" class="content-scrollbar">
      <el-card class="form-card" shadow="never">
        <el-form ref="formRef" :model="form" :rules="formRules" label-width="120px">
          <el-divider content-position="left">基本信息</el-divider>

          <el-form-item label="作业标题" prop="title">
            <el-input
              v-model="form.title"
              maxlength="100"
              show-word-limit
              placeholder="请输入作业标题"
              style="width: 480px"
            />
          </el-form-item>

          <el-form-item label="作业说明">
            <el-input
              v-model="form.description"
              type="textarea"
              :rows="3"
              maxlength="500"
              show-word-limit
              placeholder="请输入作业说明（选填）"
              style="width: 480px"
            />
          </el-form-item>

          <el-form-item label="作业模式" prop="mode">
            <el-radio-group v-model="form.mode" @change="handleModeChange">
              <el-radio
                v-for="item in HOMEWORK_MODE_OPTIONS"
                :key="item.value"
                :value="item.value"
              >
                {{ item.label }}
              </el-radio>
            </el-radio-group>
          </el-form-item>

          <el-form-item label="截止时间" prop="deadline">
            <el-date-picker
              v-model="form.deadline"
              type="datetime"
              placeholder="请选择截止时间"
              value-format="YYYY-MM-DD HH:mm:ss"
              style="width: 280px"
            />
          </el-form-item>

          <el-form-item v-if="form.mode === 'timed'" label="作答时长" prop="duration">
            <el-input-number v-model="form.duration" :min="10" :max="300" />
            <span class="inline-label">分钟</span>
          </el-form-item>

          <el-form-item label="提交次数" prop="maxSubmit">
            <el-input-number v-model="form.maxSubmit" :min="1" :max="10" />
            <span class="inline-label">次</span>
          </el-form-item>

          <el-form-item label="成绩策略" prop="scoreStrategy">
            <el-radio-group v-model="form.scoreStrategy">
              <el-radio
                v-for="item in SCORE_STRATEGY_OPTIONS"
                :key="item.value"
                :value="item.value"
              >
                {{ item.label }}
              </el-radio>
            </el-radio-group>
          </el-form-item>

          <el-divider content-position="left">组卷（从题库选题）</el-divider>

          <el-form-item label="题目" prop="questionIds">
            <el-select
              v-model="form.questionIds"
              multiple
              filterable
              collapse-tags
              collapse-tags-tooltip
              placeholder="请从题库选择题目"
              style="width: 100%"
            >
              <el-option
                v-for="item in questionOptions"
                :key="item.id"
                :label="`[${QUESTION_TYPE_LABEL_MAP[item.type]}] ${item.stem}`"
                :value="item.id"
              />
            </el-select>
            <div v-if="form.questionIds.length" class="form-tip">
              已选 {{ form.questionIds.length }} 题，预估总分 {{ selectedTotalScore }} 分
            </div>
          </el-form-item>

          <el-divider content-position="left">分配对象</el-divider>

          <el-form-item label="目标期次">
            <el-select
              v-model="form.classIds"
              multiple
              collapse-tags
              collapse-tags-tooltip
              placeholder="请选择期次（可多选）"
              style="width: 100%"
            >
              <el-option
                v-for="item in classOptions"
                :key="item.id"
                :label="`${item.name}（${item.studentCount}人）`"
                :value="item.id"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="指定学员">
            <el-select
              v-model="form.studentIds"
              multiple
              filterable
              collapse-tags
              collapse-tags-tooltip
              placeholder="可额外指定或补发个别学员（选填）"
              style="width: 100%"
            >
              <el-option
                v-for="item in studentOptions"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              />
            </el-select>
            <div class="form-tip">支持按期次批量布置，也可对个别学员补发或单独布置</div>
          </el-form-item>
        </el-form>
      </el-card>
    </el-scrollbar>
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted, reactive, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
  import { ArrowLeft } from '@element-plus/icons-vue'
  import {
    addHomework,
    getHomeworkClassOptions,
    getHomeworkDetail,
    getHomeworkStudentOptions,
    updateHomework
  } from '@/api/homework/homework'
  import { getQuestionList } from '@/api/homework/question'
  import type { HomeworkFormData } from '@/types/homework/homework'
  import {
    HOMEWORK_MODE_OPTIONS,
    SCORE_STRATEGY_OPTIONS
  } from '@/types/homework/homework'
  import type { Question } from '@/types/homework/question'
  import { QUESTION_TYPE_LABEL_MAP } from '@/types/homework/question'

  defineOptions({ name: 'HomeworkEdit' })

  const route = useRoute()
  const router = useRouter()
  const formRef = ref<FormInstance>()
  const loading = ref(false)
  const submitLoading = ref(false)
  const questionOptions = ref<Question[]>([])
  const classOptions = ref<{ id: number; name: string; studentCount: number }[]>([])
  const studentOptions = ref<{ id: number; name: string; classId: number }[]>([])

  const routeId = computed(() => route.params.id as string)
  const isEdit = computed(() => routeId.value !== 'create' && routeId.value !== 'new')
  const homeworkId = computed(() => (isEdit.value ? Number(routeId.value) : 0))

  const form = reactive<HomeworkFormData>({
    title: '',
    description: '',
    mode: 'normal',
    deadline: '',
    duration: 60,
    maxSubmit: 1,
    scoreStrategy: 'latest',
    questionIds: [],
    classIds: [],
    studentIds: []
  })

  const formRules: FormRules = {
    title: [{ required: true, message: '请输入作业标题', trigger: 'blur' }],
    mode: [{ required: true, message: '请选择作业模式', trigger: 'change' }],
    deadline: [{ required: true, message: '请选择截止时间', trigger: 'change' }],
    duration: [{ required: true, message: '请设置作答时长', trigger: 'blur' }],
    maxSubmit: [{ required: true, message: '请设置提交次数', trigger: 'blur' }],
    questionIds: [{ required: true, message: '请至少选择一道题目', trigger: 'change', type: 'array' }]
  }

  const selectedTotalScore = computed(() => {
    return form.questionIds.reduce((sum, id) => {
      const question = questionOptions.value.find((item) => item.id === id)
      return sum + (question?.score || 0)
    }, 0)
  })

  const handleModeChange = () => {
    if (form.mode === 'timed') {
      form.maxSubmit = 1
      form.duration = form.duration || 60
    }
  }

  const loadOptions = async () => {
    const [questionRes, classRes, studentRes] = await Promise.all([
      getQuestionList({ page: 1, pageSize: 100 }),
      getHomeworkClassOptions(),
      getHomeworkStudentOptions()
    ])
    if (questionRes.code === 200) {
      questionOptions.value = questionRes.data.list
    }
    if (classRes.code === 200) {
      classOptions.value = classRes.data
    }
    if (studentRes.code === 200) {
      studentOptions.value = studentRes.data
    }
  }

  const loadDetail = async () => {
    if (!isEdit.value) return
    loading.value = true
    try {
      const res = await getHomeworkDetail(homeworkId.value)
      if (res.code === 200) {
        const data = res.data
        form.title = data.title
        form.description = data.description
        form.mode = data.mode
        form.deadline = data.deadline
        form.duration = data.duration
        form.maxSubmit = data.maxSubmit
        form.scoreStrategy = data.scoreStrategy
        form.questionIds = data.questions.map((item) => item.questionId)
        form.classIds = [...data.assignment.classIds]
        form.studentIds = [...data.assignment.studentIds]
      }
    } finally {
      loading.value = false
    }
  }

  const handleBack = () => {
    router.push('/homework-list')
  }

  const handleSubmit = async () => {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return

    if (!form.classIds.length && !form.studentIds.length) {
      ElMessage.warning('请至少选择一个期次或指定学员')
      return
    }

    submitLoading.value = true
    try {
      const payload = { ...form }
      if (payload.mode !== 'timed') {
        delete payload.duration
      }

      const res = isEdit.value
        ? await updateHomework(homeworkId.value, payload)
        : await addHomework(payload)

      if (res.code === 200) {
        ElMessage.success(isEdit.value ? '保存成功' : '创建成功')
        router.push('/homework-list')
      }
    } catch (error) {
      ElMessage.error((error as Error).message)
    } finally {
      submitLoading.value = false
    }
  }

  onMounted(async () => {
    await loadOptions()
    await loadDetail()
  })
</script>

<style scoped lang="scss">
  .homework-edit-page {
    height: 100%;
    display: flex;
    flex-direction: column;
    gap: 16px;
    box-sizing: border-box;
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
      padding: 12px 20px;
    }

    .breadcrumb-content {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .breadcrumb-left {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .divider {
      color: var(--el-border-color);
    }

    .page-info {
      font-weight: 600;
    }

    .breadcrumb-actions {
      display: flex;
      gap: 12px;
    }
  }

  .content-scrollbar {
    flex: 1;
    overflow: hidden;
  }

  .form-card {
    :deep(.el-card__body) {
      padding: 24px 32px 32px;
    }
  }

  .inline-label {
    margin-left: 8px;
    color: var(--el-text-color-secondary);
    font-size: 13px;
  }

  .form-tip {
    margin-top: 6px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
</style>
