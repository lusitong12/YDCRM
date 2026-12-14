/** AI 行为捕捉 · 一期预设行为（与 PRD 对齐，Prompt 为摘要版 Mock） */

export interface AiBehaviorPresetDef {
  code: string
  action: string
  category: string
  sceneHint: string
  semanticDef: string
}

export const AI_BEHAVIOR_PRESETS: AiBehaviorPresetDef[] = [
  {
    code: 'replay_ok',
    action: '同意看回放',
    category: '课程学习类',
    sceneHint: '销售发送课程链接/海报或提醒看录播',
    semanticDef:
      '你是销售对话分析专家。判断客户是否表达要看录播/回放。\n【场景】讨论错过直播、看录像。\n【满足】客户明确回复好的、发我、晚点看、可以等。'
  },
  {
    code: 'live_ok',
    action: '同意看直播',
    category: '课程学习类',
    sceneHint: '销售提醒直播时间或询问能否参加',
    semanticDef:
      '判断客户是否表达会准时参加直播。\n【场景】讨论即将开始的直播。\n【满足】会看、准时参加、定好闹钟等。'
  },
  {
    code: 'course_content',
    action: '了解上课内容',
    category: '课程学习类',
    sceneHint: '销售发课程大纲或询问想听什么',
    semanticDef: '判断客户是否在询问课程内容、大纲、本节讲什么等。'
  },
  {
    code: 'homework_done',
    action: '交作业',
    category: '课程学习类',
    sceneHint: '销售提醒交作业',
    semanticDef: '判断客户是否表示已交作业、写完或发送作业截图。'
  },
  {
    code: 'product_func',
    action: '了解产品功能',
    category: '产品咨询类',
    sceneHint: '产品介绍/演示',
    semanticDef: '判断客户是否在询问产品功能、演示方式。'
  },
  {
    code: 'ask_price',
    action: '咨询价格',
    category: '产品咨询类',
    sceneHint: '报价或问预算',
    semanticDef: '判断客户是否在询问价格、收费、优惠。'
  },
  {
    code: 'ask_tool',
    action: '索要软件/工具',
    category: '产品咨询类',
    sceneHint: '演示或说发工具',
    semanticDef: '判断客户是否在索要安装包、下载链接、工具领取方式。'
  },
  {
    code: 'ask_indicator',
    action: '领策略/指标',
    category: '产品咨询类',
    sceneHint: '策略说明或群内指标',
    semanticDef: '判断客户是否要领取择时指标、策略指标等。'
  },
  {
    code: 'positive',
    action: '表达认可',
    category: '互动与意向',
    sceneHint: '理念/讲师内容',
    semanticDef: '判断客户是否正向认可讲得好、有道理、学到东西。'
  },
  {
    code: 'high_intent',
    action: '高意向认可',
    category: '互动与意向',
    sceneHint: '发购买链接/促单',
    semanticDef: '判断客户是否强烈购买意向：怎么买、报名、求链接等。'
  },
  {
    code: 'quant_mind',
    action: '高精尖/量化理念',
    category: '互动与意向',
    sceneHint: '提到高精尖或量化',
    semanticDef: '判断客户是否认同量化、高精尖相关理念表述。'
  },
  {
    code: 'ask_stock',
    action: '咨询股票',
    category: '互动与意向',
    sceneHint: '询问看票、大盘',
    semanticDef: '判断客户是否提及股票代码、名称或大盘走势。'
  },
  {
    code: 'after_sale',
    action: '咨询售后/退款/收益',
    category: '异议与风险类',
    sceneHint: '报价后',
    semanticDef: '判断客户是否在问退款、保本、收益保障。'
  },
  {
    code: 'price_worry',
    action: '价格异议且担忧效果',
    category: '异议与风险类',
    sceneHint: '报价后',
    semanticDef: '判断客户是否同时表达嫌贵与担心学不会、用不好。'
  },
  {
    code: 'trust_fund',
    action: '信任危机及资金受限',
    category: '异议与风险类',
    sceneHint: '升级/高阶推销',
    semanticDef: '判断客户是否表达不信任、亏损、资金套牢、舍不得花钱。'
  },
  {
    code: 'refuse_pay',
    action: '拒绝付费/白嫖倾向',
    category: '异议与风险类',
    sceneHint: '推销付费产品',
    semanticDef: '判断客户是否明确表示只想用免费、不想花钱。'
  }
]

export function findPresetByCode(code: string) {
  return AI_BEHAVIOR_PRESETS.find((p) => p.code === code)
}