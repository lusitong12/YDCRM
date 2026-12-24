/** SOP 客户条件 · 左侧指标库（可重复点选） */

export type SopAudienceMetricCategory = 'interaction' | 'learning' | 'basic' | 'trade'

export interface SopAudienceMetricDef {
  field: string
  label: string
  category: SopAudienceMetricCategory
  /** 指标定义说明（条件弹窗 ? 提示） */
  description: string
}

export const SOP_AUDIENCE_METRIC_CATEGORY_LABEL: Record<SopAudienceMetricCategory, string> = {
  interaction: '互动行为',
  learning: '学习行为',
  basic: '客户信息',
  trade: '成交行为'
}

/** 弹窗左侧展示顺序 */
export const SOP_AUDIENCE_METRICS: SopAudienceMetricDef[] = [
  {
    field: 'booking_status',
    label: '约课状态',
    category: 'interaction',
    description:
      '在班的客户，在班期间在【课程阶段】的【第N节课】的约课状态（该天任意课次已约课即达标，包含手动约课成功、链接约课成功、AI 外呼约课成功、行为抓取约课成功等）。激活时间：取配置的【课程阶段】的【第N节课】（即第 N 个有课日）当天 00:00:00；当前时间 ≤ 激活时间或未找到对应课，该条件未激活、不作判断；当前时间 > 激活时间，该条件激活并纳入判断。到达激活时间后自动纳入动态重判。'
  },
  {
    field: 'live_room_status',
    label: '直播间状态',
    category: 'interaction',
    description: '发送时，客户是否在「当前班、当天课」对应直播间内（是 / 否）。'
  },
  {
    field: 'friend_relation',
    label: '好友关系',
    category: 'interaction',
    description: '发送时与客户的企微好友关系；选择「是」表示是好友，「否」表示不是好友。'
  },
  {
    field: 'customer_level',
    label: '客户分级',
    category: 'interaction',
    description:
      '客户分级取「在最后一个班」的分级；支持多选，多个取值之间为「或」关系。'
  },
  {
    field: 'classroom_reply',
    label: '课堂回复',
    category: 'interaction',
    description:
      '客户在课堂互动中的回复情况；可选阶段、节课，并可配置回复关键字。激活时间：取配置的【课程阶段】的【第N节课】（即第 N 个有课日）当天第一节课的开课时间；当前时间 ≤ 激活时间或未找到对应课，该条件未激活、不作判断；当前时间 > 激活时间，该条件激活并纳入判断。到达激活时间后自动纳入动态重判。'
  },
  {
    field: 'dm_code_reply',
    label: '私聊回复',
    category: 'interaction',
    description: '客户在企微私聊中的回复情况；可配置取值时间窗口与回复关键字。'
  },
  {
    field: 'ai_behavior_capture',
    label: 'AI行为捕捉',
    category: 'interaction',
    description: '基于会话内容识别的客户行为意图（如同意看回放、咨询价格等），可配置取值时间。'
  },
  {
    field: 'class_booking',
    label: '课堂预约',
    category: 'interaction',
    description:
      '客户在该节课直播期间的活动预约状态：是否预约了该节直播间内开展的活动（非约课本身）。激活时间：取配置的【课程阶段】的【第N节课】（即第 N 个有课日）当天第一节课的开课时间；当前时间 ≤ 激活时间或未找到对应课，该条件未激活、不作判断；当前时间 > 激活时间，该条件激活并纳入判断。到达激活时间后自动纳入动态重判。'
  },
  {
    field: 'call_duration',
    label: '通话时长',
    category: 'interaction',
    description: '与客户有效通话的累计或单次时长（分钟），支持等于/大于/小于/区间比较。'
  },
  {
    field: 'watch_status',
    label: '到课状态',
    category: 'learning',
    description:
      '客户在指定课程阶段某一节课的到课/未到课结果。激活时间：取配置的【课程阶段】的【第N节课】（即第 N 个有课日）当天第一节课的开课时间；当前时间 ≤ 激活时间或未找到对应课，该条件未激活、不作判断；当前时间 > 激活时间，该条件激活并纳入判断。到达激活时间后自动纳入动态重判。'
  },
  {
    field: 'homework_status',
    label: '作业情况',
    category: 'learning',
    description:
      '客户在指定课程阶段某一节课的作业提交与批改结果。激活时间：取配置的【课程阶段】的【第N节课】（即第 N 个有课日）当天第一节课的开课时间；当前时间 ≤ 激活时间或未找到对应课，该条件未激活、不作判断；当前时间 > 激活时间，该条件激活并纳入判断。到达激活时间后自动纳入动态重判。'
  },
  {
    field: 'resource_type',
    label: '资源类型（升级）',
    category: 'basic',
    description: '客户所属资源类型：当期资源 / 库存资源。'
  },
  {
    field: 'remark_name',
    label: '备注名',
    category: 'basic',
    description: '企微好友备注名是否包含指定关键字（用于识别备注规则命中）。'
  },
  {
    field: 'tags',
    label: '标签',
    category: 'basic',
    description: '按标签筛选客户；支持包含/不包含，可搜索多选，多个标签之间为「或」关系。'
  },
  {
    field: 'software_install',
    label: '安装软件',
    category: 'basic',
    description: '客户是否已安装并激活指定教学/交易软件（是 / 否）。'
  },
  {
    field: 'order_status',
    label: '下单情况',
    category: 'trade',
    description: '在销售的此班级内，有下单行为；'
  },
  {
    field: 'kick_order_status',
    label: '踢单情况',
    category: 'trade',
    description:
      '客户在班期间的成交行为状态：踢单环节的跟进/转化情况；支持多选，多个取值之间为「或」关系。'
  },
  {
    field: 'payment_status',
    label: '付款情况',
    category: 'trade',
    description: '在班的客户，在班期间创建订单的付款情况；支持多选，多个取值之间为「或」关系。'
  },
  {
    field: 'unpaid_category',
    label: '未付款类别',
    category: 'trade',
    description: '在班的客户，在班期间未付款类别；支持多选（末级），多个取值之间为「或」关系。'
  },
  {
    field: 'opened_status',
    label: '开通情况',
    category: 'trade',
    description: '客户在班期间是否已开通相关产品/服务。'
  },
  {
    field: 'last_open_time',
    label: '上次产品开通时间',
    category: 'trade',
    description: '客户上一次开通产品/服务的日期；支持早于/晚于某日期或日期区间比较。'
  }
]

/** 课程阶段（课堂回复 / 作业 / 课堂预约） */
export const SOP_COURSE_PHASE_OPTIONS = ['种草期', '理念期', '售卖期'] as const

/** 当前阶段第 N 节课 */
export const SOP_LESSON_NO_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const

/** @deprecated 旧扁平阶段；摘要兼容 */
export const SOP_AUDIENCE_STAGE_OPTIONS = [
  '种草期第1天课',
  '种草期第2天课',
  '种草期第3天课',
  '转化期第1天课',
  '转化期第2天课'
] as const

/** AI 行为动作（可搜索） */
export const SOP_AI_BEHAVIOR_ACTIONS = [
  '同意看回放',
  '同意看直播',
  '了解上课内容',
  '交作业',
  '了解产品功能',
  '咨询价格',
  '索要软件/工具',
  '领策略/指标',
  '表达认可',
  '高意向认可',
  '高精尖/量化理念',
  '咨询股票',
  '咨询售后/退款/收益',
  '价格异议且担忧效果',
  '信任危机及资金受限',
  '拒绝付费/白嫖倾向'
] as const

/** 旧字段 → 新字段（种子/摘要兼容） */
export const SOP_AUDIENCE_FIELD_ALIASES: Record<string, string> = {
  live_code_reply: 'classroom_reply',
  pre_class_booking: 'class_booking'
}

export const SOP_CLASSROOM_REPLY_FIELD = 'classroom_reply'
export const SOP_DM_REPLY_FIELD = 'dm_code_reply'

/** 需配置课程阶段 + 节课的指标（仅「直播间状态」为发送时点判定，不需要） */
export const SOP_STAGE_LESSON_FIELDS = new Set([
  'booking_status',
  'watch_status',
  'classroom_reply',
  'homework_status',
  'class_booking'
])

/** 标签多选候选（原型 Mock，可搜索） */
export const SOP_AUDIENCE_TAG_OPTIONS = [
  '高意向',
  '已报价',
  '已到课',
  '未到课',
  '开营提醒',
  '意向跟进',
  '合规关注',
  '活跃互动'
] as const

/** 数值类指标：等于 / 大于 / 小于 / 区间 */
export const SOP_NUMERIC_COMPARE_FIELDS = new Set(['call_duration'])

export const SOP_RECENT_WINDOW_FIELDS = new Set([
  'dm_code_reply',
  'ai_behavior_capture',
  'call_duration'
])

export const SOP_KEYWORD_REPLY_FIELDS = new Set(['classroom_reply', 'dm_code_reply'])

/** @deprecated 使用 isClassroomReplyField / isDmReplyField */
export const SOP_CODE_REPLY_FIELDS = SOP_KEYWORD_REPLY_FIELDS

export const SOP_STAGE_FIELDS = SOP_STAGE_LESSON_FIELDS

export function normalizeAudienceField(field: string) {
  return SOP_AUDIENCE_FIELD_ALIASES[field] || field
}

/** 与「下单情况」一致：用「是否…」提示 + 是/否单选的指标 */
export const SOP_YES_NO_PROMPT_LABELS: Record<string, string> = {
  order_status: '是否有下单情况',
  opened_status: '是否已开通',
  software_install: '是否已安装软件',
  exclude_disabled: '是否禁用客户',
  friend_relation: '是否为好友',
  live_room_status: '是否在直播间'
}

/** 各指标默认取值（兼容历史字段的默认语义） */
const SOP_YES_NO_DEFAULT_VALUES: Record<string, '是' | '否'> = {
  friend_relation: '否'
}

export function isYesNoAudienceField(field: string) {
  return Boolean(SOP_YES_NO_PROMPT_LABELS[normalizeAudienceField(field)])
}

export function yesNoPromptLabel(field: string) {
  return SOP_YES_NO_PROMPT_LABELS[normalizeAudienceField(field)] ?? ''
}

export function defaultYesNoAudienceValue(field: string): '是' | '否' {
  return SOP_YES_NO_DEFAULT_VALUES[normalizeAudienceField(field)] ?? '是'
}

/** 与「下单情况」同交互：单选项直接点选（非下拉）的枚举指标 */
export const SOP_RADIO_ENUM_PROMPT_LABELS: Record<string, string> = {
  resource_type: '资源类型'
}

export function isRadioEnumAudienceField(field: string) {
  return Boolean(SOP_RADIO_ENUM_PROMPT_LABELS[normalizeAudienceField(field)])
}

export function radioEnumPromptLabel(field: string) {
  return SOP_RADIO_ENUM_PROMPT_LABELS[normalizeAudienceField(field)] ?? ''
}

/** 以单选项（radio）形式展示的指标：是/否类 + 单选枚举类 */
export function isRadioChoiceAudienceField(field: string) {
  return isYesNoAudienceField(field) || isRadioEnumAudienceField(field)
}

export function isNumericCompareField(field: string) {
  return SOP_NUMERIC_COMPARE_FIELDS.has(normalizeAudienceField(field))
}

export function isClassroomReplyField(field: string) {
  return normalizeAudienceField(field) === SOP_CLASSROOM_REPLY_FIELD
}

export function isDmReplyField(field: string) {
  return field === SOP_DM_REPLY_FIELD
}

export function isCodeReplyField(field: string) {
  return SOP_KEYWORD_REPLY_FIELDS.has(normalizeAudienceField(field))
}

export function isStageLessonField(field: string) {
  return SOP_STAGE_LESSON_FIELDS.has(normalizeAudienceField(field))
}

export function isStageField(field: string) {
  return isStageLessonField(field)
}

export function isRecentWindowField(field: string) {
  return SOP_RECENT_WINDOW_FIELDS.has(normalizeAudienceField(field))
}

export function isUnpaidCategoryField(field: string) {
  return normalizeAudienceField(field) === 'unpaid_category'
}

/** 日期比较型指标：上次产品开通时间（早于/晚于/区间） */
export function isDateCompareField(field: string) {
  return normalizeAudienceField(field) === 'last_open_time'
}

/** 枚举多选（取值存 keywords，多项为「或」） */
export const SOP_MULTI_VALUE_AUDIENCE_FIELDS = new Set([
  'customer_level',
  'kick_order_status',
  'payment_status',
  'unpaid_category'
])

export function isMultiValueAudienceField(field: string) {
  return SOP_MULTI_VALUE_AUDIENCE_FIELDS.has(normalizeAudienceField(field))
}

export function metricsByCategory(list: SopAudienceMetricDef[] = SOP_AUDIENCE_METRICS) {
  const map = new Map<SopAudienceMetricCategory, SopAudienceMetricDef[]>()
  for (const m of list) {
    const bucket = map.get(m.category) ?? []
    bucket.push(m)
    map.set(m.category, bucket)
  }
  return (Object.keys(SOP_AUDIENCE_METRIC_CATEGORY_LABEL) as SopAudienceMetricCategory[])
    .map((category) => ({
      category,
      label: SOP_AUDIENCE_METRIC_CATEGORY_LABEL[category],
      metrics: map.get(category) ?? []
    }))
    .filter((g) => g.metrics.length)
}

/** 排除客户条件 · 左侧指标（与圈选交互相同、字段不同） */
export const SOP_AUDIENCE_EXCLUDE_METRICS: SopAudienceMetricDef[] = [
  {
    field: 'exclude_disabled',
    label: '禁用客户',
    category: 'basic',
    description: '账号已禁用的客户；发送时命中则从触达名单中剔除。'
  },
  {
    field: 'friend_relation',
    label: '好友关系',
    category: 'basic',
    description: '发送时与客户的企微好友关系（是 / 否）；按所选关系命中后剔除。'
  },
  {
    field: 'tags',
    label: '标签',
    category: 'basic',
    description: '已打上指定标签的客户；支持搜索多选，多个标签之间为「或」关系，命中后剔除。'
  },
  {
    field: 'payment_status',
    label: '付款情况',
    category: 'trade',
    description: '客户在班期间的成交行为状态：付款进度；可按等于/不等于某状态排除。'
  },
  {
    field: 'class_opened',
    label: '班内已开通',
    category: 'trade',
    description: '客户在班期间已开通指定产品/服务，命中后剔除。'
  }
]

export function audienceMetricDescription(field: string): string {
  const normalized = normalizeAudienceField(field)
  return (
    SOP_AUDIENCE_METRICS.find((m) => m.field === normalized)?.description ||
    SOP_AUDIENCE_EXCLUDE_METRICS.find((m) => m.field === normalized)?.description ||
    ''
  )
}
