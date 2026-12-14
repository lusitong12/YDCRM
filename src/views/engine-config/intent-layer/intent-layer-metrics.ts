import {
  emptyIntentCondition,
  type IntentCondition,
  type IntentConditionGroup,
  type IntentRuleRow
} from '@/types/sales-intent'
import {
  needsStageLessonRef,
  PRIMARY_STAGE_LESSON_OPTIONS
} from './intent-layer-stage-lesson'

export const INTENT_COLOR_SWATCHES = [
  '#5B8FF9',
  '#5AD8A6',
  '#F6BD16',
  '#E8684A',
  '#6DC8EC',
  '#9270CA',
  '#FF9D4D',
  '#269A99',
  '#FF99C3',
  '#F56C6C'
]

export const FUND_AMOUNT_LEVELS = ['10万以下', '10-50万', '50万+']

export const BOOKING_DAY_OPTIONS = [1, 2, 3, 4, 5]

export const BOOKING_STATUS_ACTIONS = ['已约课', '未约课', '已取消', '待确认']

export const UNPAID_CATEGORY_OPTIONS = [
  '价格与资金问题',
  '不信任产品',
  '暂不需要',
  '家人不同意',
  '其他'
]

export const METRIC_CATALOG = [
  {
    name: '互动行为',
    items: [
      { key: 'bookingStatus', label: '约课状态' },
      { key: 'preClassBooking', label: '课前约课' },
      { key: 'bookingDays', label: '约课天数' },
      { key: 'volcanoSurvey', label: '火山问卷填写' },
      { key: 'dailyBubble', label: '每日冒泡' },
      { key: 'bubbleCount', label: '累计冒泡' },
      { key: 'continuousBubbleDays', label: '连续冒泡天数' },
      { key: 'aiCapture', label: '+AI捕捉行为' },
      { key: 'aiCaptureCount', label: 'AI捕捉次数' }
    ]
  },
  {
    name: '学习行为',
    items: [
      { key: 'strategyExec', label: '策略执行' },
      { key: 'continuousListen', label: '持续听课' },
      { key: 'watchDurationMin', label: '看课时长(分钟)' },
      { key: 'homeworkStatus', label: '作业情况' },
      { key: 'winStatus', label: '中奖情况' },
      { key: 'watchPercent', label: '看课百分比' },
      { key: 'classWatchStatus', label: '班服看课状态' },
      { key: 'classHomeworkStatus', label: '班服作业状态' },
      { key: 'leadClaimCount', label: '线索领取次数' },
      { key: 'overallListenRate', label: '整体听课率' },
      { key: 'watchedPreview', label: '看先导课' },
      { key: 'day1WatchMin', label: '看课(分钟)' },
      { key: 'avgWatch', label: '平均观看时长' },
      { key: 'strategyCollect', label: '策略收藏' },
      { key: 'installedBlueDisk', label: '安装软件' },
      { key: 'claimedIndicator', label: '领指标' }
    ]
  },
  {
    name: '销售行为',
    items: [
      { key: 'quoteStatus', label: '报价情况' },
      { key: 'payStatus', label: '支付情况' },
      { key: 'mgmtConceptStatus', label: '管理概念状态' },
      { key: 'unpaidCategory', label: '未支付类别' },
      { key: 'ordered', label: '下单情况' },
      { key: 'callDuration', label: '累计通话时长' },
      { key: 'expressRecognition', label: '表达认可' },
      { key: 'highPrecisionRecognition', label: '高精尖理念认可' },
      { key: 'quantRecognition', label: '量化理念认可' }
    ]
  },
  {
    name: '情绪属性',
    items: [{ key: 'productRecognition', label: '认可产品' }]
  },
  {
    name: '用户属性',
    items: [
      { key: 'openedAccount', label: '开户情况' },
      { key: 'platformDays', label: '平台使用天数' },
      { key: 'fundAmount', label: '资金量' }
    ]
  }
] as const

export const YES_NO_METRIC_KEYS = new Set([
  'openedAccount',
  'preClassBooking',
  'watchedPreview',
  'installedBlueDisk',
  'claimedIndicator',
  'strategyCollect',
  'ordered',
  'expressRecognition',
  'highPrecisionRecognition',
  'quantRecognition',
  'strategyExec',
  'continuousListen',
  'homeworkStatus',
  'winStatus',
  'classWatchStatus',
  'classHomeworkStatus',
  'quoteStatus',
  'payStatus',
  'mgmtConceptStatus',
  'productRecognition'
])

export function metricLabel(key: string): string {
  for (const cat of METRIC_CATALOG) {
    const hit = cat.items.find((i) => i.key === key)
    if (hit) return hit.label
  }
  return key
}

export function isYesNoMetric(key: string): boolean {
  return YES_NO_METRIC_KEYS.has(key)
}

export function isVolcanoMetric(key: string): boolean {
  return key === 'volcanoSurvey'
}

export function operatorsForMetric(key: string) {
  if (key === 'aiCapture' || key === 'bookingDays') return [{ label: '包含', value: 'in' }]
  if (key === 'volcanoSurvey') return [{ label: '选中', value: 'eq' }]
  if (key === 'bookingStatus' || key === 'unpaidCategory') return [{ label: '等于', value: 'eq' }]
  if (isYesNoMetric(key)) return [{ label: '等于', value: 'eq' }]
  return [
    { label: '≥', value: 'gte' },
    { label: '≤', value: 'lte' },
    { label: '=', value: 'eq' }
  ]
}

export function createRuleId(): string {
  return `r_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
}

export function defaultRuleValue(metricKey: string): IntentRuleRow['value'] {
  if (metricKey === 'aiCapture') return []
  if (metricKey === 'bookingDays') return []
  if (metricKey === 'fundAmount') return FUND_AMOUNT_LEVELS[1]
  if (metricKey === 'bookingStatus') return BOOKING_STATUS_ACTIONS[0]
  if (metricKey === 'unpaidCategory') return UNPAID_CATEGORY_OPTIONS[0]
  if (metricKey === 'volcanoSurvey') return ''
  if (isYesNoMetric(metricKey)) return 'yes'
  return 0
}

export function createEmptyRule(metricKey: string): IntentRuleRow {
  const rule: IntentRuleRow = {
    id: createRuleId(),
    metricKey,
    operator: operatorsForMetric(metricKey)[0].value,
    value: defaultRuleValue(metricKey)
  }
  if (needsStageLessonRef(metricKey)) {
    rule.stageLessonRef = PRIMARY_STAGE_LESSON_OPTIONS[0]?.value
  }
  if (isVolcanoMetric(metricKey)) {
    rule.volcanoQuestionnaireId = ''
    rule.volcanoQuestionId = ''
    rule.volcanoOptionId = ''
  }
  return rule
}

export function createEmptyGroup(): IntentConditionGroup {
  return { id: createRuleId(), rules: [] }
}

function pushRule(
  rules: IntentRuleRow[],
  metricKey: string,
  operator: string,
  value: IntentRuleRow['value'],
  extra?: Partial<IntentRuleRow>
) {
  rules.push({ id: createRuleId(), metricKey, operator, value, ...extra })
}

/** 旧扁平条件 → 单条件组（兼容编辑，字段须完整映射） */
export function groupsFromConditions(c: IntentCondition): IntentConditionGroup[] {
  const rules: IntentRuleRow[] = []
  if (c.openedAccount) pushRule(rules, 'openedAccount', 'eq', c.openedAccount)
  if (c.bubbleCountOp && c.bubbleCount != null) {
    pushRule(rules, 'bubbleCount', c.bubbleCountOp, c.bubbleCount)
  }
  if (c.continuousBubbleDays != null) {
    pushRule(rules, 'continuousBubbleDays', 'gte', c.continuousBubbleDays)
  }
  if (c.watchedPreview) pushRule(rules, 'watchedPreview', 'eq', c.watchedPreview)
  if (c.installedBlueDisk) pushRule(rules, 'installedBlueDisk', 'eq', c.installedBlueDisk)
  if (c.claimedIndicator) pushRule(rules, 'claimedIndicator', 'eq', c.claimedIndicator)
  if (c.ordered) pushRule(rules, 'ordered', 'eq', c.ordered)
  if (c.day1WatchMin != null) {
    pushRule(rules, 'day1WatchMin', 'gte', c.day1WatchMin, {
      stageLessonRef: PRIMARY_STAGE_LESSON_OPTIONS[0]?.value
    })
  }
  if (c.fundAmountOp && c.fundAmountLevel) {
    pushRule(rules, 'fundAmount', c.fundAmountOp, c.fundAmountLevel)
  }
  if (c.preClassBooking) pushRule(rules, 'preClassBooking', 'eq', 'yes')
  if (c.bookingDays?.length) {
    pushRule(rules, 'bookingDays', 'in', [...c.bookingDays], {
      stageLessonRef: PRIMARY_STAGE_LESSON_OPTIONS[0]?.value
    })
  }
  if (c.aiCaptureActions?.filter(Boolean).length) {
    pushRule(rules, 'aiCapture', 'in', c.aiCaptureActions.filter(Boolean))
  }
  if (c.expressRecognition) pushRule(rules, 'expressRecognition', 'eq', 'yes')
  if (c.highPrecisionRecognition) {
    pushRule(rules, 'highPrecisionRecognition', 'eq', 'yes')
  }
  if (c.quantRecognition) pushRule(rules, 'quantRecognition', 'eq', 'yes')
  if (!rules.length) return [createEmptyGroup()]
  return [{ id: createRuleId(), rules }]
}

/** 条件组 → 扁平条件（兼容旧字段；新指标仅保留在 conditionGroups） */
export function conditionsFromGroups(list: IntentConditionGroup[]): IntentCondition {
  const c = emptyIntentCondition()
  list.flatMap((g) => g.rules).forEach((r) => {
    if (r.metricKey === 'openedAccount') {
      c.openedAccount = r.value as IntentCondition['openedAccount']
    }
    if (r.metricKey === 'bubbleCount') {
      c.bubbleCountOp = r.operator as IntentCondition['bubbleCountOp']
      c.bubbleCount = Number(r.value)
    }
    if (r.metricKey === 'continuousBubbleDays') {
      c.continuousBubbleDays = Number(r.value)
    }
    if (r.metricKey === 'watchedPreview') {
      c.watchedPreview = r.value as IntentCondition['watchedPreview']
    }
    if (r.metricKey === 'installedBlueDisk') {
      c.installedBlueDisk = r.value as IntentCondition['installedBlueDisk']
    }
    if (r.metricKey === 'claimedIndicator') {
      c.claimedIndicator = r.value as IntentCondition['claimedIndicator']
    }
    if (r.metricKey === 'ordered') c.ordered = r.value as IntentCondition['ordered']
    if (r.metricKey === 'day1WatchMin') c.day1WatchMin = Number(r.value)
    if (r.metricKey === 'fundAmount') {
      c.fundAmountOp = r.operator as IntentCondition['fundAmountOp']
      c.fundAmountLevel = String(r.value)
    }
    if (r.metricKey === 'preClassBooking') c.preClassBooking = r.value === 'yes'
    if (r.metricKey === 'bookingDays' && Array.isArray(r.value)) {
      c.bookingDays = r.value.map(Number).filter((n) => n >= 1 && n <= 5)
    }
    if (r.metricKey === 'aiCapture' && Array.isArray(r.value)) {
      c.aiCaptureActions = [...(c.aiCaptureActions || []), ...(r.value as string[])]
    }
    if (r.metricKey === 'expressRecognition') c.expressRecognition = r.value === 'yes'
    if (r.metricKey === 'highPrecisionRecognition') {
      c.highPrecisionRecognition = r.value === 'yes'
    }
    if (r.metricKey === 'quantRecognition') c.quantRecognition = r.value === 'yes'
  })
  c.aiCaptureActions = [...new Set((c.aiCaptureActions || []).filter(Boolean))]
  return c
}

export function ruleNumberValue(rule: IntentRuleRow): number | undefined {
  if (typeof rule.value === 'number') return rule.value
  if (rule.value === '' || rule.value == null) return undefined
  const n = Number(rule.value)
  return Number.isFinite(n) ? n : undefined
}

export function setRuleNumberValue(rule: IntentRuleRow, value: number | undefined) {
  rule.value = value ?? 0
}

export function validateRuleAssociations(rule: IntentRuleRow): string | null {
  if (needsStageLessonRef(rule.metricKey) && !rule.stageLessonRef) {
    return `${metricLabel(rule.metricKey)}：请选择一级阶段（第几天课）`
  }
  if (isVolcanoMetric(rule.metricKey)) {
    if (!rule.volcanoQuestionnaireId) return '火山问卷：请选择问卷'
    if (!rule.volcanoQuestionId) return '火山问卷：请选择题目'
    if (!rule.volcanoOptionId) return '火山问卷：请选择选项'
  }
  return null
}

export { needsStageLessonRef }
