import type {
  SopAudienceConditionGroup,
  SopAudienceConfig,
  SopAudienceFilterRow,
  SopFilterOperator
} from '@/types/intelligent-sop'

import {
  SOP_AUDIENCE_METRICS,
  isClassroomReplyField,
  isCodeReplyField,
  isDateCompareField,
  isDmReplyField,
  isMultiValueAudienceField,
  isStageLessonField,
  isNumericCompareField,
  isRadioEnumAudienceField,
  isUnpaidCategoryField,
  isYesNoAudienceField,
  defaultYesNoAudienceValue,
  normalizeAudienceField,
  yesNoPromptLabel
} from '@/constants/sop-audience-metrics'
import {
  formatUnpaidCategoryLabel,
  isUnpaidCategoryLeaf
} from '@/constants/sop-audience-unpaid-category'
import {
  defaultRecentWindow,
  formatRecentWindow,
  isRecentWindowFilled
} from '@/constants/sop-audience-window'
import { formatTaskScheduleLabel } from '@/utils/intelligent-sop-schedule'

export const SOP_AUDIENCE_FIELDS = SOP_AUDIENCE_METRICS.map((m) => ({
  value: m.field,
  label: m.label
}))

/** 历史模板数据字段展示名 */
export const SOP_AUDIENCE_LEGACY_FIELD_LABELS: Record<string, string> = {
  user_layer: '用户分层',
  customer_level: '客户分级',
  watch_count: '看课次数',
  quote_status: '报价状态',
  add_time: '加好友时间',
  homework_status: '作业情况',
  live_code_reply: '课堂回复',
  pre_class_booking: '课堂预约',
  live_reply_today: '当天直播间课堂回复'
}

export const SOP_USER_LAYER_OPTIONS = ['S', 'A', 'B', 'C'] as const

const SOP_AUDIENCE_TEXT_FIELDS = new Set<string>(['remark_name'])

export const SOP_AUDIENCE_ENUM_OPTIONS: Record<
  string,
  readonly { label: string; value: string }[]
> = {
  booking_status: [
    { label: '已约课', value: '已约课' },
    { label: '未约课', value: '未约课' }
  ],
  watch_status: [
    { label: '已到课', value: '已到课' },
    { label: '未到课', value: '未到课' },
    { label: '部分到课', value: '部分到课' }
  ],
  live_room_status: [
    { label: '是', value: '是' },
    { label: '否', value: '否' }
  ],
  customer_level: [
    { label: 'S', value: 'S' },
    { label: 'A', value: 'A' },
    { label: 'B', value: 'B' },
    { label: 'C', value: 'C' }
  ],
  classroom_reply: [
    { label: '已回复', value: '已回复' },
    { label: '未回复', value: '未回复' }
  ],
  live_code_reply: [
    { label: '已回复', value: '已回复' },
    { label: '未回复', value: '未回复' }
  ],
  dm_code_reply: [
    { label: '已回复', value: '已回复' },
    { label: '未回复', value: '未回复' }
  ],
  homework_status: [
    { label: '做作业', value: '做作业' },
    { label: '未做作业', value: '未做作业' }
  ],
  ai_behavior_capture: [
    { label: '已捕捉', value: '已捕捉' },
    { label: '未捕捉', value: '未捕捉' }
  ],
  class_booking: [
    { label: '已预约活动', value: '已预约活动' },
    { label: '未预约活动', value: '未预约活动' }
  ],
  friend_relation: [
    { label: '是', value: '是' },
    { label: '否', value: '否' }
  ],
  kick_order_status: [
    { label: '新增报价', value: '新增报价' },
    { label: '二次踢单', value: '二次踢单' },
    { label: '未报价', value: '未报价' }
  ],
  software_install: [
    { label: '是', value: '是' },
    { label: '否', value: '否' }
  ],
  order_status: [
    { label: '是', value: '是' },
    { label: '否', value: '否' }
  ],
  payment_status: [
    { label: '等待客户付款', value: '等待客户付款' },
    { label: '等待客户支付尾款', value: '等待客户支付尾款' },
    { label: '等待商家核款', value: '等待商家核款' },
    { label: '已全款', value: '已全款' },
    { label: '交易关闭', value: '交易关闭' },
    { label: '其他', value: '其他' }
  ],
  resource_type: [
    { label: '当期资源', value: '当期资源' },
    { label: '库存资源', value: '库存资源' }
  ],
  opened_status: [
    { label: '是', value: '是' },
    { label: '否', value: '否' }
  ],
  exclude_disabled: [
    { label: '是', value: '是' },
    { label: '否', value: '否' }
  ],
  class_opened: [
    { label: '定制平台', value: '定制平台' },
    { label: '策略服务', value: '策略服务' }
  ]
}

export const SOP_HOMEWORK_CORRECT_OPTIONS = [
  { label: '正确', value: 'correct' },
  { label: '不正确', value: 'incorrect' }
] as const

export function audienceFieldLabel(field: string) {
  const normalized = normalizeAudienceField(field)
  const excludeHit = SOP_AUDIENCE_EXCLUDE_FIELD_LABELS[normalized]
  return (
    SOP_AUDIENCE_FIELDS.find((f) => f.value === normalized)?.label ||
    excludeHit ||
    SOP_AUDIENCE_LEGACY_FIELD_LABELS[field] ||
    SOP_AUDIENCE_LEGACY_FIELD_LABELS[normalized] ||
    field
  )
}

const SOP_AUDIENCE_EXCLUDE_FIELD_LABELS: Record<string, string> = {
  exclude_disabled: '禁用客户',
  friend_relation: '好友关系',
  class_opened: '班内已开通',
  tags: '标签',
  payment_status: '付款情况'
}

export function isAudienceEnumField(field: string) {
  const f = normalizeAudienceField(field)
  return Boolean(SOP_AUDIENCE_ENUM_OPTIONS[f] || SOP_AUDIENCE_ENUM_OPTIONS[field])
}

export function isAudienceTextField(field: string) {
  return SOP_AUDIENCE_TEXT_FIELDS.has(field)
}

export function audienceEnumOptions(field: string) {
  return SOP_AUDIENCE_ENUM_OPTIONS[field] ?? []
}

export function operatorsForAudienceField(
  field: string
): Partial<Record<SopFilterOperator, string>> {
  const f = normalizeAudienceField(field)
  if (f === 'user_layer') {
    return { eq: '等于', neq: '不等于' }
  }
  if (f === 'customer_level' || f === 'payment_status') {
    return { eq: SOP_FILTER_OPERATOR_LABEL.eq, neq: SOP_FILTER_OPERATOR_LABEL.neq }
  }
  if (isNumericCompareField(f)) {
    return {
      eq: SOP_FILTER_OPERATOR_LABEL.eq,
      gt: SOP_FILTER_OPERATOR_LABEL.gt,
      lt: SOP_FILTER_OPERATOR_LABEL.lt,
      between: SOP_FILTER_OPERATOR_LABEL.between
    }
  }
  if (isDateCompareField(f)) {
    return {
      lt: '早于',
      gt: '晚于',
      between: '区间'
    }
  }
  if (f === 'class_opened') {
    return { eq: SOP_FILTER_OPERATOR_LABEL.eq, neq: SOP_FILTER_OPERATOR_LABEL.neq }
  }
  if (isYesNoAudienceField(f)) {
    return { eq: SOP_FILTER_OPERATOR_LABEL.eq }
  }
  if (isRadioEnumAudienceField(f)) {
    return { eq: SOP_FILTER_OPERATOR_LABEL.eq }
  }
  if (f === 'tags') {
    return {
      contains: SOP_FILTER_OPERATOR_LABEL.contains,
      not_contains: SOP_FILTER_OPERATOR_LABEL.not_contains
    }
  }
  if (
    isCodeReplyField(f) ||
    f === 'homework_status' ||
    f === 'ai_behavior_capture' ||
    f === 'class_booking' ||
    f === 'kick_order_status' ||
    isUnpaidCategoryField(f)
  ) {
    return { eq: SOP_FILTER_OPERATOR_LABEL.eq }
  }
  if (isAudienceTextField(f)) {
    return {
      contains: SOP_FILTER_OPERATOR_LABEL.contains,
      not_contains: SOP_FILTER_OPERATOR_LABEL.not_contains
    }
  }
  if (isAudienceEnumField(f)) {
    return { eq: SOP_FILTER_OPERATOR_LABEL.eq, neq: SOP_FILTER_OPERATOR_LABEL.neq }
  }
  return SOP_FILTER_OPERATOR_LABEL
}

function clearRowExtras(row: SopAudienceFilterRow) {
  row.keywords = undefined
  row.checkSchedule = undefined
  row.homeworkCorrect = ''
  row.aiAction = undefined
  row.recentWindow = undefined
  row.callDurationMode = undefined
  row.durationMinutes = undefined
  row.durationMin = undefined
  row.durationMax = undefined
  row.dateValue = undefined
  row.dateRange = undefined
  if (!isStageLessonField(row.field)) {
    row.stage = undefined
    row.lessonNo = undefined
  }
}

/** 切换指标时校正运算符与取值 */
export function resetAudienceRowOnFieldChange(row: SopAudienceFilterRow) {
  row.field = normalizeAudienceField(row.field)
  const allowed = operatorsForAudienceField(row.field)
  const keys = Object.keys(allowed) as SopFilterOperator[]
  if (!keys.includes(row.operator)) {
    row.operator = keys[0]
  }
  if (isYesNoAudienceField(row.field)) {
    row.operator = 'eq'
    row.value = normalizedYesNoWithDefault(row.field, row.value)
    clearRowExtras(row)
    return
  }
  if (isRadioEnumAudienceField(row.field)) {
    row.operator = 'eq'
    const opts = audienceEnumOptions(row.field)
    row.value = opts.some((o) => o.value === row.value) ? row.value : (opts[0]?.value ?? '')
    clearRowExtras(row)
    return
  }
  if (row.field === 'user_layer') {
    row.operator = 'eq'
    row.value =
      row.value &&
      SOP_USER_LAYER_OPTIONS.includes(row.value as (typeof SOP_USER_LAYER_OPTIONS)[number])
        ? row.value
        : 'S'
    clearRowExtras(row)
    return
  }
  if (isMultiValueAudienceField(row.field)) {
    ensureMultiValueKeywords(row)
    row.value = ''
    if (row.field === 'customer_level' || row.field === 'payment_status') {
      if (row.operator !== 'eq' && row.operator !== 'neq') row.operator = 'eq'
    } else {
      row.operator = 'eq'
    }
    row.stage = undefined
    row.lessonNo = undefined
    row.checkSchedule = undefined
    row.homeworkCorrect = ''
    row.aiAction = undefined
    row.recentWindow = undefined
    row.callDurationMode = undefined
    return
  }
  if (isClassroomReplyField(row.field)) {
    row.operator = 'eq'
    row.value = row.value === '已回复' || row.value === '未回复' ? row.value : '未回复'
    row.stage = row.stage || '种草期'
    row.lessonNo = row.lessonNo || 1
    row.keywords = row.keywords?.length ? row.keywords : []
    row.checkSchedule = undefined
    row.homeworkCorrect = ''
    row.aiAction = undefined
    row.recentWindow = undefined
    row.callDurationMode = undefined
    return
  }
  if (isDmReplyField(row.field)) {
    row.operator = 'eq'
    row.value = row.value === '已回复' || row.value === '未回复' ? row.value : '未回复'
    row.keywords = row.keywords?.length ? row.keywords : []
    row.recentWindow = row.recentWindow ?? defaultRecentWindow(1, 'day')
    row.checkSchedule = undefined
    row.stage = undefined
    row.lessonNo = undefined
    row.homeworkCorrect = ''
    row.aiAction = undefined
    return
  }
  if (row.field === 'ai_behavior_capture') {
    row.operator = 'eq'
    row.value = row.value === '已捕捉' || row.value === '未捕捉' ? row.value : '已捕捉'
    row.aiAction = row.aiAction || '同意看回放'
    row.recentWindow = row.recentWindow ?? defaultRecentWindow(1, 'day')
    row.keywords = undefined
    row.checkSchedule = undefined
    row.stage = undefined
    row.lessonNo = undefined
    row.homeworkCorrect = ''
    return
  }
  if (row.field === 'homework_status') {
    row.operator = 'eq'
    row.value = row.value === '做作业' || row.value === '未做作业' ? row.value : '做作业'
    row.homeworkCorrect = row.value === '做作业' ? row.homeworkCorrect || 'correct' : ''
    row.stage = row.stage || '种草期'
    row.lessonNo = row.lessonNo || 1
    row.keywords = undefined
    row.checkSchedule = undefined
    row.aiAction = undefined
    row.recentWindow = undefined
    return
  }
  if (row.field === 'class_booking') {
    row.operator = 'eq'
    const opts = audienceEnumOptions('class_booking')
    row.value = opts.some((o) => o.value === row.value) ? row.value : '已预约活动'
    row.stage = row.stage || '种草期'
    row.lessonNo = row.lessonNo || 1
    row.keywords = undefined
    row.checkSchedule = undefined
    row.homeworkCorrect = ''
    row.aiAction = undefined
    row.recentWindow = undefined
    return
  }
  if (row.field === 'tags') {
    row.operator = row.operator === 'not_contains' ? 'not_contains' : 'contains'
    row.value = ''
    row.keywords = row.keywords?.length ? row.keywords : []
    row.stage = undefined
    row.lessonNo = undefined
    row.checkSchedule = undefined
    row.homeworkCorrect = ''
    row.aiAction = undefined
    row.recentWindow = undefined
    return
  }
  if (row.field === 'booking_status' || row.field === 'watch_status') {
    row.operator = 'eq'
    const opts = audienceEnumOptions(row.field)
    row.value = opts.some((o) => o.value === row.value) ? row.value : (opts[0]?.value ?? '')
    row.stage = row.stage || '种草期'
    row.lessonNo = row.lessonNo || 1
    row.keywords = undefined
    row.checkSchedule = undefined
    row.homeworkCorrect = ''
    row.aiAction = undefined
    row.recentWindow = undefined
    row.callDurationMode = undefined
    return
  }
  if (isNumericCompareField(row.field)) {
    row.recentWindow = row.recentWindow ?? defaultRecentWindow(1, 'day')
    const numericOps: SopFilterOperator[] = ['eq', 'gt', 'lt', 'between']
    // 兼容旧 gte/lte → gt/lt；旧 range 模式 → between
    if (row.operator === 'gte') row.operator = 'gt'
    if (row.operator === 'lte') row.operator = 'lt'
    if (row.callDurationMode === 'range') row.operator = 'between'
    if (!numericOps.includes(row.operator)) row.operator = 'eq'
    row.callDurationMode = row.operator === 'between' ? 'range' : 'compare'
    if (row.operator === 'between') {
      row.durationMin = row.durationMin ?? 1
      row.durationMax = row.durationMax ?? 30
      row.durationMinutes = undefined
      row.value = `${row.durationMin}~${row.durationMax}`
    } else {
      row.durationMinutes = row.durationMinutes ?? 5
      row.durationMin = undefined
      row.durationMax = undefined
      row.value = String(row.durationMinutes)
    }
    row.keywords = undefined
    row.checkSchedule = undefined
    row.stage = undefined
    row.lessonNo = undefined
    row.homeworkCorrect = ''
    row.aiAction = undefined
    return
  }
  if (isDateCompareField(row.field)) {
    row.operator = row.operator === 'gt' || row.operator === 'between' ? row.operator : 'lt'
    if (row.operator === 'between') {
      row.dateRange = row.dateRange?.length === 2 ? row.dateRange : ['', '']
      row.value = `${row.dateRange[0]}~${row.dateRange[1]}`
    } else {
      row.dateValue = row.dateValue ?? ''
      row.value = row.dateValue
    }
    row.keywords = undefined
    row.checkSchedule = undefined
    row.stage = undefined
    row.lessonNo = undefined
    row.homeworkCorrect = ''
    row.aiAction = undefined
    row.recentWindow = undefined
    return
  }
  if (isAudienceEnumField(row.field)) {
    const opts = audienceEnumOptions(row.field)
    row.value = opts.some((o) => o.value === row.value) ? row.value : (opts[0]?.value ?? '')
    clearRowExtras(row)
    return
  }
  if (!isAudienceTextField(row.field)) {
    row.value = ''
  }
  clearRowExtras(row)
}

export function createAudienceRowByField(field: string): SopAudienceFilterRow {
  const row: SopAudienceFilterRow = {
    id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    field,
    operator: 'eq',
    value: '',
    logicAfter: 'or'
  }
  resetAudienceRowOnFieldChange(row)
  return row
}

function hasStageLesson(row: SopAudienceFilterRow) {
  return Boolean(row.stage && row.lessonNo && row.lessonNo > 0)
}

/** 条件行是否已填完整（用于校验与摘要） */
export function isAudienceRowFilled(row: SopAudienceFilterRow) {
  const field = normalizeAudienceField(row.field)
  if (isClassroomReplyField(field)) {
    if (!hasStageLesson(row) || !row.value.trim()) return false
    if (row.value === '已回复') return (row.keywords?.length ?? 0) > 0
    return true
  }
  if (isDmReplyField(field)) {
    return Boolean(
      row.value.trim() && (row.keywords?.length ?? 0) > 0 && isRecentWindowFilled(row.recentWindow)
    )
  }
  if (field === 'ai_behavior_capture') {
    return Boolean(row.aiAction && row.value.trim() && isRecentWindowFilled(row.recentWindow))
  }
  if (field === 'homework_status') {
    if (!hasStageLesson(row) || !row.value.trim()) return false
    if (row.value === '做作业') return Boolean(row.homeworkCorrect)
    return true
  }
  if (isYesNoAudienceField(field)) {
    return row.value === '是' || row.value === '否'
  }
  if (field === 'class_booking') {
    return Boolean(hasStageLesson(row) && row.value.trim())
  }
  if (field === 'tags' || isMultiValueAudienceField(field)) {
    if (!(row.keywords?.length ?? 0)) return false
    if (isUnpaidCategoryField(field)) {
      return (row.keywords ?? []).every((v) => isUnpaidCategoryLeaf(v))
    }
    return true
  }
  if (field === 'booking_status' || field === 'watch_status') {
    return Boolean(hasStageLesson(row) && row.value.trim())
  }
  if (isDateCompareField(field)) {
    if (row.operator === 'between') {
      const [start, end] = row.dateRange ?? []
      return Boolean(start && end && start <= end)
    }
    return Boolean((row.dateValue ?? '').trim())
  }
  if (isNumericCompareField(field)) {
    if (!isRecentWindowFilled(row.recentWindow)) return false
    if (row.operator === 'between' || row.callDurationMode === 'range') {
      const min = row.durationMin ?? 0
      const max = row.durationMax ?? 0
      return min > 0 && max >= min
    }
    return (row.durationMinutes ?? 0) > 0
  }
  return Boolean((row.value ?? '').trim())
}

/** 客户条件筛选 · 标题旁帮助气泡 */
export const SOP_AUDIENCE_EXCLUDE_HELP = `客户范围：适用部门下对应性别的员工负责的客户，并且满足客户条件筛选的客户确定触达客户范围。
默认禁用客户 / 无法获取微信号客户 / 非好友客户不在圈选范围。
另外拉黑客户无法判定，触发后无法触达。
名单为动态名单：任务生成后会持续按条件复核，名单可能变化；到「发送前 10 分钟」冻结，
冻结时仍满足条件的客户会发送。冻结前不再满足条件的客户不移除，仅标记「已失效」不发送。`

/** 多选枚举：旧单值 value 迁入 keywords */
export function ensureMultiValueKeywords(row: SopAudienceFilterRow) {
  if (!isMultiValueAudienceField(row.field)) return
  const rawKw = Array.isArray(row.keywords) ? row.keywords : []
  const fromKw = rawKw.map((v) => String(v).trim()).filter(Boolean)
  if (fromKw.length) {
    row.keywords = [...new Set(fromKw)]
    row.value = ''
    return
  }
  const legacy = (row.value ?? '').trim()
  if (legacy) {
    row.keywords = legacy.includes(',')
      ? [
          ...new Set(
            legacy
              .split(',')
              .map((v) => v.trim())
              .filter(Boolean)
          )
        ]
      : [legacy]
  } else {
    row.keywords = []
  }
  row.value = ''
}

/** 条件组是否包含至少一条「取值已填写」的有效条件 */
export function hasEffectiveAudienceCondition(groups: SopAudienceConditionGroup[] = []) {
  return groups.some((g) => (g.conditions ?? []).some(isAudienceRowFilled))
}

export const SOP_FILTER_OPERATOR_LABEL: Record<SopFilterOperator, string> = {
  contains: '包含',
  not_contains: '不包含',
  eq: '等于',
  neq: '不等于',
  gt: '大于',
  lt: '小于',
  between: '区间',
  gte: '大于等于',
  lte: '小于等于'
}

export function defaultAudienceFilterRow(): SopAudienceFilterRow {
  return createAudienceRowByField('watch_status')
}

export function defaultAudienceConditionGroup(): SopAudienceConditionGroup {
  // 默认给出一个空条件占位，用户可直接编辑；不填即按默认范围筛选
  return {
    id: `g-${Date.now()}`,
    conditions: []
  }
}

/**
 * 无有效条件时的「默认筛选」占位条件。
 * 业务口径：客户条件筛选为选填，未配置时按默认条件圈选（到课状态 = 未到课）。
 */
export function defaultAudienceFilterFallback(): SopAudienceConditionGroup {
  return {
    id: 'g-default-filter',
    conditions: [
      {
        id: 'f-default-filter',
        field: 'watch_status',
        operator: 'eq',
        value: '未到课'
      }
    ]
  }
}

/** 旧线性 filterRows → 条件组（行间「且」拆组，行间「或」同组） */
export function migrateFilterRowsToGroups(
  rows: SopAudienceFilterRow[]
): SopAudienceConditionGroup[] {
  if (!rows?.length) return [defaultAudienceConditionGroup()]
  const stripBetween = (row: SopAudienceFilterRow) => {
    const next = cloneAudienceRow(row)
    delete next.logicAfter
    return next
  }
  const groups: SopAudienceConditionGroup[] = []
  let bucket: SopAudienceFilterRow[] = [stripBetween(rows[0])]
  for (let i = 0; i < rows.length - 1; i++) {
    const logic = rows[i].logicAfter ?? 'and'
    if (logic === 'or') {
      bucket.push(stripBetween(rows[i + 1]))
    } else {
      groups.push({ id: `g-${groups.length + 1}`, conditions: bucket })
      bucket = [stripBetween(rows[i + 1])]
    }
  }
  groups.push({ id: `g-${groups.length + 1}`, conditions: bucket })
  return groups
}

const SOP_YES_NO_TRUE_VALUES = new Set(['是', '已下单', '已开通', '已安装', '是好友', '在直播间'])
const SOP_YES_NO_FALSE_VALUES = new Set(['否', '未下单', '未开通', '未安装', '不是好友', '不在直播间'])

/** 是/否类字段旧值兼容：已安装/是好友/在直播间 等 → 是/否 */
export function normalizeYesNoAudienceValue(
  field: string,
  value: unknown,
  fallback: '是' | '否' | '' = ''
): '是' | '否' | '' {
  const raw = String(value ?? '').trim()
  if (SOP_YES_NO_TRUE_VALUES.has(raw)) return '是'
  if (SOP_YES_NO_FALSE_VALUES.has(raw)) return '否'
  return fallback
}

function normalizedYesNoWithDefault(field: string, value: unknown): '是' | '否' {
  return normalizeYesNoAudienceValue(field, value) || defaultYesNoAudienceValue(field)
}

/** @deprecated 下单情况旧值兼容，统一走 normalizeYesNoAudienceValue */
export function normalizeOrderStatusValue(value: string) {
  return normalizeYesNoAudienceValue('order_status', value, '是') as '是' | '否'
}

function cloneAudienceRow(row: SopAudienceFilterRow): SopAudienceFilterRow {
  const field = normalizeAudienceField(row.field)
  const next: SopAudienceFilterRow = {
    ...row,
    field,
    keywords: row.keywords ? [...row.keywords] : undefined,
    checkSchedule: row.checkSchedule ? { ...row.checkSchedule } : undefined,
    recentWindow: row.recentWindow ? { ...row.recentWindow } : undefined,
    dateRange: row.dateRange ? [...row.dateRange] : undefined
  }
  if (isYesNoAudienceField(field)) {
    next.operator = 'eq'
    next.value = normalizedYesNoWithDefault(field, next.value)
  }
  if (isRadioEnumAudienceField(field)) {
    next.operator = 'eq'
    if (next.value) {
      const opts = audienceEnumOptions(field)
      if (!opts.some((o) => o.value === next.value)) next.value = opts[0]?.value ?? ''
    }
  }
  if (isMultiValueAudienceField(field)) {
    ensureMultiValueKeywords(next)
  }
  if (field === 'tags' && next.operator !== 'contains' && next.operator !== 'not_contains') {
    next.operator = 'contains'
  }
  if (isDmReplyField(field) && !next.recentWindow) {
    next.recentWindow = defaultRecentWindow(1, 'day')
    next.checkSchedule = undefined
  }
  if (isClassroomReplyField(field)) {
    next.stage = next.stage || '种草期'
    next.lessonNo = next.lessonNo || 1
    next.checkSchedule = undefined
  }
  return next
}

export function ensureConditionGroups(
  config?: Partial<Pick<SopAudienceConfig, 'conditionGroups' | 'filterRows'>> | null
) {
  if (config?.conditionGroups?.length) {
    return config.conditionGroups.map((g) => ({
      id: g.id,
      conditions: (g.conditions ?? []).map(cloneAudienceRow)
    }))
  }
  if (config?.filterRows?.length) return migrateFilterRowsToGroups(config.filterRows)
  return [defaultAudienceConditionGroup()]
}

/** 统一为「客户」；分层仅通过条件行 user_layer 配置 */
export function normalizeAudienceConfig(config: SopAudienceConfig): SopAudienceConfig {
  // 客户条件筛选默认为「按条件选择」，不再暴露「全部在期客户」tab
  let selectMode = config.selectMode
  if (selectMode !== 'all') selectMode = 'condition'

  const conditionGroups = ensureConditionGroups(config)
  if (config.selectMode === 'segment') {
    if (!conditionGroups.some((g) => g.conditions.some((c) => c.field === 'user_layer'))) {
      conditionGroups.push({
        id: `g-layer-${Date.now()}`,
        conditions: [
          {
            id: `f-layer-${Date.now()}`,
            field: 'user_layer',
            operator: 'eq',
            value: 'S'
          }
        ]
      })
    }
  }

  return {
    ...config,
    entity: 'customer',
    targetMode: 'unified',
    selectMode,
    conditionGroups,
    filterRows: undefined,
    lostReach: config.lostReach ?? 'skip'
  }
}

export function defaultAudienceConfig(): SopAudienceConfig {
  const cfg = normalizeAudienceConfig({
    targetMode: 'unified',
    entity: 'customer',
    selectMode: 'condition',
    conditionGroups: [
      {
        id: 'g-default',
        conditions: [
          {
            id: 'f-watch-default',
            field: 'watch_status',
            operator: 'eq',
            value: '未到课'
          }
        ]
      }
    ],
    lostReach: 'skip',
    estimatedReach: 0
  })
  cfg.estimatedReach = mockEstimateReach(cfg)
  return cfg
}

/**
 * 客户条件筛选为选填：任何情况下都可保存。
 * （未配置有效条件时，保存后按默认条件「到课状态 = 未到课」圈选）
 */
export function isAudienceConditionConfigured(_config: SopAudienceConfig) {
  return true
}

/** 条件唯一键（字段 + 运算符 + 取值 + 扩展） */
export function audienceConditionKey(row: SopAudienceFilterRow) {
  const field = normalizeAudienceField(row.field)
  const kw = (row.keywords ?? []).join(',')
  const stage = row.stage ?? ''
  const lesson = row.lessonNo ?? ''
  const hw = row.homeworkCorrect ?? ''
  const action = row.aiAction ?? ''
  const recent = row.recentWindow ? formatRecentWindow(row.recentWindow) : ''
  const dur =
    row.callDurationMode === 'range'
      ? `${row.durationMin ?? ''}~${row.durationMax ?? ''}`
      : String(row.durationMinutes ?? '')
  const sched = row.checkSchedule ? formatTaskScheduleLabel(row.checkSchedule) : ''
  return `${field}|${row.operator}|${(row.value ?? '').trim()}|${stage}|${lesson}|${kw}|${hw}|${action}|${recent}|${dur}|${sched}`
}

export function flattenAudienceConditions(groups: SopAudienceConditionGroup[]) {
  return groups.flatMap((g) => g.conditions)
}

export function audienceConditionKeysFromGroups(groups: SopAudienceConditionGroup[]) {
  return flattenAudienceConditions(groups).filter(isAudienceRowFilled).map(audienceConditionKey)
}

export function isAudienceRowDuplicateOfBaseline(
  row: SopAudienceFilterRow,
  baselineGroups?: SopAudienceConditionGroup[]
) {
  if (!baselineGroups?.length || !isAudienceRowFilled(row)) return false
  const key = audienceConditionKey(row)
  return audienceConditionKeysFromGroups(baselineGroups).includes(key)
}

/** 子任务条件是否与模板基本信息条件重复 */
export function findTaskAudienceBaselineDuplicate(
  taskGroups: SopAudienceConditionGroup[],
  baselineGroups: SopAudienceConditionGroup[]
) {
  if (!baselineGroups.length) return null
  const baseKeys = new Set(audienceConditionKeysFromGroups(baselineGroups))
  return (
    flattenAudienceConditions(taskGroups).find(
      (r) => isAudienceRowFilled(r) && baseKeys.has(audienceConditionKey(r))
    ) ?? null
  )
}

function formatStageLesson(row: SopAudienceFilterRow) {
  if (!row.stage) return ''
  const lesson = row.lessonNo ? `第${row.lessonNo}节课` : ''
  return `【${row.stage}${lesson}】`
}

function formatMultiValueLabels(row: SopAudienceFilterRow) {
  const field = normalizeAudienceField(row.field)
  const values = row.keywords ?? []
  if (isUnpaidCategoryField(field)) {
    return values.map(formatUnpaidCategoryLabel).join(' / ')
  }
  return values
    .map((v) => audienceEnumOptions(field).find((o) => o.value === v)?.label ?? v)
    .join(' / ')
}

function formatAudienceConditionValue(row: SopAudienceFilterRow) {
  const field = normalizeAudienceField(row.field)
  if (isMultiValueAudienceField(field)) return formatMultiValueLabels(row)
  if (field === 'user_layer') return `分级${row.value}`
  if (field === 'homework_status' && row.value === '做作业' && row.homeworkCorrect) {
    const tip = row.homeworkCorrect === 'correct' ? '正确' : '不正确'
    return `${row.value}·${tip}`
  }
  if (isNumericCompareField(field)) {
    if (row.operator === 'between' || row.callDurationMode === 'range') {
      return `${row.durationMin ?? 0}~${row.durationMax ?? 0}分钟`
    }
    return `${row.durationMinutes ?? row.value}分钟`
  }
  if (isDateCompareField(field)) {
    return row.operator === 'between'
      ? `${row.dateRange?.[0] || '—'}~${row.dateRange?.[1] || '—'}`
      : row.dateValue || '—'
  }
  const matched = audienceEnumOptions(field).find((o) => o.value === row.value)
  return matched?.label ?? row.value
}

export function formatConditionLabel(row: SopAudienceFilterRow) {
  const fieldKey = normalizeAudienceField(row.field)
  const field = audienceFieldLabel(fieldKey)
  const op = SOP_FILTER_OPERATOR_LABEL[row.operator]
  const val = formatAudienceConditionValue(row)
  const stage = formatStageLesson(row)
  if (isClassroomReplyField(fieldKey)) {
    const kw = (row.keywords ?? []).join('/')
    const kwPart = row.value === '已回复' ? `·内容(${kw || '—'})` : ''
    return `${field}${stage}${op}「${val}」${kwPart}`
  }
  if (isDmReplyField(fieldKey)) {
    const kw = (row.keywords ?? []).join('/')
    return `${field}·${formatRecentWindow(row.recentWindow)}${op}「${val}」·内容(${kw || '—'})`
  }
  if (fieldKey === 'ai_behavior_capture') {
    return `${field}·${formatRecentWindow(row.recentWindow)}${op}「${row.aiAction || '—'}·${val}」`
  }
  if (isNumericCompareField(fieldKey)) {
    const modeOp =
      row.operator === 'between' || row.callDurationMode === 'range'
        ? SOP_FILTER_OPERATOR_LABEL.between
        : op
    return `${field}·${formatRecentWindow(row.recentWindow)}${modeOp}「${val}」`
  }
  if (isDateCompareField(fieldKey)) {
    const dateOp = row.operator === 'lt' ? '早于' : row.operator === 'gt' ? '晚于' : '区间在'
    return `${field}${dateOp}「${val}」`
  }
  if (isMultiValueAudienceField(fieldKey)) {
    return `${field}${op}「${val || '—'}」（或）`
  }
  if (fieldKey === 'tags') {
    const tags = (row.keywords ?? []).join(' / ')
    return `${field}${op}「${tags || '—'}」（或）`
  }
  if (isYesNoAudienceField(fieldKey)) {
    return `${field}·${yesNoPromptLabel(fieldKey)}「${val}」`
  }
  return `${field}${stage}${op}「${val}」`
}

export function formatFilterRowsSummary(rows: SopAudienceFilterRow[]) {
  const filled = rows.filter(isAudienceRowFilled)
  if (!filled.length) return ''
  let text = formatConditionLabel(filled[0])
  for (let i = 0; i < filled.length - 1; i++) {
    const logic = filled[i].logicAfter === 'and' ? ' 且 ' : ' 或 '
    text += logic + formatConditionLabel(filled[i + 1])
  }
  return text
}

export function formatConditionGroupsSummary(groups: SopAudienceConditionGroup[]) {
  const groupTexts = groups
    .map((g) => {
      const inner = formatFilterRowsSummary(g.conditions)
      if (!inner) return ''
      const filledCount = g.conditions.filter(isAudienceRowFilled).length
      return filledCount > 1 ? `(${inner})` : inner
    })
    .filter(Boolean)
  return groupTexts.length ? groupTexts.join(' 且 ') : ''
}

/** 列表/摘要展示文案 */
export function formatAudienceSummary(config: SopAudienceConfig) {
  if (config.selectMode === 'all') {
    return '全部在期客户'
  }
  const text = formatConditionGroupsSummary(ensureConditionGroups(config))
  return text ? `按条件 · ${text}` : '默认条件 · 未配置（按默认范围圈选）'
}

/** Mock：条件越多，预估人数略降（固定算法便于演示） */
export function mockEstimateReach(config: SopAudienceConfig) {
  if (config.selectMode === 'all') return 5280
  const groups = ensureConditionGroups(config)
  if (!hasEffectiveAudienceCondition(groups)) return 5280
  const hasLegacyLayer = groups.some((g) =>
    g.conditions.some((r) => r.field === 'user_layer' && r.value)
  )
  if (hasLegacyLayer) return 1860
  const hasPayment = groups.some((g) =>
    g.conditions.some((r) => r.field === 'payment_status' && isAudienceRowFilled(r))
  )
  if (hasPayment) return 1920
  const filledGroups = groups.filter((g) => g.conditions.some((c) => isAudienceRowFilled(c))).length
  const filledConds = groups.reduce(
    (n, g) => n + g.conditions.filter((c) => isAudienceRowFilled(c)).length,
    0
  )
  return Math.max(320, 2385 - filledGroups * 280 - filledConds * 120)
}
