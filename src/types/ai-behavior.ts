/** AI 行为捕捉 */

export type BehaviorStatus = 'enabled' | 'disabled'

/** 数据源 */
export type BehaviorDataSource = 'wecom_private' | 'wecom_group' | 'live_room'

/** 捕捉类型 */
export type CaptureType = 'semantic' | 'keyword'

/** 行为配置来源（列表「行为类型」） */
export type BehaviorOrigin = 'preset' | 'custom' | 'keyword'

/** 日志内容来源前缀 */
export type LogContentPrefix = 'private' | 'group' | 'live_xiaoe' | 'live_huoshan'

export interface AiBehaviorItem {
  id: number
  /** 行为动作，≤10 */
  action: string
  /** 数据源（可多选） */
  dataSources: BehaviorDataSource[]
  /** 部门（私聊/群聊必填；直播间不选） */
  deptIds: string[]
  deptNames: string[]
  captureType: CaptureType
  /** 预设 / 自定义 / 关键词 */
  behaviorOrigin: BehaviorOrigin
  /** 预设行为编码（仅 preset） */
  presetCode?: string
  /** 语义定义，≤5000 */
  semanticDef: string
  /** 关键词列表，≤50，展示用 | 分隔 */
  keywords: string[]
  status: BehaviorStatus
  /** 被引用不可删 */
  referenced: boolean
  createTime: string
  updateBy: string
  updateTime: string
}

export interface CaptureSetting {
  /** 区间截取（分钟），≤10000 */
  intervalMinutes: number
  /** 上追对话条数，≤1000 */
  lookbackCount: number
}

export interface AiBehaviorLogItem {
  id: number
  customerName: string
  /** 脱敏手机号 */
  phoneMasked: string
  nickname: string
  remarkName: string
  captureTime: string
  captureType: CaptureType
  action: string
  /** 行为定义展示文案 */
  behaviorDef: string
  /** 捕捉内容全文 */
  captureContent: string
  /** 命中关键词（关键词类型） */
  hitKeywords: string[]
  contentPrefix: LogContentPrefix
  /** 群名（群聊前缀） */
  groupName?: string
  salesOwner: string
}

export interface PageResult<T> {
  list: T[]
  total: number
}

export const DATA_SOURCE_LABEL: Record<BehaviorDataSource, string> = {
  wecom_private: '企微私聊',
  wecom_group: '企微群聊',
  live_room: '直播间'
}

export const CAPTURE_TYPE_LABEL: Record<CaptureType, string> = {
  semantic: '语义',
  keyword: '关键词'
}

export const BEHAVIOR_ORIGIN_LABEL: Record<BehaviorOrigin, string> = {
  preset: '预设行为',
  custom: '自定义行为',
  keyword: '关键词行为'
}

export function isPresetBehavior(item: Pick<AiBehaviorItem, 'behaviorOrigin'>) {
  return item.behaviorOrigin === 'preset'
}

export const LOG_PREFIX_LABEL: Record<LogContentPrefix, string> = {
  private: '私聊',
  group: '群聊',
  live_xiaoe: '直播评论(小鹅通)',
  live_huoshan: '直播评论(火山)'
}

export function formatDataSources(sources: BehaviorDataSource[]) {
  return sources.map((s) => DATA_SOURCE_LABEL[s]).join('|')
}

export function formatKeywords(keywords: string[]) {
  return keywords.join('|')
}

export function formatBehaviorDef(
  item: Pick<AiBehaviorItem, 'captureType' | 'semanticDef' | 'keywords'>
) {
  if (item.captureType === 'semantic') return item.semanticDef || '-'
  return formatKeywords(item.keywords) || '-'
}

/** 是否需要选择部门（含私聊或群聊） */
export function needDept(sources: BehaviorDataSource[]) {
  return sources.some((s) => s === 'wecom_private' || s === 'wecom_group')
}
