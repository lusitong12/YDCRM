/** CRM 全局右下角弹窗提醒（运行中示意） */

export type CrmRuntimeNotifyKind = 'material_change' | 'content_audit'

export interface CrmRuntimeNotifyItem {
  id: string
  kind: CrmRuntimeNotifyKind
  /** 如 10:08 */
  timeLabel: string
  /** 如 素材变更通知 / 内容审核通知 */
  title: string
  /** 主文案 */
  body: string
  /** 附加行，如 任务名：xxx */
  metaLines: string[]
  /** 查看详情跳转 */
  detailPath?: string
  createdAt: number
}

export const CRM_RUNTIME_NOTIFY_KIND_TITLE: Record<CrmRuntimeNotifyKind, string> = {
  material_change: '素材变更通知',
  content_audit: '内容审核通知'
}
