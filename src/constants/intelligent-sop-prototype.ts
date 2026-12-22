import type { SopProtoCard } from '@/types/intelligent-sop'

/**
 * 原型总览 · 主链路（与侧栏四菜单一致）
 * 素材库 → 触达内容配置 → 待审核发送 → 执行报表
 */
export const SOP_FLOW_NODES = [
  {
    key: 'materials',
    label: '素材库',
    hint: '五类素材·适用部门',
    route: '/intelligent-sop/materials'
  },
  {
    key: 'harness',
    label: 'AI 中台对接',
    hint: '对话式生成·确认后回填',
    route: '/intelligent-sop/harness'
  },
  {
    key: 'config',
    label: '触达内容配置',
    hint: '私聊SOP·发送设置',
    route: '/intelligent-sop/sop'
  },
  {
    key: 'review',
    label: '待审核发送',
    hint: '组主管审核·上级代审',
    route: '/intelligent-sop/review-send'
  },
  {
    key: 'report',
    label: '执行报表',
    hint: '总览·期次·任务',
    route: '/intelligent-sop/report'
  }
] as const

/** 方案总览页 · 各模块线框示意 */
export const SOP_PROTO_CARDS: SopProtoCard[] = [
  {
    key: 'materials',
    step: '①',
    title: '素材库',
    desc: '文本/图片/视频/文件/语音 + 动态文案；适用部门 ACL；引用进 SOP 后生成快照，改库不同步模板。',
    route: '/intelligent-sop/materials',
    layout: 'materials',
    zones: [
      { label: '分组树', row: 1, col: 1, rowSpan: 3 },
      { label: 'Tab · 文本/图/视频/文件/语音/动态文案', row: 1, col: 2, colSpan: 2 },
      { label: '列表 · 标题/适用部门/是否审核', row: 2, col: 2, colSpan: 2 },
      { label: '编辑 · 多图参考 + AI 改图填入', row: 3, col: 2, colSpan: 2 }
    ]
  },
  {
    key: 'harness',
    step: '① -A',
    title: 'AI 中台对接',
    desc: '素材库对话式生产：文本/图片走中台 Harness；草稿按悠哉 ID 存中台；确认后回调只带 5 个字段建待确认单，人工复核保存才入库。',
    route: '/intelligent-sop/harness',
    layout: 'materials',
    zones: [
      { label: '对接流程 · 两段确认', row: 1, col: 1, colSpan: 2 },
      { label: '回调载荷范围 · 只收 5 字段', row: 1, col: 3 },
      { label: '对话式工作台 · 草稿保留', row: 2, col: 1, colSpan: 2 },
      { label: '待确认回填单 · 复核才入库', row: 2, col: 3 }
    ]
  },
  {
    key: 'config',
    step: '②',
    title: '触达内容配置',
    desc: 'Tab：私聊 SOP 模板 / 发送设置。模板编排天数与子任务；引用素材快照；适用部门组织树；期次+课程范围。',
    route: '/intelligent-sop/sop',
    layout: 'scene',
    zones: [
      { label: '模板列表 · 启停/编排', row: 1, col: 1, colSpan: 2 },
      { label: '发送设置 · 间隔/时段', row: 1, col: 3 },
      { label: '编排 · 基本信息+天数任务', row: 2, col: 1, colSpan: 2 },
      { label: '子任务 · 引用素材(需审核标签)', row: 2, col: 3 }
    ]
  },
  {
    key: 'review',
    step: '③',
    title: '待审核发送',
    desc: '按「SOP模板+子任务+执行组」聚合；需审核才进列表；审核人=组主管、上级可代审；审核/查看发送内容（禁下载）；客户明细下钻。',
    route: '/intelligent-sop/review-send',
    layout: 'send',
    zones: [
      { label: '筛选 · 审核/发送/逾期/执行组', row: 1, col: 1, colSpan: 3 },
      { label: '聚合列表 · 执行组/审核人/更新人', row: 2, col: 1, colSpan: 2 },
      { label: '发送内容弹窗 · 多图AI/只读', row: 2, col: 3, rowSpan: 2 }
    ]
  },
  {
    key: 'report',
    step: '④',
    title: '执行报表',
    desc: '执行总览 / 期次维度（在期 SOP · 库存 SOP 两区域）/ 任务明细；查看发送内容禁下载；可导出。',
    route: '/intelligent-sop/report',
    layout: 'report',
    zones: [
      { label: 'Tab · 总览 / 期次维度 / 任务明细', row: 1, col: 1, colSpan: 3 },
      { label: '期次维度 · 在期 SOP / 库存 SOP', row: 2, col: 1, colSpan: 2 },
      { label: '任务明细 · 客户发送情况', row: 2, col: 3, rowSpan: 2 }
    ]
  }
]

/** 总览页 · 分层职责（产品对象） */
export const SOP_OVERVIEW_LAYER_ROWS = [
  {
    layer: '素材层',
    object: '素材库条目',
    stability: '可迭代',
    who: '运营',
    manager: '只读引用'
  },
  {
    layer: '配置层',
    object: '私聊 SOP 模板',
    stability: '相对稳定',
    who: '运营/管理员',
    manager: '不编排'
  },
  {
    layer: '执行层',
    object: '期次实例 + 子任务 run',
    stability: '按日变化',
    who: '系统生成',
    manager: '审核签发'
  },
  {
    layer: '复盘层',
    object: '执行报表',
    stability: '只读统计',
    who: '系统汇总',
    manager: '查看导出'
  }
] as const

/** 总览页 · 关键业务口径卡片 */
export const SOP_OVERVIEW_RULE_CARDS = [
  {
    title: '素材 ↔ SOP（快照）',
    items: [
      '模板引用素材时写入快照；改素材库不回写已引用 SOP',
      '模板内「替换」时可提示：同素材是否同步全部替换',
      '列表不再展示「当前有效引用 SOP」，删除不受引用拦截'
    ]
  },
  {
    title: '双时刻与审核',
    items: [
      '内容生成提醒：产出待审草稿并提醒角色',
      '计划发送时间：触达客户；建议生成 ≤ 发送',
      '素材/内容「需审核」才进待审核发送；无需审核可到点直发'
    ]
  },
  {
    title: '审核 / 发送 / 逾期',
    items: [
      '审核：待审核 / 已审核 / 无需审核 / 已取消',
      '发送：未发送 / 发送中 / 部分成功 / 全部成功（列表显示「已发送」）/ 已失败 / 已取消',
      '发送：待审核一律「未发送」；开始发送后按成功 / 失败笔数判定',
      '已失效：生成后、发送前 10 分钟冻结前不再满足圈选条件的客户，标记「已失效」不发送；目标数 = 成功 + 失败 + 待发送 + 已失效',
      '逾期：有实际执行且晚于计划发送 → 已逾期；无执行且当前已过计划发送 → 已逾期；已取消不计'
    ]
  },
  {
    title: '适用范围 · 归属 · 报表',
    items: [
      '模板范围：课程 / 期型 / 期次 + 组织树适用部门（可选员工性别）',
      '客户唯一归属：取全部进班记录中「进班时间最晚」的一期，不做到期优先兜底',
      '客户归属销售：取客户「当前归属」的销售，与客户在哪个期归属哪名销售无关',
      '名单动态复核：生成后名单进入动态复核期，每轮扫描重跑五关；到「发送前 10 分钟」冻结，冻结后不再改判',
      '动态期内客户不再满足条件（进新期次、期次状态变化、客户条件不满足、被拉黑 / 删好友等）→ 不移除，标记「已失效」不发送，并记录失效原因',
      '报表：执行总览 / 期次维度（在期 SOP · 库存 SOP 两区域）/ 任务明细',
      '适用部门按客户当前归属销售所属部门判定；报表可筛机构 / 执行组'
    ]
  }
] as const
