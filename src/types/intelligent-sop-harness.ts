/**
 * 消息触达 · 素材库 × AI 中台（Harness）对接
 * 说明：本文件承载「对话式生产素材」的原型数据模型，仅用于原型演示，
 *      实际落地以后端接口契约为准（见需求文档「与 AI 中台对接」章节）。
 */

/** Harness 仅处理文本话术与图片两类素材 */
export type HarnessMaterialKind = 'text' | 'image'

/** 权限单钥匙双判定：中台生成判定结果 */
export type HarnessPermissionVerdict = 'pass' | 'reject'

/** 一次对话轮次 */
export interface HarnessChatTurn {
  id: string
  role: 'user' | 'assistant'
  /** 用户输入或中台回复文本 */
  text: string
  /** 轮次时间（原型固定值） */
  at: string
  /** assistant 轮次可能带出的候选结果（未确认前只读） */
  candidates?: HarnessCandidate[]
}

/** 中台生成的候选结果（文本正文 或 已落 CRM 存储的图片 URL） */
export interface HarnessCandidate {
  id: string
  kind: HarnessMaterialKind
  /** text=正文；image=CRM 对象存储返回的图片 URL（方案 C） */
  content: string
  /** 图片候选：是否已带 AIGC 标识 */
  aigcLabeled?: boolean
}

/**
 * 草稿会话：按「悠哉 ID（userId）」在中台服务端隔离存储
 * 关掉对话框再回来仍可恢复；换机器登录同一账号同样可恢复。
 */
export interface HarnessDraftSession {
  /** 中台侧会话 id */
  draftSessionId: string
  /** 悠哉 ID（我方唯一交付的员工标识） */
  userId: string
  userName: string
  /** 当前会话处理的素材类型 */
  kind: HarnessMaterialKind
  /** 会话标题（原型演示用） */
  title: string
  /** 是否从服务端恢复的历史会话 */
  restored: boolean
  /** 会话内消息（保留全部轮次） */
  turns: HarnessChatTurn[]
  /** 最近一次保存时间 */
  updatedAt: string
}

/** 一次「确认回填」请求（中台 → CRM），仅这 5 个字段 */
export interface HarnessCallbackPayload {
  /** 幂等唯一键：中台生成，全局唯一且不可复用 */
  callbackId: string
  kind: HarnessMaterialKind
  /** text=正文 / image=CRM 存储 URL，严禁 base64 或中台侧临时地址 */
  content: string
  /** 触发本次生成的员工，悠哉 ID */
  operatorUserId: string
  /** 会话 id，用于回溯「这段内容来自哪次对话」 */
  draftSessionId: string
}

/** CRM 回调结果语义：DUPLICATE 属于成功语义，中台不应重试 */
export type HarnessCallbackCode =
  | 'SUCCESS'
  | 'DUPLICATE'
  | 'MODEL_TIMEOUT'
  | 'CONTENT_REJECTED'
  | 'IMAGE_GEN_FAILED'
  | 'DEPT_NO_PERMISSION'

export interface HarnessCallbackResult {
  code: HarnessCallbackCode
  /** 「AI 回填待确认单」id：回调先建单预填，用户保存后才真正入库 */
  pendingId?: string
  /** 该回填单已保存入库时返回对应素材 id（重复回调命中幂等时可用它对齐） */
  materialId?: string
  message: string
}

/**
 * AI 回填待确认单
 * 回调只写入本表（pending），由前端拉起来预填「新增素材表单」；
 * 用户在表单里点「保存到素材库」后才落素材表，此时标记 consumed。
 */
export interface HarnessPendingFill {
  id: string
  /** 幂等唯一键，唯一索引落在这张表上 */
  callbackId: string
  kind: HarnessMaterialKind
  /** 中台回填内容：文本正文 或 CRM 对象存储图片 URL */
  content: string
  operatorUserId: string
  draftSessionId: string
  /** pending=待人工确认；consumed=已确认并入库；discarded=人工丢弃 */
  status: 'pending' | 'consumed' | 'discarded'
  /** consumed 后关联的素材 id */
  materialId?: string
  createdAt: string
  /** 来源标签，列表上以「AI 来源」标识 */
  source: 'ai-harness'
}

/** 对接模块 · 回调日志（开发联调用） */
export interface HarnessCallbackLogRow {
  id: string
  /** 中台生成的幂等唯一键 */
  callbackId: string
  kind: HarnessMaterialKind
  /** 处理结果：成功入库 / 重复回调（命中幂等） / 失败 */
  action: 'created' | 'duplicated' | 'failed'
  code: HarnessCallbackCode
  /** 落库后的素材 id（首次创建或幂等命中返回） */
  materialId?: string
  operatorUserId: string
  draftSessionId: string
  at: string
  note?: string
}

/** Skill 两层结构 */
export interface HarnessSkillItem {
  id: string
  /** platform=平台合规层（CRM 出，强制后置生效，不可被覆盖），personal=个人层 */
  layer: 'platform' | 'personal'
  name: string
  desc: string
  /** 归属：平台层固定「平台」；个人层为具体员工 */
  owner: string
  /** 是否可由中台侧改写 */
  overridable: boolean
  /** 生效方式 */
  effect: '强制后置' | '服务端按 userId 存储'
}
