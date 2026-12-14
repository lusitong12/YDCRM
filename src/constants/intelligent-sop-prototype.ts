import type { SopProtoCard } from '@/types/intelligent-sop'

/** 方案总览页 · 各模块线框示意 */
export const SOP_PROTO_CARDS: SopProtoCard[] = [
  {
    key: 'materials',
    step: '①',
    title: '素材库',
    desc: '维护文本/图片素材，支持一句指令改文案、AI 改图（路径 A 直触优先）。',
    route: '/intelligent-sop/materials',
    layout: 'materials',
    zones: [
      { label: '分组树 · 训练营 / 互动回复', row: 1, col: 1, rowSpan: 3 },
      { label: '素材列表 · 标题 / 类型 / 更新时间', row: 1, col: 2, colSpan: 2 },
      { label: '编辑区 · 正文 / 图片预览', row: 2, col: 2 },
      { label: 'AI · 指令修订 / 改图', row: 2, col: 3 }
    ]
  },
  {
    key: 'scene',
    step: '②',
    title: '触达内容配置',
    desc: 'Tab：SOP 模板 / SOP 实例（含启停）；计划开始自动建班实例，提醒时刻自动挂子任务。',
    route: '/intelligent-sop/sop',
    layout: 'scene',
    zones: [
      { label: '模板列表 · 天数 / 子任务数', row: 1, col: 1, colSpan: 2, rowSpan: 2 },
      { label: '编排页 · 左侧天数', row: 1, col: 3 },
      { label: '任务卡 · 时刻 + 素材', row: 2, col: 3 }
    ]
  },
  {
    key: 'instance',
    step: '③',
    title: 'SOP实例',
    desc: '挂在触达内容配置下：启用/禁用实例，列表看任务进度；详情按子任务下钻。',
    route: '/intelligent-sop/sop?tab=instances',
    layout: 'instance',
    zones: [
      { label: '实例列表 · 启停 / 总任务 / 进度', row: 1, col: 1, colSpan: 3 },
      { label: '详情 · 子任务行', row: 2, col: 1 },
      { label: '内容预览时间轴', row: 2, col: 2 },
      { label: '客户发送明细', row: 2, col: 3 }
    ]
  },
  {
    key: 'send',
    step: '④',
    title: '发送消息任务',
    desc: '提醒时刻进入待办；审核草稿、一句指令修改、确认发送至标签客群。',
    route: '/intelligent-sop/execution',
    layout: 'send',
    zones: [
      { label: '待审列表 · 状态 / 预生成 / 提醒', row: 1, col: 1, colSpan: 2 },
      { label: '审核弹窗 · 文案+合规锁定区+图', row: 1, col: 3, rowSpan: 2 },
      { label: 'Tab · 手动圈选补发', row: 2, col: 1, colSpan: 2 }
    ]
  },
  {
    key: 'report',
    step: '⑤',
    title: '执行报表',
    desc: '执行总览（今日/昨日/近7天/自定义 + 期次同实例页）+ 任务明细（同详情字段，可看客户发送）。',
    route: '/intelligent-sop/report',
    layout: 'report',
    zones: [
      { label: 'Tab · 执行总览 / 任务明细', row: 1, col: 1, colSpan: 3 },
      { label: '指标卡 · 日期快捷筛选', row: 2, col: 1, colSpan: 2 },
      { label: '任务表 · 客户发送情况', row: 2, col: 3, rowSpan: 2 }
    ]
  }
]

export const SOP_FLOW_NODES = [
  { key: 'materials', label: '素材库', hint: '维护图文', route: '/intelligent-sop/materials' },
  {
    key: 'template',
    label: '触达内容配置',
    hint: '模板+实例启停',
    route: '/intelligent-sop/sop'
  },
  {
    key: 'draft',
    label: 'SOP实例',
    hint: '启停管理',
    route: '/intelligent-sop/sop?tab=instances'
  },
  { key: 'send', label: '发送消息任务', hint: '经理签发', route: '/intelligent-sop/execution' },
  { key: 'report', label: '执行报表', hint: '总览+任务明细', route: '/intelligent-sop/report' }
] as const
