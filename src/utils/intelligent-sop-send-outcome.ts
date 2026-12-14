import type { SopTaskRunStatus } from '@/types/intelligent-sop'

export type SopSendOutcome = 'unsent' | 'sent' | 'partial' | 'failed' | 'cancelled'

export const SOP_SEND_OUTCOME_LABEL: Record<SopSendOutcome, string> = {
  unsent: '未发送',
  sent: '已发送',
  partial: '部分发送',
  failed: '已失败',
  cancelled: '已取消'
}

/** 待审核发送 / 任务明细 · 审核状态 */
export type SopReviewListStatus = 'pending' | 'reviewed' | 'not_required' | 'cancelled'

export const SOP_REVIEW_LIST_STATUS_LABEL: Record<SopReviewListStatus, string> = {
  pending: '待审核',
  reviewed: '已审核',
  not_required: '无需审核',
  cancelled: '已取消'
}

/** 待审核发送 / 任务明细：已取消 / 无需审核 / 已审核 / 待审核 */
export function sopReviewListStatus(row: {
  status: SopTaskRunStatus
  contentConfirmStatus?: string
}): SopReviewListStatus {
  if (row.status === 'cancelled') return 'cancelled'
  if (row.contentConfirmStatus === 'not_required') return 'not_required'
  if (row.contentConfirmStatus === 'confirmed' || row.contentConfirmStatus === 'skipped') {
    return 'reviewed'
  }
  return 'pending'
}

export function sopReviewListStatusLabel(row: Parameters<typeof sopReviewListStatus>[0]) {
  return SOP_REVIEW_LIST_STATUS_LABEL[sopReviewListStatus(row)]
}

/** 列表展示用执行状态（合并原状态 + 发送状态） */
export type SopExecDisplayStatus = 'pending' | 'running' | 'done'

export const SOP_EXEC_DISPLAY_STATUS_LABEL: Record<SopExecDisplayStatus, string> = {
  pending: '待执行',
  running: '执行中',
  done: '已完成'
}

export function sopExecDisplayStatus(row: {
  status: SopTaskRunStatus
  endedAt?: string
  executedAt?: string
}): SopExecDisplayStatus {
  const ended = row.executedAt ?? row.endedAt
  if ((ended && ended !== '—') || row.status === 'cancelled') return 'done'
  if (row.status === 'pending') return 'pending'
  return 'running'
}

export function sopExecDisplayStatusLabel(row: Parameters<typeof sopExecDisplayStatus>[0]) {
  return SOP_EXEC_DISPLAY_STATUS_LABEL[sopExecDisplayStatus(row)]
}

/** 子任务发送结果：未发出、已发出、部分成功、整批失败 */
export function sopSendOutcome(row: {
  status: SopTaskRunStatus
  successCount: number
  failCount: number
  executedAt?: string
  endedAt?: string
}): SopSendOutcome {
  const executed = row.executedAt ?? row.endedAt
  const done = Boolean(executed && executed !== '—')
  if (row.status === 'cancelled') return 'cancelled'
  if (!done || row.status === 'pending') return 'unsent'
  if (row.successCount > 0 && row.failCount > 0) return 'partial'
  if (row.failCount > 0 && row.successCount === 0) return 'failed'
  if (row.successCount > 0) return 'sent'
  return 'unsent'
}

export function sopSendOutcomeLabel(row: {
  status: SopTaskRunStatus
  successCount: number
  failCount: number
  executedAt?: string
  endedAt?: string
}) {
  return SOP_SEND_OUTCOME_LABEL[sopSendOutcome(row)]
}

/**
 * 待审核发送列表：未整单审核完成前不按已发送统计，避免出现「待审核 + 部分发送」。
 */
export function sopSendOutcomeForReviewList(
  row: Parameters<typeof sopReviewListStatus>[0] & Parameters<typeof sopSendOutcome>[0]
) {
  const review = sopReviewListStatus(row)
  if (review === 'pending') return 'unsent' as const
  if (review === 'cancelled') return 'cancelled' as const
  return sopSendOutcome(row)
}

export function sopSendOutcomeLabelForReviewList(
  row: Parameters<typeof sopSendOutcomeForReviewList>[0]
) {
  return SOP_SEND_OUTCOME_LABEL[sopSendOutcomeForReviewList(row)]
}

/** 是否逾期：超过计划发送时间且未按时完成（未发按当前时间，已发按实际执行时间） */
export type SopOverdueStatus = 'overdue' | 'not_overdue'

export const SOP_OVERDUE_STATUS_LABEL: Record<SopOverdueStatus, string> = {
  overdue: '已逾期',
  not_overdue: '未逾期'
}

function parseSopDateTime(value?: string): number | null {
  if (!value || value === '—') return null
  const normalized = value.includes('T') ? value : value.replace(' ', 'T')
  const ts = Date.parse(normalized)
  return Number.isNaN(ts) ? null : ts
}

export function sopIsOverdue(row: {
  scheduledAt: string
  status: SopTaskRunStatus
  executedAt?: string
  endedAt?: string
  /** 聚合行预计算：按子 run 判定后汇总，避免最早计划 vs 最晚执行误判 */
  isOverdue?: boolean
}): boolean {
  if (typeof row.isOverdue === 'boolean') return row.isOverdue
  const planTs = parseSopDateTime(row.scheduledAt)
  if (planTs == null) return false
  if (row.status === 'cancelled') return false
  const executedTs = parseSopDateTime(row.executedAt ?? row.endedAt)
  if (executedTs != null) return executedTs > planTs
  return Date.now() > planTs
}

/** 多期次聚合：任一子任务逾期则整行逾期 */
export function sopAnyRunOverdue(
  runs: Array<{
    scheduledAt: string
    status: SopTaskRunStatus
    executedAt?: string
    endedAt?: string
  }>
): boolean {
  return runs.some((run) => sopIsOverdue(run))
}

export function sopOverdueStatus(row: Parameters<typeof sopIsOverdue>[0]): SopOverdueStatus {
  return sopIsOverdue(row) ? 'overdue' : 'not_overdue'
}

export function sopOverdueStatusLabel(row: Parameters<typeof sopIsOverdue>[0]) {
  return SOP_OVERDUE_STATUS_LABEL[sopOverdueStatus(row)]
}
