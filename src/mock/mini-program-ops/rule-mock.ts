/**
 * 作业规则策略 Mock —— 规则增删改查、启停与复制
 * 规则驱动发布：课程类型 + 适用期型 + 单个课节 + 发布时机（到达时间 / 触发暗号）
 */
import type {
  HomeworkContentFile,
  HomeworkRule,
  HomeworkRuleForm,
  HomeworkRuleOptions,
  HomeworkRuleQuery,
  LessonTiming,
  PublishContentItem,
  RuleLesson,
  RuleStatus
} from '@/types/mini-program-ops'
import {
  COLLECT_KEYWORD_MAX_COUNT,
  COLLECT_KEYWORD_MAX_LENGTH,
  KEYWORD_MAX_COUNT,
  KEYWORD_MAX_LENGTH,
  PUBLISH_CONTENT_MAX_COUNT,
  RULE_MESSAGE,
  isCorrectStandardRequired,
  ruleTermNameInvalidMessage,
  ruleTermTypeInvalidMessage
} from '@/types/mini-program-ops'
import { bumpRuleSeq, paginate, rules, setRules } from './data'
import {
  RULE_COURSE_TYPES,
  RULE_CUSTOMER_TAGS,
  RULE_DEPT_OPTIONS,
  RULE_DEPT_TREE,
  RULE_ENABLED_KINDS,
  RULE_KEYWORD_VALID_UNITS,
  RULE_LESSON_DEFAULT,
  RULE_LESSON_NOS,
  RULE_STRATEGY_OPTIONS,
  RULE_TERM_OPTIONS,
  RULE_TERM_TYPES_BY_COURSE,
  RULE_TIMING_UNITS,
  RULE_VALID_FROM_DEFAULT,
  RULE_VALID_TO_DEFAULT,
  makeTextContent
} from './seed-rules'

function nowText() {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

/** 课程类型是否支持该适用期型 */
function isTermTypeAllowed(courseType: string, termType: string) {
  return (RULE_TERM_TYPES_BY_COURSE[courseType] || []).includes(termType)
}

/** 指定期次候选池：课程类型 + 适用期型两级过滤 */
function termOptionsOf(courseType: string, termType: string) {
  return RULE_TERM_OPTIONS[courseType]?.[termType] || []
}

function cloneTiming(timing?: LessonTiming): LessonTiming {
  const source = timing || RULE_LESSON_DEFAULT.timing
  const isKeyword = source.mode === 'keyword'
  const replyLimit = source.replyLimit === 'once' ? 'once' : 'unlimited'
  return {
    mode: isKeyword ? 'keyword' : 'schedule',
    anchor: source.anchor,
    offset: Number(source.offset) || 0,
    unit: source.unit,
    atTime: source.unit === 'day' ? source.atTime : undefined,
    keywords: isKeyword
      ? (source.keywords || []).map((item) => String(item).trim()).filter(Boolean)
      : [],
    replyLimit: isKeyword ? replyLimit : 'unlimited',
    validAnchor:
      source.validAnchor === 'before_lesson' ||
      source.validAnchor === 'lesson_start' ||
      source.validAnchor === 'after_lesson'
        ? source.validAnchor
        : 'after_lesson',
    validFrom: isKeyword ? Number(source.validFrom) || 0 : RULE_VALID_FROM_DEFAULT,
    validTo: isKeyword ? Number(source.validTo) || 0 : RULE_VALID_TO_DEFAULT,
    validUnit: source.validUnit === 'day' ? 'day' : 'hour'
  }
}

/** 附件只保留有名称的项，避免传入残缺对象 */
function cloneFiles(files?: HomeworkContentFile[]): HomeworkContentFile[] {
  return (files || [])
    .filter((file) => !!file?.name)
    .map((file) => ({ name: file.name, url: file.url || '' }))
}

function clonePublishItem(item: PublishContentItem): PublishContentItem {
  return {
    id: item.id || `pc-${Date.now()}`,
    type: item.type,
    text: item.text,
    mpAppId: item.mpAppId?.trim() || undefined,
    mpPath: item.mpPath,
    mpTitle: item.mpTitle,
    mpDesc: item.mpDesc?.trim() || undefined,
    mpCover: item.mpCover?.name
      ? { name: item.mpCover.name, url: item.mpCover.url || '' }
      : undefined,
    file: item.file?.name ? { name: item.file.name, url: item.file.url || '' } : undefined,
    surveyPaperId:
      item.type === 'survey_link_pc' || item.type === 'survey_link_app'
        ? item.surveyPaperId
        : undefined,
    surveyLinkTitle:
      item.type === 'survey_link_pc' || item.type === 'survey_link_app'
        ? item.surveyLinkTitle?.trim() || undefined
        : undefined,
    surveyLinkUrl:
      item.type === 'survey_link_pc' || item.type === 'survey_link_app'
        ? item.surveyLinkUrl?.trim() || undefined
        : undefined,
    delaySeconds: Math.max(0, Math.floor(Number(item.delaySeconds) || 0))
  }
}

/** 兼容旧字段：无 publishContents 时从 wecomText / contentFiles 推导 */
function resolvePublishContents(lesson?: RuleLesson): PublishContentItem[] {
  const source = lesson?.publishContents || []
  if (source.length) return source.map(clonePublishItem)

  const legacy: PublishContentItem[] = []
  const text = lesson?.wecomText?.trim()
  if (text) legacy.push(makeTextContent(`pc-legacy-text`, text, 0))
  ;(lesson?.contentFiles || []).forEach((file, index) => {
    if (!file?.name) return
    const isVideo = /\.(mp4|webm|mov)$/i.test(file.name)
    legacy.push({
      id: `pc-legacy-file-${index}`,
      type: isVideo ? 'video' : 'image',
      file: { name: file.name, url: file.url || '' },
      delaySeconds: 0
    })
  })
  if (!legacy.length) legacy.push(makeTextContent('pc-empty', '', 0))
  return legacy
}

function cloneKeywords(list?: string[]): string[] {
  return (list || []).map((item) => String(item).trim()).filter(Boolean)
}

function cloneLesson(lesson?: RuleLesson): RuleLesson {
  const source = lesson || RULE_LESSON_DEFAULT
  const publishContents = resolvePublishContents(source)
  const firstText = publishContents.find((item) => item.type === 'text' && item.text?.trim())
  const kind = source.kind
  return {
    lessonNo: source.lessonNo,
    title: source.title,
    kind,
    strategyNames: kind === 'strategy' ? cloneKeywords(source.strategyNames) : [],
    timing: cloneTiming(source.timing),
    deadlineMode: source.deadlineMode,
    deadlineDays: source.deadlineDays,
    collectKeywords: kind === 'wecom' ? cloneKeywords(source.collectKeywords) : [],
    correctAnswers:
      kind === 'wecom'
        ? cloneKeywords(
            source.correctAnswers?.length
              ? source.correctAnswers
              : source.correctAnswer
                ? [source.correctAnswer]
                : []
          )
        : [],
    wecomText: firstText?.text?.trim() || source.wecomText?.trim() || undefined,
    contentFiles: cloneFiles(
      publishContents
        .filter((item) => item.file?.name)
        .map((item) => item.file as HomeworkContentFile)
    ),
    publishContents,
    surveyChannel: kind === 'survey' ? source.surveyChannel : undefined,
    externalSurveyId:
      kind === 'survey' && source.surveyChannel !== 'crm'
        ? source.externalSurveyId?.trim() || undefined
        : undefined,
    externalSurveyName:
      kind === 'survey' && source.surveyChannel !== 'crm'
        ? source.externalSurveyName?.trim() || undefined
        : undefined,
    paperId: kind === 'survey' && source.surveyChannel === 'crm' ? source.paperId : undefined,
    paperName:
      kind === 'survey' && source.surveyChannel === 'crm'
        ? source.paperName?.trim() || undefined
        : undefined
  }
}

function cloneRule(rule: HomeworkRule): HomeworkRule {
  return {
    ...rule,
    termNames: [...(rule.termNames || [])],
    deptNames: [...(rule.deptNames || [])],
    excludeTags: [...(rule.excludeTags || [])],
    rewardEnabled: !!rule.rewardEnabled,
    rewardFiles: cloneFiles(rule.rewardFiles),
    lesson: cloneLesson(rule.lesson)
  }
}

/** 规则列表 */
export function getHomeworkRuleListMock(params: HomeworkRuleQuery) {
  let list = [...rules]
  if (params.name) list = list.filter((item) => item.name.includes(String(params.name)))
  if (params.courseType) list = list.filter((item) => item.courseType === params.courseType)
  if (params.termType) list = list.filter((item) => item.termType === params.termType)
  if (params.status) list = list.filter((item) => item.status === params.status)
  list.sort((a, b) => b.updateTime.localeCompare(a.updateTime))

  const { list: records, total } = paginate(list, params.page, params.pageSize)
  return { list: records.map(cloneRule), total }
}

/** 规则详情 */
export function getHomeworkRuleMock(id: number): HomeworkRule {
  const rule = rules.find((item) => item.id === id)
  if (!rule) throw new Error('规则不存在或已被删除')
  return cloneRule(rule)
}

/** 发布时机校验：两种模式各自必填项 */
function validateTiming(timing?: LessonTiming) {
  if (!timing) throw new Error(RULE_MESSAGE.timingModeInvalid)

  if (timing.mode === 'keyword') {
    const keywords = (timing.keywords || []).map((item) => String(item).trim())
    if (!keywords.length) throw new Error(RULE_MESSAGE.keywordsRequired)
    if (keywords.length > KEYWORD_MAX_COUNT) throw new Error(RULE_MESSAGE.keywordsTooMany)
    if (keywords.some((item) => !item)) throw new Error(RULE_MESSAGE.keywordEmpty)
    if (keywords.some((item) => item.length > KEYWORD_MAX_LENGTH)) {
      throw new Error(RULE_MESSAGE.keywordTooLong)
    }
    if (timing.replyLimit !== 'once' && timing.replyLimit !== 'unlimited') {
      throw new Error(RULE_MESSAGE.replyLimitInvalid)
    }
    if (
      timing.validAnchor !== 'before_lesson' &&
      timing.validAnchor !== 'lesson_start' &&
      timing.validAnchor !== 'after_lesson'
    ) {
      throw new Error(RULE_MESSAGE.validAnchorInvalid)
    }
    const from = Number(timing.validFrom)
    const to = Number(timing.validTo)
    if (!Number.isFinite(from) || from < 0 || !Number.isFinite(to) || to < 0) {
      throw new Error(RULE_MESSAGE.validOffsetNegative)
    }
    if (to <= from) throw new Error(RULE_MESSAGE.validRangeInvalid)
    if (!RULE_KEYWORD_VALID_UNITS.includes(timing.validUnit)) {
      throw new Error(RULE_MESSAGE.validUnitInvalid)
    }
    return
  }

  if (timing.mode !== 'schedule') throw new Error(RULE_MESSAGE.timingModeInvalid)
  if (
    timing.anchor !== 'before_lesson' &&
    timing.anchor !== 'after_lesson' &&
    timing.anchor !== 'lesson_start'
  ) {
    throw new Error(RULE_MESSAGE.timingAnchorInvalid)
  }
  if (!RULE_TIMING_UNITS.includes(timing.unit)) throw new Error(RULE_MESSAGE.timingUnitInvalid)
  const offset = Number(timing.offset)
  if (!Number.isFinite(offset)) throw new Error(RULE_MESSAGE.timingRequired)
  if (offset < 0) throw new Error(RULE_MESSAGE.timingNegative)
}

function validatePublishContents(items?: PublishContentItem[], textOnly = false) {
  const list = items || []
  if (!list.length) throw new Error(RULE_MESSAGE.publishContentsRequired)
  if (list.length > PUBLISH_CONTENT_MAX_COUNT) throw new Error(RULE_MESSAGE.publishContentsTooMany)
  list.forEach((item) => {
    if (textOnly && item.type !== 'text') {
      throw new Error(RULE_MESSAGE.publishContentTextOnly)
    }
    if (
      ![
        'text',
        'miniprogram',
        'image',
        'video',
        'survey_link_pc',
        'survey_link_app'
      ].includes(item.type)
    ) {
      throw new Error(RULE_MESSAGE.publishContentTypeInvalid)
    }
    const delay = Number(item.delaySeconds)
    if (!Number.isFinite(delay) || delay < 0 || !Number.isInteger(delay)) {
      throw new Error(RULE_MESSAGE.publishDelayInvalid)
    }
    if (item.type === 'text') {
      const text = item.text?.trim() || ''
      if (!text) throw new Error(RULE_MESSAGE.publishContentEmpty)
      if (text.length > 500) throw new Error(RULE_MESSAGE.wecomTextTooLong)
      return
    }
    if (item.type === 'miniprogram') {
      if (!item.mpAppId?.trim()) throw new Error(RULE_MESSAGE.mpAppIdRequired)
      if (!item.mpPath?.trim() || !item.mpTitle?.trim()) {
        throw new Error(RULE_MESSAGE.publishContentEmpty)
      }
      if (!item.mpDesc?.trim()) throw new Error(RULE_MESSAGE.mpDescRequired)
      if (!item.mpCover?.name) throw new Error(RULE_MESSAGE.mpCoverRequired)
      return
    }
    if (item.type === 'survey_link_pc' || item.type === 'survey_link_app') {
      if (!item.surveyLinkUrl?.trim()) throw new Error(RULE_MESSAGE.surveyLinkRequired)
      return
    }
    if (!item.file?.name) throw new Error(RULE_MESSAGE.publishContentEmpty)
  })
}

/** 校验规则表单 */
function validateRule(form: HomeworkRuleForm) {
  const name = form.name?.trim()
  if (!name) throw new Error(RULE_MESSAGE.nameRequired)
  if (name.length > 50) throw new Error(RULE_MESSAGE.nameTooLong)
  if ((form.remark?.trim().length || 0) > 200) throw new Error(RULE_MESSAGE.remarkTooLong)
  const duplicated = rules.some((item) => item.name === name && item.id !== form.id)
  if (duplicated) throw new Error(RULE_MESSAGE.nameDuplicated)

  if (!form.courseType?.trim()) throw new Error(RULE_MESSAGE.courseTypeRequired)
  if (!RULE_COURSE_TYPES.includes(form.courseType)) throw new Error(RULE_MESSAGE.courseTypeInvalid)
  if (!form.termType?.trim()) throw new Error(RULE_MESSAGE.termTypeRequired)
  if (!isTermTypeAllowed(form.courseType, form.termType)) {
    throw new Error(ruleTermTypeInvalidMessage(form.courseType, form.termType))
  }

  if (form.termScope !== 'all' && form.termScope !== 'specified') {
    throw new Error(RULE_MESSAGE.termScopeInvalid)
  }
  if (form.status !== 'enabled' && form.status !== 'disabled') {
    throw new Error(RULE_MESSAGE.statusInvalid)
  }
  if (form.termScope === 'specified') {
    if (!form.termNames?.length) throw new Error(RULE_MESSAGE.termNamesRequired)
    const allowed = termOptionsOf(form.courseType, form.termType)
    const invalid = form.termNames.find((termName) => !allowed.includes(termName))
    if (invalid) throw new Error(ruleTermNameInvalidMessage(invalid))
  }

  if (!form.deptNames?.length) throw new Error(RULE_MESSAGE.deptNamesRequired)
  const badDept = form.deptNames.find((dept) => !RULE_DEPT_OPTIONS.includes(dept))
  if (badDept) throw new Error(`适用部门「${badDept}」不在权限范围内，请重新选择`)

  const excludeTags = form.excludeTags || []
  const badTag = excludeTags.find((tag) => !RULE_CUSTOMER_TAGS.includes(tag))
  if (badTag) throw new Error(`客户标签「${badTag}」不可用，请重新选择`)

  if (form.rewardEnabled) {
    if (form.lesson?.kind === 'strategy') {
      const threshold = Number(form.rewardThreshold)
      if (!Number.isFinite(threshold) || threshold < 0) {
        throw new Error(RULE_MESSAGE.rewardThresholdRequired)
      }
    }
    if (!form.rewardFiles?.length) throw new Error(RULE_MESSAGE.rewardFilesRequired)
  }
  if (form.reviewMode !== 'auto' && form.reviewMode !== 'manual') {
    throw new Error(RULE_MESSAGE.reviewModeInvalid)
  }
  if (form.rewardEnabled) {
    if (form.rewardDispatchMode !== 'auto' && form.rewardDispatchMode !== 'manual') {
      throw new Error(RULE_MESSAGE.rewardDispatchModeInvalid)
    }
  }
  const lesson = form.lesson
  if (!lesson?.lessonNo) throw new Error(RULE_MESSAGE.lessonNoRequired)
  if (!RULE_LESSON_NOS.includes(Number(lesson.lessonNo))) {
    throw new Error(RULE_MESSAGE.lessonNoInvalid)
  }
  if (!lesson.title?.trim()) throw new Error(RULE_MESSAGE.lessonTitleRequired)
  if (!RULE_ENABLED_KINDS.includes(lesson.kind)) throw new Error(RULE_MESSAGE.lessonKindInvalid)
  if (lesson.kind === 'strategy') {
    const names = cloneKeywords(lesson.strategyNames)
    if (!names.length) throw new Error(RULE_MESSAGE.strategyNamesRequired)
    const bad = names.find((name) => !RULE_STRATEGY_OPTIONS.includes(name))
    if (bad) throw new Error(RULE_MESSAGE.strategyNameInvalid)
    const needStandard = isCorrectStandardRequired({
      kind: lesson.kind,
      reviewMode: form.reviewMode,
      rewardEnabled: form.rewardEnabled
    })
    if (needStandard) {
      const passThreshold = Number(form.passReturnThreshold)
      if (!Number.isFinite(passThreshold) || passThreshold < 0) {
        throw new Error(RULE_MESSAGE.passReturnThresholdRequired)
      }
    }
  }
  validateTiming(lesson.timing)
  validatePublishContents(lesson.publishContents, lesson.kind === 'wecom')
  if (lesson.kind === 'wecom') {
    const keywords = cloneKeywords(lesson.collectKeywords)
    if (!keywords.length) throw new Error(RULE_MESSAGE.collectKeywordsRequired)
    if (keywords.length > COLLECT_KEYWORD_MAX_COUNT) {
      throw new Error(RULE_MESSAGE.collectKeywordsTooMany)
    }
    if (keywords.some((item) => !item)) throw new Error(RULE_MESSAGE.collectKeywordEmpty)
    if (keywords.some((item) => item.length > COLLECT_KEYWORD_MAX_LENGTH)) {
      throw new Error(RULE_MESSAGE.collectKeywordTooLong)
    }
    const correctAnswers = cloneKeywords(
      lesson.correctAnswers?.length
        ? lesson.correctAnswers
        : lesson.correctAnswer
          ? [lesson.correctAnswer]
          : []
    )
    const needStandard = isCorrectStandardRequired({
      kind: lesson.kind,
      reviewMode: form.reviewMode,
      rewardEnabled: form.rewardEnabled
    })
    if (!correctAnswers.length && needStandard) {
      throw new Error(RULE_MESSAGE.correctAnswersRequired)
    }
    if (correctAnswers.some((item) => !keywords.includes(item))) {
      throw new Error(RULE_MESSAGE.correctAnswersInvalid)
    }
  }
  if (lesson.kind === 'survey') {
    const channel = lesson.surveyChannel
    if (channel !== 'crm' && channel !== 'volcano' && channel !== 'admin') {
      throw new Error(RULE_MESSAGE.surveyChannelRequired)
    }
    if (channel === 'crm') {
      if (!lesson.paperId) throw new Error(RULE_MESSAGE.paperIdRequired)
    }
    if (channel === 'volcano' || channel === 'admin') {
      if (!lesson.externalSurveyId?.trim()) throw new Error(RULE_MESSAGE.externalSurveyIdRequired)
      if (!lesson.externalSurveyName?.trim()) throw new Error(RULE_MESSAGE.externalSurveyNameRequired)
      if (form.reviewMode === 'auto') throw new Error(RULE_MESSAGE.surveyReviewManualOnly)
    }
  }
  if (lesson.deadlineMode !== 'after_publish' && lesson.deadlineMode !== 'after_lesson') {
    throw new Error(RULE_MESSAGE.deadlineModeInvalid)
  }
  if (!Number.isFinite(Number(lesson.deadlineDays)) || Number(lesson.deadlineDays) < 1) {
    throw new Error(RULE_MESSAGE.deadlineDaysMin)
  }
}

/** 新建或保存规则 */
export function saveHomeworkRuleMock(form: HomeworkRuleForm): HomeworkRule {
  validateRule(form)
  const now = nowText()
  const payload: HomeworkRule = {
    id: form.id || bumpRuleSeq(),
    name: form.name.trim(),
    courseType: form.courseType,
    termType: form.termType,
    termScope: form.termScope,
    termNames: form.termScope === 'specified' ? [...form.termNames] : [],
    deptNames: [...(form.deptNames || [])],
    excludeTags: [...(form.excludeTags || [])],
    rewardEnabled: !!form.rewardEnabled,
    passReturnThreshold:
      form.lesson.kind === 'strategy' &&
      form.passReturnThreshold !== undefined &&
      form.passReturnThreshold !== null
        ? Number(form.passReturnThreshold)
        : undefined,
    rewardThreshold:
      form.rewardEnabled &&
      form.lesson.kind === 'strategy' &&
      form.rewardThreshold !== undefined &&
      form.rewardThreshold !== null
        ? Number(form.rewardThreshold)
        : undefined,
    rewardDesc: form.rewardEnabled ? form.rewardDesc?.trim() || undefined : undefined,
    rewardFiles: form.rewardEnabled ? cloneFiles(form.rewardFiles) : [],
    reviewMode: form.reviewMode || 'manual',
    rewardDispatchMode: form.rewardEnabled ? form.rewardDispatchMode || 'manual' : undefined,
    lesson: cloneLesson(form.lesson),
    status: form.status,
    remark: form.remark?.trim() || undefined,
    createBy: '运营小王',
    createTime: now,
    updateTime: now
  }

  if (form.id) {
    const index = rules.findIndex((item) => item.id === form.id)
    if (index < 0) throw new Error('规则不存在或已被删除')
    payload.createBy = rules[index].createBy
    payload.createTime = rules[index].createTime
    const next = [...rules]
    next[index] = payload
    setRules(next)
    return cloneRule(payload)
  }

  setRules([payload, ...rules])
  return cloneRule(payload)
}

/** 启用 / 停用规则 */
export function toggleHomeworkRuleMock(id: number, status: RuleStatus): HomeworkRule {
  const index = rules.findIndex((item) => item.id === id)
  if (index < 0) throw new Error('规则不存在或已被删除')
  const next = [...rules]
  next[index] = { ...next[index], status, updateTime: nowText() }
  setRules(next)
  return cloneRule(next[index])
}

/** 批量启用 / 停用 */
export function batchToggleHomeworkRuleMock(ids: number[], status: RuleStatus) {
  if (!ids.length) throw new Error('请先选择规则')
  ids.forEach((id) => toggleHomeworkRuleMock(id, status))
  return { count: ids.length }
}

/** 删除规则：已生成的作业保留，未触发的停止生成 */
export function deleteHomeworkRuleMock(id: number) {
  const existed = rules.find((item) => item.id === id)
  if (!existed) throw new Error('规则不存在或已被删除')
  setRules(rules.filter((item) => item.id !== id))
  return { id }
}

/** 批量删除 */
export function batchDeleteHomeworkRuleMock(ids: number[]) {
  if (!ids.length) throw new Error('请先选择规则')
  ids.forEach((id) => deleteHomeworkRuleMock(id))
  return { count: ids.length }
}

/** 复制规则重名处理：名称-副本、名称-副本2 …（含名称长度上限截断） */
const RULE_NAME_MAX = 50

function nextCopyName(baseName: string) {
  const existed = new Set(rules.map((item) => item.name))
  let suffix = '-副本'
  let index = 2
  while (existed.has(truncateName(baseName, suffix))) {
    suffix = `-副本${index}`
    index += 1
  }
  return truncateName(baseName, suffix)
}

/** 拼接后缀后按名称上限截断，避免复制出的名称超长无法保存 */
function truncateName(baseName: string, suffix: string) {
  const room = Math.max(RULE_NAME_MAX - suffix.length, 1)
  return `${baseName.slice(0, room)}${suffix}`
}

/**
 * 复制规则：生成一条「已停用」的新规则，便于改课节/时机后再启用
 * 复制不继承源规则的启停状态，避免复制后立即重复发布
 */
export function copyHomeworkRuleMock(id: number): HomeworkRule {
  const source = rules.find((item) => item.id === id)
  if (!source) throw new Error('规则不存在或已被删除')
  const now = nowText()
  const origin = `复制自：${source.name}`
  const remark = source.remark ? `${source.remark}（${origin}）` : origin
  const copy: HomeworkRule = {
    ...cloneRule(source),
    id: bumpRuleSeq(),
    name: nextCopyName(source.name),
    status: 'disabled',
    remark: remark.slice(0, 200),
    createBy: '运营小王',
    createTime: now,
    updateTime: now
  }
  setRules([copy, ...rules])
  return cloneRule(copy)
}

/** 规则表单选项 */
export function getHomeworkRuleOptionsMock(): HomeworkRuleOptions {
  return {
    courseTypes: [...RULE_COURSE_TYPES],
    termTypesByCourse: Object.entries(RULE_TERM_TYPES_BY_COURSE).reduce<Record<string, string[]>>(
      (acc, [courseType, termTypes]) => {
        acc[courseType] = [...termTypes]
        return acc
      },
      {}
    ),
    lessonNos: [...RULE_LESSON_NOS],
    kinds: [
      { value: 'strategy', label: '软件执行型（回测）' },
      { value: 'wecom', label: '企微消息互动型' },
      { value: 'survey', label: '问卷型（火山/后台/系统内）' }
    ],
    termOptions: Object.entries(RULE_TERM_OPTIONS).reduce<Record<string, Record<string, string[]>>>(
      (acc, [courseType, termTypeMap]) => {
        acc[courseType] = Object.entries(termTypeMap).reduce<Record<string, string[]>>(
          (termAcc, [termType, terms]) => {
            termAcc[termType] = [...terms]
            return termAcc
          },
          {}
        )
        return acc
      },
      {}
    ),
    customerTags: [...RULE_CUSTOMER_TAGS],
    deptTree: JSON.parse(JSON.stringify(RULE_DEPT_TREE)),
    strategies: [...RULE_STRATEGY_OPTIONS]
  }
}
