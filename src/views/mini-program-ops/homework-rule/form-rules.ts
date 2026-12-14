/**
 * 作业规则策略表单校验规则
 * 与 Mock 侧 validateRule 共用同一套提示文案（RULE_MESSAGE），避免两侧口径不一致
 */
import type { FormRules } from 'element-plus'
import type { HomeworkRuleForm, PublishContentItem } from '@/types/mini-program-ops'
import {
  COLLECT_KEYWORD_MAX_COUNT,
  COLLECT_KEYWORD_MAX_LENGTH,
  KEYWORD_MAX_COUNT,
  KEYWORD_MAX_LENGTH,
  PUBLISH_CONTENT_MAX_COUNT,
  RULE_MESSAGE,
  isCorrectStandardRequired
} from '@/types/mini-program-ops'

/**
 * 生成表单校验规则
 * @param getForm 取当前表单（惰性读取，保证校验时拿到最新值）
 */
export function createFormRules(getForm: () => HomeworkRuleForm): FormRules {
  const isKeywordMode = () => getForm().lesson.timing.mode === 'keyword'

  return {
    name: [
      { required: true, message: RULE_MESSAGE.nameRequired, trigger: 'blur' },
      { max: 50, message: RULE_MESSAGE.nameTooLong, trigger: 'blur' }
    ],
    courseType: [{ required: true, message: RULE_MESSAGE.courseTypeRequired, trigger: 'change' }],
    termType: [{ required: true, message: RULE_MESSAGE.termTypeRequired, trigger: 'change' }],
    termNames: [
      {
        validator: (_rule, value, callback) => {
          if (getForm().termScope === 'specified' && (!value || !value.length)) {
            callback(new Error(RULE_MESSAGE.termNamesRequired))
            return
          }
          callback()
        },
        trigger: 'change'
      }
    ],
    deptNames: [
      {
        validator: (_rule, value, callback) => {
          if (!value || !value.length) {
            callback(new Error(RULE_MESSAGE.deptNamesRequired))
            return
          }
          callback()
        },
        trigger: 'change'
      }
    ],
    'lesson.lessonNo': [
      { required: true, message: RULE_MESSAGE.lessonNoRequired, trigger: 'change' }
    ],
    'lesson.title': [
      { required: true, message: RULE_MESSAGE.lessonTitleRequired, trigger: 'blur' }
    ],
    'lesson.publishContents': [
      {
        validator: (_rule, value, callback) => {
          const items = (value || []) as PublishContentItem[]
          const isWecom = getForm().lesson.kind === 'wecom'
          if (!items.length) {
            callback(new Error(RULE_MESSAGE.publishContentsRequired))
            return
          }
          if (items.length > PUBLISH_CONTENT_MAX_COUNT) {
            callback(new Error(RULE_MESSAGE.publishContentsTooMany))
            return
          }
          for (const item of items) {
            if (isWecom && item.type !== 'text') {
              callback(new Error(RULE_MESSAGE.publishContentTextOnly))
              return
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
              callback(new Error(RULE_MESSAGE.publishContentTypeInvalid))
              return
            }
            const delay = Number(item.delaySeconds)
            if (!Number.isFinite(delay) || delay < 0 || !Number.isInteger(delay)) {
              callback(new Error(RULE_MESSAGE.publishDelayInvalid))
              return
            }
            if (item.type === 'text') {
              const text = item.text?.trim() || ''
              if (!text) {
                callback(new Error(RULE_MESSAGE.publishContentEmpty))
                return
              }
              if (text.length > 500) {
                callback(new Error(RULE_MESSAGE.wecomTextTooLong))
                return
              }
              continue
            }
            if (item.type === 'miniprogram') {
              if (!item.mpAppId?.trim()) {
                callback(new Error(RULE_MESSAGE.mpAppIdRequired))
                return
              }
              if (!item.mpPath?.trim() || !item.mpTitle?.trim()) {
                callback(new Error(RULE_MESSAGE.publishContentEmpty))
                return
              }
              if (!item.mpDesc?.trim()) {
                callback(new Error(RULE_MESSAGE.mpDescRequired))
                return
              }
              if (!item.mpCover?.name) {
                callback(new Error(RULE_MESSAGE.mpCoverRequired))
                return
              }
              continue
            }
            if (item.type === 'survey_link_pc' || item.type === 'survey_link_app') {
              if (!item.surveyLinkUrl?.trim()) {
                callback(new Error(RULE_MESSAGE.surveyLinkRequired))
                return
              }
              continue
            }
            if (!item.file?.name) {
              callback(new Error(RULE_MESSAGE.publishContentEmpty))
              return
            }
          }
          callback()
        },
        trigger: 'change'
      }
    ],
    'lesson.paperId': [
      {
        validator: (_rule, value, callback) => {
          const lesson = getForm().lesson
          if (lesson.kind !== 'survey' || lesson.surveyChannel !== 'crm') {
            callback()
            return
          }
          if (!value) {
            callback(new Error(RULE_MESSAGE.paperIdRequired))
            return
          }
          callback()
        },
        trigger: 'change'
      }
    ],
    'lesson.collectKeywords': [
      {
        validator: (_rule, value, callback) => {
          if (getForm().lesson.kind !== 'wecom') {
            callback()
            return
          }
          const keywords = ((value || []) as string[]).map((item) => String(item).trim())
          if (!keywords.length) {
            callback(new Error(RULE_MESSAGE.collectKeywordsRequired))
            return
          }
          if (keywords.length > COLLECT_KEYWORD_MAX_COUNT) {
            callback(new Error(RULE_MESSAGE.collectKeywordsTooMany))
            return
          }
          if (keywords.some((item) => !item)) {
            callback(new Error(RULE_MESSAGE.collectKeywordEmpty))
            return
          }
          if (keywords.some((item) => item.length > COLLECT_KEYWORD_MAX_LENGTH)) {
            callback(new Error(RULE_MESSAGE.collectKeywordTooLong))
            return
          }
          callback()
        },
        trigger: 'change'
      }
    ],
    'lesson.correctAnswers': [
      {
        validator: (_rule, value, callback) => {
          if (getForm().lesson.kind !== 'wecom') {
            callback()
            return
          }
          const answers = ((value || []) as string[]).map((item) => String(item).trim()).filter(Boolean)
          const form = getForm()
          const needStandard = isCorrectStandardRequired({
            kind: form.lesson.kind,
            reviewMode: form.reviewMode,
            rewardEnabled: form.rewardEnabled
          })
          if (!answers.length) {
            if (needStandard) {
              callback(new Error(RULE_MESSAGE.correctAnswersRequired))
              return
            }
            callback()
            return
          }
          const keywords = (form.lesson.collectKeywords || [])
            .map((item) => String(item).trim())
            .filter(Boolean)
          if (answers.some((item) => !keywords.includes(item))) {
            callback(new Error(RULE_MESSAGE.correctAnswersInvalid))
            return
          }
          callback()
        },
        trigger: 'change'
      }
    ],
    'lesson.surveyChannel': [
      {
        validator: (_rule, _value, callback) => {
          if (getForm().lesson.kind !== 'survey') {
            callback()
            return
          }
          const channel = getForm().lesson.surveyChannel
          if (channel !== 'crm' && channel !== 'volcano' && channel !== 'admin') {
            callback(new Error(RULE_MESSAGE.surveyChannelRequired))
            return
          }
          callback()
        },
        trigger: 'change'
      }
    ],
    'lesson.externalSurveyId': [
      {
        validator: (_rule, value, callback) => {
          const lesson = getForm().lesson
          if (lesson.kind !== 'survey') {
            callback()
            return
          }
          if (lesson.surveyChannel === 'crm') {
            callback()
            return
          }
          if (!String(value || '').trim()) {
            callback(new Error(RULE_MESSAGE.externalSurveyIdRequired))
            return
          }
          callback()
        },
        trigger: 'blur'
      }
    ],
    'lesson.externalSurveyName': [
      {
        validator: (_rule, value, callback) => {
          const lesson = getForm().lesson
          if (lesson.kind !== 'survey') {
            callback()
            return
          }
          if (lesson.surveyChannel === 'crm') {
            callback()
            return
          }
          if (!String(value || '').trim()) {
            callback(new Error(RULE_MESSAGE.externalSurveyNameRequired))
            return
          }
          callback()
        },
        trigger: 'blur'
      }
    ],
    'lesson.strategyNames': [
      {
        validator: (_rule, value, callback) => {
          if (getForm().lesson.kind !== 'strategy') {
            callback()
            return
          }
          const names = ((value || []) as string[]).map((item) => String(item).trim()).filter(Boolean)
          if (!names.length) {
            callback(new Error(RULE_MESSAGE.strategyNamesRequired))
            return
          }
          callback()
        },
        trigger: 'change'
      }
    ],
    'lesson.timing.offset': [
      {
        validator: (_rule, value, callback) => {
          if (isKeywordMode()) {
            callback()
            return
          }
          if (
            value === undefined ||
            value === null ||
            value === '' ||
            !Number.isFinite(Number(value))
          ) {
            callback(new Error(RULE_MESSAGE.timingRequired))
            return
          }
          if (Number(value) < 0) {
            callback(new Error(RULE_MESSAGE.timingNegative))
            return
          }
          callback()
        },
        trigger: 'change'
      }
    ],
    'lesson.timing.keywords': [
      {
        validator: (_rule, value, callback) => {
          if (!isKeywordMode()) {
            callback()
            return
          }
          const keywords = ((value || []) as string[]).map((item) => String(item).trim())
          if (!keywords.length) {
            callback(new Error(RULE_MESSAGE.keywordsRequired))
            return
          }
          if (keywords.length > KEYWORD_MAX_COUNT) {
            callback(new Error(RULE_MESSAGE.keywordsTooMany))
            return
          }
          if (keywords.some((item) => !item)) {
            callback(new Error(RULE_MESSAGE.keywordEmpty))
            return
          }
          if (keywords.some((item) => item.length > KEYWORD_MAX_LENGTH)) {
            callback(new Error(RULE_MESSAGE.keywordTooLong))
            return
          }
          callback()
        },
        trigger: 'change'
      }
    ],
    'lesson.timing.replyLimit': [
      {
        validator: (_rule, value, callback) => {
          if (!isKeywordMode()) {
            callback()
            return
          }
          if (value !== 'once' && value !== 'unlimited') {
            callback(new Error(RULE_MESSAGE.replyLimitInvalid))
            return
          }
          callback()
        },
        trigger: 'change'
      }
    ],
    'lesson.timing.validAnchor': [
      {
        validator: (_rule, value, callback) => {
          if (!isKeywordMode()) {
            callback()
            return
          }
          if (
            value !== 'before_lesson' &&
            value !== 'lesson_start' &&
            value !== 'after_lesson'
          ) {
            callback(new Error(RULE_MESSAGE.validAnchorInvalid))
            return
          }
          callback()
        },
        trigger: 'change'
      }
    ],
    'lesson.timing.validTo': [
      {
        validator: (_rule, value, callback) => {
          if (!isKeywordMode()) {
            callback()
            return
          }
          const from = Number(getForm().lesson.timing.validFrom)
          const to = Number(value)
          if (!Number.isFinite(from) || from < 0 || !Number.isFinite(to) || to < 0) {
            callback(new Error(RULE_MESSAGE.validOffsetNegative))
            return
          }
          if (to <= from) {
            callback(new Error(RULE_MESSAGE.validRangeInvalid))
            return
          }
          callback()
        },
        trigger: 'change'
      }
    ],
    'lesson.deadlineDays': [
      {
        validator: (_rule, value, callback) => {
          if (!Number(value) || Number(value) < 1) {
            callback(new Error(RULE_MESSAGE.deadlineDaysMin))
            return
          }
          callback()
        },
        trigger: 'change'
      }
    ],
    passReturnThreshold: [
      {
        validator: (_rule, value, callback) => {
          const form = getForm()
          if (form.lesson.kind !== 'strategy') {
            callback()
            return
          }
          const needStandard = isCorrectStandardRequired({
            kind: form.lesson.kind,
            reviewMode: form.reviewMode,
            rewardEnabled: form.rewardEnabled
          })
          const threshold = Number(value)
          const filled = Number.isFinite(threshold) && threshold >= 0
          if (!filled) {
            if (needStandard) {
              callback(new Error(RULE_MESSAGE.passReturnThresholdRequired))
              return
            }
            callback()
            return
          }
          callback()
        },
        trigger: 'change'
      }
    ],
    reviewMode: [
      {
        validator: (_rule, value, callback) => {
          if (value !== 'auto' && value !== 'manual') {
            callback(new Error(RULE_MESSAGE.reviewModeInvalid))
            return
          }
          callback()
        },
        trigger: 'change'
      }
    ],
    rewardDispatchMode: [
      {
        validator: (_rule, value, callback) => {
          if (!getForm().rewardEnabled) {
            callback()
            return
          }
          if (value !== 'auto' && value !== 'manual') {
            callback(new Error(RULE_MESSAGE.rewardDispatchModeInvalid))
            return
          }
          callback()
        },
        trigger: 'change'
      }
    ],
    rewardThreshold: [
      {
        validator: (_rule, value, callback) => {
          if (!getForm().rewardEnabled || getForm().lesson.kind !== 'strategy') {
            callback()
            return
          }
          const threshold = Number(value)
          if (!Number.isFinite(threshold) || threshold < 0) {
            callback(new Error(RULE_MESSAGE.rewardThresholdRequired))
            return
          }
          callback()
        },
        trigger: 'change'
      }
    ],
    rewardFiles: [
      {
        validator: (_rule, value, callback) => {
          if (!getForm().rewardEnabled) {
            callback()
            return
          }
          if (!value || !(value as unknown[]).length) {
            callback(new Error(RULE_MESSAGE.rewardFilesRequired))
            return
          }
          callback()
        },
        trigger: 'change'
      }
    ]
  }
}
