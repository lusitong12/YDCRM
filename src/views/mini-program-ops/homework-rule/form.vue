<template>
  <!-- 教学运营 · 作业规则策略配置（表单：一条规则一个课节） -->
  <div class="page-container">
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

    <ElScrollbar class="content-scrollbar">
      <ElForm
        ref="formRef"
        :model="form"
        :rules="rules"
        :disabled="isView"
        label-width="110px"
        class="rule-form"
      >
        <ElCard shadow="never" class="form-card">
          <div class="card-title">基本信息</div>
          <ElFormItem label="策略名称" prop="name" required>
            <ElInput
              v-model="form.name"
              maxlength="50"
              show-word-limit
              placeholder="如：训练营·社群期第2课回测作业"
            />
          </ElFormItem>
          <ElFormItem label="状态" prop="status">
            <ElSwitch
              v-model="form.status"
              active-value="enabled"
              inactive-value="disabled"
              active-text="启用"
              inactive-text="停用"
            />
          </ElFormItem>
          <ElFormItem label="备注" prop="remark">
            <ElInput
              v-model="form.remark"
              type="textarea"
              :rows="2"
              maxlength="200"
              show-word-limit
              placeholder="选填，如提醒口径、启用前置条件"
            />
          </ElFormItem>
        </ElCard>

        <ElCard shadow="never" class="form-card">
          <div class="card-title">规则范围</div>
          <p class="field-tip field-tip-top">课程分类</p>
          <ElFormItem label="课程类型" prop="courseType" required>
            <ElSelect
              v-model="form.courseType"
              placeholder="请选择课程类型"
              style="width: 100%"
              @change="onCourseTypeChange"
            >
              <ElOption v-for="item in courseTypeOptions" :key="item" :label="item" :value="item" />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="适用期型" prop="termType" required>
            <ElSelect
              v-model="form.termType"
              :disabled="!form.courseType"
              :placeholder="form.courseType ? '请选择适用期型' : '请先选择课程类型'"
              style="width: 100%"
              @change="onTermTypeChange"
            >
              <ElOption v-for="item in termTypeOptions" :key="item" :label="item" :value="item" />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="生效期次范围" prop="termScope" required>
            <ElRadioGroup v-model="form.termScope" @change="onTermScopeChange">
              <ElRadio value="all">全部期次</ElRadio>
              <ElRadio value="specified">指定期次</ElRadio>
            </ElRadioGroup>
          </ElFormItem>
          <ElFormItem
            v-if="form.termScope === 'specified'"
            label="指定期次"
            prop="termNames"
            required
          >
            <ElSelect
              v-model="form.termNames"
              multiple
              collapse-tags
              collapse-tags-tooltip
              :placeholder="
                termOptions.length ? '请选择期次（可多选）' : '请先选择课程类型与适用期型'
              "
              style="width: 100%"
            >
              <ElOption v-for="item in termOptions" :key="item" :label="item" :value="item" />
            </ElSelect>
          </ElFormItem>
          <p class="field-tip field-tip-top">客户分类（只给所选部门客户发作业）</p>
          <ElFormItem label="适用部门" prop="deptNames" required>
            <DeptTreePicker
              v-model="form.deptNames"
              :data="deptTree"
              :disabled="isView"
              :default-expand-all="true"
              placeholder="请选择部门"
            />
          </ElFormItem>
          <ElFormItem label="排除客户标签" prop="excludeTags">
            <ElSelect
              v-model="form.excludeTags"
              multiple
              collapse-tags
              collapse-tags-tooltip
              filterable
              placeholder="命中任一标签的客户不自动下发"
              style="width: 100%"
            >
              <ElOption v-for="tag in customerTags" :key="tag" :label="tag" :value="tag" />
            </ElSelect>
          </ElFormItem>
          <p class="field-tip">
            发布判定：课程分类匹配 → 客户在适用部门内 → 未命中排除标签 →
            到达发布时间或暗号触发后，自动下发作业。
          </p>
        </ElCard>

        <ElCard shadow="never" class="form-card">
          <div class="card-title">作业内容</div>
          <ElFormItem label="课节" prop="lesson.lessonNo" required>
            <ElSelect v-model="form.lesson.lessonNo" placeholder="请选择课节" style="width: 100%">
              <ElOption v-for="no in lessonNos" :key="no" :label="`第${no}课`" :value="no" />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="作业标题" prop="lesson.title" required>
            <ElInput
              v-model="form.lesson.title"
              maxlength="40"
              show-word-limit
              placeholder="如：第2课 · 买卖方法回测"
            />
          </ElFormItem>
          <ElFormItem label="作业类型" prop="lesson.kind" required>
            <ElSelect v-model="form.lesson.kind" style="width: 100%">
              <ElOption
                v-for="item in kindOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
                :disabled="item.disabled"
              />
            </ElSelect>
          </ElFormItem>

          <RuleSurveyFields
            v-if="form.lesson.kind === 'survey'"
            v-model:survey-channel="form.lesson.surveyChannel"
            v-model:external-survey-id="form.lesson.externalSurveyId"
            v-model:external-survey-name="form.lesson.externalSurveyName"
            v-model:paper-id="form.lesson.paperId"
            v-model:paper-name="form.lesson.paperName"
          />

          <ElFormItem
            v-if="form.lesson.kind === 'strategy'"
            label="策略名称"
            prop="lesson.strategyNames"
            required
          >
            <div class="keyword-fields">
              <ElSelect
                v-model="form.lesson.strategyNames"
                multiple
                collapse-tags
                collapse-tags-tooltip
                filterable
                placeholder="请选择回测策略"
                style="width: 100%"
              >
                <ElOption v-for="item in strategyOptions" :key="item" :label="item" :value="item" />
              </ElSelect>
              <span class="field-hint">
                匹配对应策略的回测埋点数据，支持多选，回测任一策略即可
              </span>
            </div>
          </ElFormItem>

          <RuleTimingFields
            v-model:timing="form.lesson.timing"
            v-model:deadline-mode="form.lesson.deadlineMode"
            v-model:deadline-days="form.lesson.deadlineDays"
          />

          <ElFormItem label="发布内容" prop="lesson.publishContents" required>
            <PublishContentsEditor
              v-model="form.lesson.publishContents"
              :disabled="isView"
              :text-only="form.lesson.kind === 'wecom'"
              :survey-paper="crmSurveyPaperMeta"
            />
          </ElFormItem>

          <template v-if="form.lesson.kind === 'wecom'">
            <ElFormItem label="回复关键词" prop="lesson.collectKeywords" required>
              <KeywordTagInput
                v-model="form.lesson.collectKeywords"
                :max-count="COLLECT_KEYWORD_MAX_COUNT"
                :max-length="COLLECT_KEYWORD_MAX_LENGTH"
                placeholder="输入关键词，如：A、B"
                hint="客户回复任一命中即完成作业；最多 20 个，单个 20 字以内"
                :empty-message="RULE_MESSAGE.collectKeywordEmpty"
                :too-many-message="RULE_MESSAGE.collectKeywordsTooMany"
                :too-long-message="RULE_MESSAGE.collectKeywordTooLong"
                duplicate-message="该关键词已添加"
              />
            </ElFormItem>
          </template>
        </ElCard>

        <ElCard shadow="never" class="form-card">
          <div class="card-title">批改与奖励</div>
          <ElFormItem label="批改方式" prop="reviewMode" required>
            <ElRadioGroup v-model="form.reviewMode">
              <ElRadio value="auto">自动批改</ElRadio>
              <ElRadio value="manual">手动确认</ElRadio>
            </ElRadioGroup>
            <p v-if="form.lesson.kind === 'strategy'" class="field-hint-block">
              自动批改：客户累计收益达到「正确标准」时，系统自动判定为正确
            </p>
            <p v-else-if="form.lesson.kind === 'wecom'" class="field-hint-block">
              自动批改：客户回答命中预设正确答案时，系统自动判定为正确
            </p>
            <p v-else class="field-hint-block">
              外渠问卷无标准答案，仅支持手动确认批改；系统内问卷支持客观题自动初判
            </p>
          </ElFormItem>

          <ElFormItem label="达标奖励">
            <ElSwitch
              v-model="rewardEnabled"
              active-text="开启"
              inactive-text="关闭"
              @change="onRewardToggle"
            />
          </ElFormItem>

          <template v-if="rewardEnabled">
            <ElFormItem
              v-if="form.lesson.kind === 'strategy'"
              label="发奖条件"
              prop="rewardThreshold"
              required
            >
              <div class="inline-fields">
                <span class="field-hint">策略累计收益 ≥</span>
                <ElInputNumber
                  v-model="form.rewardThreshold"
                  :min="0"
                  :max="99999"
                  :controls="false"
                  class="threshold-input"
                />
                <span class="field-hint">% 可发放奖励</span>
              </div>
            </ElFormItem>
            <ElFormItem label="奖励说明" prop="rewardDesc">
              <ElInput
                v-model="form.rewardDesc"
                type="textarea"
                :rows="2"
                maxlength="200"
                show-word-limit
                placeholder="选填，如达标学员可领取指引文档"
              />
            </ElFormItem>
            <ElFormItem label="奖励发放" prop="rewardDispatchMode" required>
              <ElRadioGroup v-model="form.rewardDispatchMode">
                <ElRadio value="auto">自动发放</ElRadio>
                <ElRadio value="manual">手动确认</ElRadio>
              </ElRadioGroup>
            </ElFormItem>
            <ElFormItem label="奖励素材" prop="rewardFiles" required>
              <ContentFileUpload
                v-model="form.rewardFiles"
                :limit="3"
                tip="图片或文档，最多 3 个（必填）"
              />
            </ElFormItem>
          </template>
        </ElCard>

        <ElCard
          v-if="form.lesson.kind === 'strategy' || form.lesson.kind === 'wecom'"
          shadow="never"
          class="form-card"
        >
          <div class="card-title">正确标准</div>
          <p class="field-tip field-tip-top">
            {{
              correctStandardRequired
                ? '当前配置下为必填'
                : '选填；自动批改时必填；企微互动型开启达标奖励时也必填（发奖以是否正确为准）'
            }}
          </p>

          <ElFormItem
            v-if="form.lesson.kind === 'strategy'"
            label="累计收益阈值"
            prop="passReturnThreshold"
            :required="correctStandardRequired"
          >
            <div class="inline-fields">
              <span class="field-hint">策略累计收益 ≥</span>
              <ElInputNumber
                v-model="form.passReturnThreshold"
                :min="0"
                :max="99999"
                :controls="false"
                class="threshold-input"
              />
              <span class="field-hint">% 判定为正确</span>
            </div>
            <p class="field-hint-block">与发奖阈值独立；自动批改时按此标准判定是否正确</p>
          </ElFormItem>

          <ElFormItem
            v-if="form.lesson.kind === 'wecom'"
            label="预设正确答案"
            prop="lesson.correctAnswers"
            :required="correctStandardRequired"
          >
            <div class="correct-answers-field">
              <ElCheckboxGroup
                v-model="form.lesson.correctAnswers"
                :disabled="!wecomAnswerOptions.length"
              >
                <ElCheckbox v-for="item in wecomAnswerOptions" :key="item" :value="item">
                  {{ item }}
                </ElCheckbox>
              </ElCheckboxGroup>
              <p v-if="!wecomAnswerOptions.length" class="field-hint-block">
                请先在作业内容中配置回复关键词（如 A、B）
              </p>
              <p v-else class="field-hint-block">
                可多选；客户回答命中任一预设答案即视为正确（自动批改时生效）
              </p>
            </div>
          </ElFormItem>
        </ElCard>
      </ElForm>

      <div v-if="!isView" class="footer-actions">
        <ElButton @click="handleBack">取消</ElButton>
        <ElButton type="primary" :loading="saving" @click="handleSave">保存</ElButton>
      </div>
    </ElScrollbar>
  </div>
</template>

<script setup lang="ts">
  import { ArrowLeft } from '@element-plus/icons-vue'
  import { ElMessage, type FormInstance } from 'element-plus'
  import { computed, onMounted, reactive, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import {
    fetchHomeworkRule,
    fetchHomeworkRuleOptions,
    saveHomeworkRule
  } from '@/api/mini-program-ops'
  import type {
    HomeworkContentFile,
    HomeworkRuleForm,
    PublishContentItem,
    RuleDeptNode,
    RuleKindOption,
    RuleLesson,
    RuleTermScope
  } from '@/types/mini-program-ops'
  import {
    COLLECT_KEYWORD_MAX_COUNT,
    COLLECT_KEYWORD_MAX_LENGTH,
    RULE_MESSAGE,
    buildPaperSurveyLinks,
    isCorrectStandardRequired
  } from '@/types/mini-program-ops-format'
  import DeptTreePicker from '../components/DeptTreePicker.vue'
  import KeywordTagInput from '../components/KeywordTagInput.vue'
  import ContentFileUpload from '../components/ContentFileUpload.vue'
  import PublishContentsEditor from '../components/PublishContentsEditor.vue'
  import RuleSurveyFields from '../components/RuleSurveyFields.vue'
  import RuleTimingFields from '../components/RuleTimingFields.vue'
  import { createFormRules } from './form-rules'

  defineOptions({ name: 'TeachingOpsHomeworkRuleForm' })

  const route = useRoute()
  const router = useRouter()
  const formRef = ref<FormInstance>()
  const saving = ref(false)
  const courseTypeOptions = ref<string[]>([])
  const termTypesByCourse = ref<Record<string, string[]>>({})
  const lessonNos = ref<number[]>([])
  const kindOptions = ref<RuleKindOption[]>([])
  const termOptionsMap = ref<Record<string, Record<string, string[]>>>({})
  const customerTags = ref<string[]>([])
  const deptTree = ref<RuleDeptNode[]>([])
  const strategyOptions = ref<string[]>([])

  const editId = computed(() => {
    const value = Number(route.query.id)
    return Number.isFinite(value) && value > 0 ? value : 0
  })
  const isView = computed(() => route.query.mode === 'view')
  const pageTitle = computed(() => {
    if (isView.value) return '查看作业策略'
    return editId.value ? '编辑作业策略' : '新增作业策略'
  })

  function createPublishContents(): PublishContentItem[] {
    return [{ id: `pc-${Date.now()}`, type: 'text', text: '', delaySeconds: 0 }]
  }

  function createLesson(): RuleLesson {
    return {
      lessonNo: lessonNos.value[0] ?? 1,
      title: '',
      kind: 'strategy',
      timing: {
        mode: 'schedule',
        anchor: 'after_lesson',
        offset: 30,
        unit: 'minute',
        keywords: [],
        replyLimit: 'unlimited',
        validAnchor: 'after_lesson',
        validFrom: 0,
        validTo: 24,
        validUnit: 'hour'
      },
      deadlineMode: 'after_lesson',
      deadlineDays: 3,
      strategyNames: [],
      collectKeywords: [],
      correctAnswers: [],
      wecomText: '',
      contentFiles: [],
      publishContents: createPublishContents()
    }
  }

  const form = reactive<HomeworkRuleForm>({
    name: '',
    courseType: '',
    termType: '',
    termScope: 'all' as RuleTermScope,
    termNames: [],
    deptNames: [],
    excludeTags: [],
    rewardEnabled: false,
    passReturnThreshold: undefined as number | undefined,
    rewardThreshold: undefined,
    rewardDesc: '',
    rewardFiles: [] as HomeworkContentFile[],
    reviewMode: 'manual' as 'auto' | 'manual',
    rewardDispatchMode: 'manual' as 'auto' | 'manual',
    lesson: createLesson(),
    status: 'enabled',
    remark: ''
  })

  /** 适用期型选项：受所选课程类型约束 */
  const termTypeOptions = computed(() => termTypesByCourse.value[form.courseType] || [])

  /** 指定期次选项：课程类型 + 适用期型两级过滤 */
  const termOptions = computed(() => termOptionsMap.value[form.courseType]?.[form.termType] || [])

  const rewardEnabled = computed({
    get: () => !!form.rewardEnabled,
    set: (val: boolean) => {
      form.rewardEnabled = val
    }
  })

  /** 时刻只对「按天偏移」有意义，单位切走时清空残留 */
  watch(
    () => form.lesson.timing.unit,
    (unit) => {
      if (unit !== 'day') form.lesson.timing.atTime = undefined
    }
  )

  /** 暗号只在暗号模式下保留：切回「到达时间」时清空，避免旧暗号被误用 */
  watch(
    () => form.lesson.timing.mode,
    (mode) => {
      if (mode !== 'keyword') form.lesson.timing.keywords = []
      formRef.value?.clearValidate([
        'lesson.timing.keywords',
        'lesson.timing.validAnchor',
        'lesson.timing.validTo'
      ])
    }
  )

  /** 企微预设答案选项：来自回收关键词 */
  const wecomAnswerOptions = computed(() =>
    (form.lesson.collectKeywords || []).map((item) => String(item).trim()).filter(Boolean)
  )

  const correctStandardRequired = computed(() =>
    isCorrectStandardRequired({
      kind: form.lesson.kind,
      reviewMode: form.reviewMode,
      rewardEnabled: form.rewardEnabled
    })
  )

  const crmSurveyPaperMeta = computed(() => {
    if (form.lesson.kind !== 'survey' || form.lesson.surveyChannel !== 'crm' || !form.lesson.paperId) {
      return null
    }
    const links = buildPaperSurveyLinks(form.lesson.paperId)
    return {
      id: form.lesson.paperId,
      name: form.lesson.paperName || '问卷',
      pcUrl: links.pcUrl,
      appUrl: links.appUrl
    }
  })

  watch(wecomAnswerOptions, (options) => {
    form.lesson.correctAnswers = (form.lesson.correctAnswers || []).filter((item) =>
      options.includes(item)
    )
  })

  /** 类型联动：企微清策略；软件执行清回收词与标答 */
  watch(
    () => form.lesson.kind,
    (kind) => {
      if (kind !== 'wecom') {
        form.lesson.collectKeywords = []
        form.lesson.correctAnswers = []
      }
      if (kind !== 'strategy') {
        form.lesson.strategyNames = []
        form.passReturnThreshold = undefined
        form.rewardThreshold = undefined
      }
      if (kind === 'survey') {
        if (!form.lesson.surveyChannel) form.lesson.surveyChannel = 'volcano'
        if (form.lesson.surveyChannel === 'volcano' || form.lesson.surveyChannel === 'admin') {
          form.reviewMode = 'manual'
        }
      } else {
        form.lesson.surveyChannel = undefined
        form.lesson.externalSurveyId = undefined
        form.lesson.externalSurveyName = undefined
        form.lesson.paperId = undefined
        form.lesson.paperName = undefined
      }
      formRef.value?.clearValidate([
        'lesson.collectKeywords',
        'lesson.correctAnswers',
        'lesson.strategyNames',
        'reviewMode',
        'rewardDispatchMode'
      ])
    }
  )

  const rules = createFormRules(() => form)

  async function loadOptions() {
    const res = await fetchHomeworkRuleOptions()
    courseTypeOptions.value = res.data.courseTypes
    termTypesByCourse.value = res.data.termTypesByCourse
    lessonNos.value = res.data.lessonNos
    kindOptions.value = res.data.kinds
    termOptionsMap.value = res.data.termOptions
    customerTags.value = res.data.customerTags || []
    deptTree.value = res.data.deptTree || []
    strategyOptions.value = res.data.strategies || []
  }

  async function loadDetail() {
    if (!editId.value) return
    const res = await fetchHomeworkRule(editId.value)
    const detail = res.data
    form.name = detail.name
    form.courseType = detail.courseType
    form.termType = detail.termType
    form.termScope = detail.termScope
    form.termNames = [...detail.termNames]
    form.deptNames = [...(detail.deptNames || [])]
    form.excludeTags = [...(detail.excludeTags || [])]
    form.rewardEnabled =
      detail.rewardEnabled ??
      !!(detail.rewardThreshold !== undefined || (detail.rewardFiles || []).length)
    form.passReturnThreshold = detail.passReturnThreshold
    form.rewardThreshold = detail.rewardThreshold
    form.rewardDesc = detail.rewardDesc || ''
    form.rewardFiles = (detail.rewardFiles || []).map((file) => ({ ...file }))
    form.reviewMode = detail.reviewMode || 'manual'
    form.rewardDispatchMode = detail.rewardDispatchMode || 'manual'
    form.lesson = {
      ...detail.lesson,
      strategyNames: [...(detail.lesson.strategyNames || [])],
      collectKeywords: [...(detail.lesson.collectKeywords || [])],
      correctAnswers: [
        ...(detail.lesson.correctAnswers?.length
          ? detail.lesson.correctAnswers
          : detail.lesson.correctAnswer
            ? [detail.lesson.correctAnswer]
            : [])
      ],
      timing: {
        ...detail.lesson.timing,
        keywords: [...detail.lesson.timing.keywords],
        replyLimit: detail.lesson.timing.replyLimit || 'unlimited',
        validAnchor: detail.lesson.timing.validAnchor || 'after_lesson'
      },
      contentFiles: (detail.lesson.contentFiles || []).map((file) => ({ ...file })),
      publishContents: (detail.lesson.publishContents || createPublishContents()).map((item) => ({
        ...item,
        file: item.file ? { ...item.file } : undefined,
        mpCover: item.mpCover ? { ...item.mpCover } : undefined
      }))
    }
    form.status = detail.status
    form.remark = detail.remark || ''
  }

  /** 切换课程类型：期型与指定期次都需重选（期次按期型维护） */
  function onCourseTypeChange() {
    form.termType = ''
    form.termNames = []
  }

  /** 切换适用期型：指定期次候选池随之收窄 */
  function onTermTypeChange() {
    form.termNames = form.termNames.filter((name) => termOptions.value.includes(name))
  }

  function onTermScopeChange() {
    if (form.termScope === 'all') form.termNames = []
  }

  function onRewardToggle(enabled: string | number | boolean) {
    if (enabled === true) return
    form.rewardThreshold = undefined
    form.rewardDesc = ''
    form.rewardFiles = []
    form.rewardDispatchMode = 'manual'
    formRef.value?.clearValidate(['rewardThreshold', 'rewardDesc', 'rewardFiles', 'rewardDispatchMode'])
  }

  function handleBack() {
    router.push('/teaching-ops/homework-rule')
  }

  async function handleSave() {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return
    saving.value = true
    try {
      await saveHomeworkRule({ ...form, id: editId.value || undefined })
      ElMessage.success('策略已保存')
      router.push('/teaching-ops/homework-rule')
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '保存失败')
    } finally {
      saving.value = false
    }
  }

  onMounted(async () => {
    try {
      await loadOptions()
      await loadDetail()
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '加载失败')
    }
  })
</script>

<style lang="scss" scoped>
  @use './form';
</style>
