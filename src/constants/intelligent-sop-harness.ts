/**
 * 素材库 × AI 中台（Harness）对接 · 常量
 * 原型演示用；真正落地时员工身份由登录态透传（悠哉 ID）。
 */

import type { HarnessMaterialKind } from '@/types/intelligent-sop-harness'

/** 当前员工：悠哉 ID + 姓名（我方唯一交付给中台的员工标识） */
export const HARNESS_MOCK_USER = {
  userId: 'YZ100238',
  userName: '李敏'
} as const

/** 中台侧幂等唯一键格式示例（由中台生成，全局唯一且不可复用） */
export const HARNESS_CALLBACK_ID_SAMPLE = 'cb_20261217_000318'

/* ------------------------------------------------------------------ *
 * 一、端到端对接流程（两段确认 · 先预填后入库）
 * ------------------------------------------------------------------ */

export interface HarnessFlowStep {
  key: string
  /** 该步骤的负责方：员工 / 中台 / CRM */
  owner: 'user' | 'harness' | 'crm'
  ownerLabel: string
  title: string
  desc: string
  tag?: string
}

export const HARNESS_FLOW_STEPS: HarnessFlowStep[] = [
  {
    key: 's1',
    owner: 'user',
    ownerLabel: '员工',
    title: '发起生成',
    desc: '在素材库进入 AI 工作台，选文本/图片，描述需求。',
    tag: '仅文本、图片走中台'
  },
  {
    key: 's2',
    owner: 'harness',
    ownerLabel: '中台',
    title: '对话式产出',
    desc: '中台按「平台合规层 + 个人 Skill 层」生成，可多轮调整；每次发送都写中台服务端。',
    tag: '草稿按悠哉 ID 隔离'
  },
  {
    key: 's3',
    owner: 'user',
    ownerLabel: '员工',
    title: '第一段确认',
    desc: '在中台对话框里确认最终内容；关闭对话框再进来内容仍在。',
    tag: '确认内容'
  },
  {
    key: 's4',
    owner: 'harness',
    ownerLabel: '中台',
    title: '图片先落 CRM 存储',
    desc: '若为图片：中台先生成，调 CRM 上传接口以二进制落 CRM 对象存储，回调只带 CRM 自有 URL。',
    tag: '方案 C · 不走字节流回填'
  },
  {
    key: 's5',
    owner: 'harness',
    ownerLabel: '中台',
    title: '回调 CRM',
    desc: '仅带 callbackId / kind / content / operatorUserId / draftSessionId 五个字段。',
    tag: '幂等唯一键 cb_xxx'
  },
  {
    key: 's6',
    owner: 'crm',
    ownerLabel: 'CRM',
    title: '建待确认单',
    desc: 'CRM 校验幂等键；未处理过则建「AI 回填待确认单」，此时不落素材表。',
    tag: '不落库'
  },
  {
    key: 's7',
    owner: 'user',
    ownerLabel: '员工',
    title: '第二段确认',
    desc: 'CRM 拉起到「新增素材」表单并预填内容；标题、分组、适用部门、是否审核由人力补齐。',
    tag: '预填表单'
  },
  {
    key: 's8',
    owner: 'crm',
    ownerLabel: 'CRM',
    title: '人工复核入库',
    desc: '员工核对无误后点保存，素材这时才真正入库，并标记来源「AI 回填」。',
    tag: '保存才入库'
  }
]

/* ------------------------------------------------------------------ *
 * 二、回调载荷范围
 * ------------------------------------------------------------------ */

export interface HarnessFieldRow {
  field: string
  desc: string
}

/** 中台 → CRM 回填载荷：只接受这 5 个字段 */
export const HARNESS_PAYLOAD_ACCEPT: HarnessFieldRow[] = [
  { field: 'callbackId', desc: '幂等唯一键，中台生成、全局唯一且不可复用' },
  { field: 'kind', desc: '素材类型，仅 text / image' },
  { field: 'content', desc: 'text=正文文本；image=CRM 对象存储返回的图片 URL（严禁 base64）' },
  { field: 'operatorUserId', desc: '触发本次生成的员工悠哉 ID，用于权限判定与归属' },
  { field: 'draftSessionId', desc: '中台会话 id，用于回溯「这段内容来自哪次对话」' }
]

/** 由 CRM 自行生成：不接受中台传值 */
export const HARNESS_PAYLOAD_REJECT: HarnessFieldRow[] = [
  { field: 'id / materialId', desc: '素材主键由 CRM 生成，不接受中台指定' },
  { field: 'status', desc: '启用/禁用由 CRM 侧规则决定' },
  {
    field: 'updatedAt / updatedBy / updatedDept',
    desc: '更新时间与更新人（部门）由 CRM 按操作人写入'
  },
  { field: 'deptIds（适用部门）', desc: '适用部门是权限核心，必须由人工在 CRM 侧确认后填写' },
  { field: 'groupId（所属分组）', desc: '分组为 CRM 素材库概念，中台不感知' },
  { field: 'needReviewBeforeSend', desc: '是否审核由 CRM 侧规则决定，不接受中台传值' }
]

/* ------------------------------------------------------------------ *
 * 三、处理逻辑（对话框内容保留 / 幂等 / 失败重试）
 * ------------------------------------------------------------------ */

export interface HarnessLogicRow {
  scene: string
  rule: string
}

export const HARNESS_LOGIC_ROWS: HarnessLogicRow[] = [
  {
    scene: '对话框内容保留',
    rule: '每轮对话（含失败轮次）都即时写入中台服务端，按悠哉 ID 隔离；关闭对话框不清空，重进或换机器登录同一账号均可恢复；草稿不写 CRM 素材表。'
  },
  {
    scene: '回填不落库',
    rule: '回调先建「AI 回填待确认单」（pending），由前端拉起到新增素材表单预填；用户点保存才写素材表，此时才把候选单置为 consumed。用户丢弃则置为 discarded，永不入库。'
  },
  {
    scene: '幂等唯一键',
    rule: 'callbackId 由中台生成；CRM 在待确认单表对 callbackId 建唯一索引，落单与写幂等记录同一事务。重复回调直接返回 DUPLICATE + 原单号，不重复建单。'
  },
  {
    scene: '权限单钥匙双判定',
    rule: '中台用悠哉 ID 判「能否生成」（无权限直接拦在对话框前）；CRM 在落库时用同一悠哉 ID 再跑一次「适用部门」编辑权判定，两道判定口径一致。'
  },
  {
    scene: '失败与重试',
    rule: 'MODEL_TIMEOUT / IMAGE_GEN_FAILED 等失败仅在对话框内提示可重试，草稿保留、幂等键不变；CONTENT_REJECTED 提示改写后重试；DEPT_NO_PERMISSION 提示无权限。'
  },
  {
    scene: '素材标题与分组',
    rule: '中台不回填标题与分组（回填载荷里没有这两个字段），由员工在预填表单里补充；避免中台猜测业务分类导致素材乱放。'
  }
]

/* ------------------------------------------------------------------ *
 * 四、错误码与重试口径
 * ------------------------------------------------------------------ */

export interface HarnessErrorRow {
  code: string
  retryable: boolean
  desc: string
}

export const HARNESS_ERROR_ROWS: HarnessErrorRow[] = [
  {
    code: 'SUCCESS',
    retryable: false,
    desc: '已建待确认单，等待人工确认；CRM 侧不受理时返回此码即为受理成功'
  },
  { code: 'DUPLICATE', retryable: false, desc: '命中幂等键，属成功语义；中台应视为成功并停止重试' },
  {
    code: 'MODEL_TIMEOUT',
    retryable: true,
    desc: '模型超时，对话框内提示重试，草稿与幂等键保持不变'
  },
  { code: 'CONTENT_REJECTED', retryable: true, desc: '内容命中合规拦截，提示改写后再试' },
  { code: 'IMAGE_GEN_FAILED', retryable: true, desc: '出图失败，对话框内提示重试' },
  { code: 'DEPT_NO_PERMISSION', retryable: false, desc: '该员工对目标适用部门无编辑权，提示无权限' }
]

/* ------------------------------------------------------------------ *
 * 五、Skill 两层结构
 * ------------------------------------------------------------------ */

export interface HarnessSkillLayerRow {
  layer: string
  owner: string
  overridable: string
  effect: string
  desc: string
}

export const HARNESS_SKILL_LAYER_ROWS: HarnessSkillLayerRow[] = [
  {
    layer: '平台合规层',
    owner: '平台（CRM 侧产出）',
    overridable: '不可覆盖',
    effect: '强制后置',
    desc: '投资者适当性与风险提示、AIGC 内容标识、敏感词与违禁表述；由 CRM 出规则，中台不得改写、不得去除。'
  },
  {
    layer: '个人层',
    owner: '员工本人',
    overridable: '可覆盖',
    effect: '服务端按悠哉 ID 存储',
    desc: '写作调性、常用话术、惯用参考图风格；随人走，换机器登录同一账号可恢复，只对本人生效。'
  }
]

/* ------------------------------------------------------------------ *
 * 六、待沟通确认（含我方诉求与建议做法）
 * ------------------------------------------------------------------ */

export interface HarnessTodoItem {
  key: string
  title: string
  question: string
  requirement: string
  proposal: string
}

export const HARNESS_TODO_ITEMS: HarnessTodoItem[] = [
  {
    key: 'Q1',
    title: '草稿内容怎么存？',
    question: '中台对话框的草稿（含未确认的多轮对话）存在哪、按什么维度隔离、保留多久？',
    requirement:
      '草稿必须能在关闭对话框后恢复，并且换机器登录同一账号也能恢复；CRM 侧不承担草稿存储，也不希望草稿混进素材库。',
    proposal:
      '由中台服务端按「悠哉 ID」隔离存储，我方只提供悠哉 ID；中台自建「悠哉 ID ↔ 中台 user id」映射表。建议草稿保留 30 天，到期清理；CRM 不落草稿。'
  },
  {
    key: 'Q2',
    title: '图片怎么存储？',
    question: '生成的图片是走字节流回填，还是先落存储再给地址？存在谁那里？',
    requirement: '图片必须存在 CRM 侧，不能依赖中台临时地址；同时要省流量、省带宽。',
    proposal:
      '采用方案 C：中台出图后先用二进制 multipart 调 CRM 上传接口，落 CRM 对象存储并拿到 CRM 自有 URL；回调只带该 URL，不走 base64、不带字节流回填。CRM 侧需新增上传接口（本项目目前只有内存临时地址，无上传接口）。'
  },
  {
    key: 'Q3',
    title: 'Skill 怎么存？',
    question:
      '平台合规规则与员工个人写作偏好（调性、常用话术、惯用参考图风格）分别存在哪、谁能改？',
    requirement:
      '平台合规规则必须由 CRM 出且强制生效，员工个人偏好不该被合规层覆盖、也不该互相串。',
    proposal:
      '分两层：平台合规层由 CRM 产出、强制后置生效、中台不可覆盖；个人层由中台按悠哉 ID 存储、随人走（换机器可恢复）。个人层只允许本人维护，中台不对其他员工生效。'
  },
  {
    key: 'Q4',
    title: '员工权限需不需要传员工 id？',
    question: '中台判断「这个人能不能改这个部门的素材」时，是否需要 CRM 传员工 id 或部门权限？',
    requirement:
      '权限必须准，不能让低权限员工改到高适用部门的素材；同时不希望把整棵组织树来回同步增加维护成本。',
    proposal:
      '只传一个悠哉 ID，不传组织树。判定分两道、用同一把钥匙：中台侧先用悠哉 ID 判「能否生成」（拦在对话框前）；CRM 侧在落库时用同一悠哉 ID 再跑一次「适用部门编辑权」判定（复用现有 canEditMaterialByOwnerDepts）。两道口径必须一致，任一不过都不得入库。'
  },
  {
    key: 'Q5',
    title: '回填载荷范围能不能锁死？',
    question: '中台回填时是否会带多余字段（如适用部门、是否审核、分组）？',
    requirement: '素材的适用部门、是否审核、分组、状态是 CRM 的业务与权限核心，不能由中台决定。',
    proposal:
      '回填载荷只允许 5 个字段：callbackId / kind / content / operatorUserId / draftSessionId；其余 id、status、updatedAt、updatedBy、updatedDept、deptIds、groupId、needReviewBeforeSend 一律不接受中台传值。素材标题也不回填，由员工在预填表单补充。'
  },
  {
    key: 'Q6',
    title: '重复回调与失败重试怎么约定？',
    question: '中台是否会重试？重试时如何避免素材重复？失败怎么提示员工？',
    requirement: '网络抖动或超时重发不能产生重复素材；真失败要让员工能一键重试且不丢草稿。',
    proposal:
      '中台生成 callbackId 保证同一次确认只有一个键；CRM 用唯一索引 + 同事务写入保证幂等，重复回调返回 DUPLICATE（属成功语义，中台不应再重试）。MODEL_TIMEOUT / CONTENT_REJECTED / IMAGE_GEN_FAILED 仅在对话框内提示重试，草稿与幂等键保持不变。'
  }
]

/** 「问问小源」对话抽屉：开场引导话题（按素材类型分组） */
export const HARNESS_CHAT_TOPICS: Record<HarnessMaterialKind, string[]> = {
  text: [
    '客户买在高点被套，写一段安抚的话',
    '开盘前提醒：今天有 2 只新股申购',
    '把这段专业话术改得更口语、更适合微信发',
    '写一条收盘复盘，结尾带行动号召'
  ],
  image: [
    '深色底 + 金色主色，突出今晚 20:00 直播',
    '做一张新股申购日历海报，文字要少',
    '把这张参考图的风格改成更简洁的商务风',
    '生成一张节日问候图，带公司 logo 位置'
  ]
}
