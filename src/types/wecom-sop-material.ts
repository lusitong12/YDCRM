/** 企微侧 · SOP 素材变更提醒（示意） */

export type SopMaterialNotifyStatus = 'pending' | 'viewed'

export interface WecomSopMaterialChangeItem {
  /** 受影响任务名 */
  taskName: string
  /** 变更素材标题 */
  materialTitle: string
  /** 素材类型文案 */
  materialKindLabel: string
}

export interface WecomSopMaterialNotifyCard {
  id: string
  /** SOP 模板名称 */
  sopName: string
  /** 提醒人展示名（角色或人员） */
  remindTo: string
  /** 变更明细 */
  changes: WecomSopMaterialChangeItem[]
  status: SopMaterialNotifyStatus
  pushTime: string
}

export interface WecomSopMaterialNotifyRecord {
  id: number
  sopName: string
  remindTo: string
  taskNames: string
  materialTitles: string
  pushTime: string
  status: 'sent' | 'viewed'
}

export const SOP_MATERIAL_CARD_STATUS_LABEL: Record<SopMaterialNotifyStatus, string> = {
  pending: '查看SOP',
  viewed: '已查看'
}

export const SOP_MATERIAL_RECORD_STATUS_LABEL: Record<'sent' | 'viewed', string> = {
  sent: '已推送',
  viewed: '已查看'
}

/** 卡片正文（示意文案规则） */
export function formatSopMaterialCardBody(card: WecomSopMaterialNotifyCard) {
  const total = card.changes.length
  const show = card.changes.slice(0, 5)
  const list = show
    .map((c) => `「${c.taskName}」· 素材「${c.materialTitle}」（${c.materialKindLabel}）`)
    .join('；')
  const more = total > 5 ? `等共${total}处` : ''
  return `【系统提醒】SOP「${card.sopName}」引用素材在素材库有更新提示（素材库变更不会自动同步模板）。\n相关任务：${list}${more}。\n请在 SOP 模板中手动「替换」素材后再发布。`
}

/** SOP 消息触达内容审核提醒（企微卡片） */
export type SopContentAuditStatus = 'pending' | 'done'

export interface WecomSopContentAuditCard {
  id: string
  sopName: string
  taskName: string
  /** 执行人 / 销售 */
  executorName: string
  /** 审核人（提醒对象） */
  auditorName: string
  /** 计划发送时间 */
  planSendAt: string
  status: SopContentAuditStatus
  pushTime: string
}

export interface WecomSopContentAuditRecord {
  id: number
  sopName: string
  taskName: string
  auditorName: string
  pushTime: string
  status: 'sent' | 'done'
}

export const SOP_CONTENT_AUDIT_CARD_STATUS_LABEL: Record<SopContentAuditStatus, string> = {
  pending: '去审核',
  done: '已处理'
}

export const SOP_CONTENT_AUDIT_RECORD_STATUS_LABEL: Record<'sent' | 'done', string> = {
  sent: '已推送',
  done: '已处理'
}

export function formatSopContentAuditCardBody(card: WecomSopContentAuditCard) {
  return `【系统提醒】SOP「${card.sopName}」任务「${card.taskName}」待审核发送内容。\n执行人：${card.executorName}；计划发送：${card.planSendAt}。\n请尽快完成内容审核，避免延误触达。`
}
