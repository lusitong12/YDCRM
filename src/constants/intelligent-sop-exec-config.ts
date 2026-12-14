import type { SopTemplateExecConfig, SopTemplateSlotDef } from '@/types/intelligent-sop'

export const SOP_SLOT_TYPES = [
  { value: 'title', label: '标题槽位' },
  { value: 'body', label: '正文段落' },
  { value: 'strategy', label: '策略说明' },
  { value: 'market', label: '行情解读' },
  { value: 'compliance', label: '合规骨架' },
  { value: 'image', label: '图片槽位' }
] as const

export const SOP_VARIABLE_PLACEHOLDERS = [
  '{{今日策略标签}}',
  '{{班级进度}}',
  '{{行情方向}}',
  '{{策略说明片段}}'
] as const

export const SOP_STRATEGY_TAG_OPTIONS = [
  '理念导入-第3讲',
  '售卖期-异议处理',
  '静止期-持仓安抚',
  '理念导入-因子重要性',
  '售卖期-天擎转化'
] as const

export function defaultExecConfig(): SopTemplateExecConfig {
  return {
    generateTime: '10:00',
    remindTime: '10:15',
    applicableDateHint: '工作日 · 理念期/售卖期',
    slots: defaultSlotDefs(),
    skipWhenAudienceEmpty: true,
    skipWhenVariablesMissing: true,
    allowManagerSkipToday: true
  }
}

export function defaultSlotDefs(): SopTemplateSlotDef[] {
  return [
    {
      key: 'title',
      slotType: 'title',
      label: '标题',
      materialTagRule: '阶段=理念/售卖 · 策略主题匹配',
      variableKey: '{{今日策略标签}}',
      locked: false
    },
    {
      key: 'strategy',
      slotType: 'strategy',
      label: '策略说明',
      materialTagRule: '素材标签含当日策略主题',
      variableKey: '{{策略说明片段}}',
      locked: false
    },
    {
      key: 'market',
      slotType: 'market',
      label: '行情解读',
      materialTagRule: '行情方向变量注入',
      variableKey: '{{行情方向}}',
      locked: false
    },
    {
      key: 'compliance',
      slotType: 'compliance',
      label: '风险提示',
      materialTagRule: '合规骨架库',
      variableKey: '',
      locked: true
    },
    {
      key: 'image',
      slotType: 'image',
      label: '配图',
      materialTagRule: '场景×客群调性',
      variableKey: '',
      locked: false
    }
  ]
}