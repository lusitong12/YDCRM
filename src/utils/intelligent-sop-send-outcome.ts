import type { SopTaskRunStatus } from '@/types/intelligent-sop'

export type SopSendOutcome =
  | 'unsent'
  | 'sending'
  | 'partial'
  | 'all_success'
  | 'failed'
  | 'expired'
  | 'cancelled'

export const SOP_SEND_OUTCOME_LABEL: Record<SopSendOutcome, string> = {
  unsent: '未发送',
  sending: '发送中',
  partial: '部分成功',
  all_success: '全部成功',
  failed: '已失败',
  expired: '已失效',
  cancelled: '已取消'
}

/**
 * 列表筛选项：去掉「全部成功」（列表已完成统一展示「已发送」，仅凭筛选不能反推明细）。
 */
export const SOP_LIST_SEND_OUTCOME_LABEL: Record<
  Exclude<SopSendOutcome, 'all_success'>,
  string
> = {
  unsent: '未发送',
  sending: '发送中',
  partial: '部分成功',
  failed: '已失败',
  expired: '已失效',
  cancelled: '已取消'
}

/** 列表展示：全部成功归并显示为「已发送」 */
export function sopSendOutcomeListLabel(row: Parameters<typeof sopSendOutcome>[0]) {
  const outcome = sopSendOutcome(row)
  return outcome === 'all_success' ? '已发送' : SOP_SEND_OUTCOME_LABEL[outcome]
}

export type SopListSendOutcome = Exclude<SopSendOutcome, 'all_success'>

/** 列表「发送状态」筛选：按展示文案比较（全部成功归并为「已发送」，不会被任一筛选项命中） */
export function sopSendOutcomeMatchesListFilter(
  row: Parameters<typeof sopSendOutcome>[0],
  filter: SopListSendOutcome
) {
  return sopSendOutcomeListLabel(row) === SOP_LIST_SEND_OUTCOME_LABEL[filter]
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

/**
 * 子任务发送状态（规则说明）：
 * 1）已取消：发送任务被取消；
 * 2）未发送：从未发送过，且名单内无客户失效；
 * 3）发送中：已开始发送，但仍存在待发送；
 * 4）部分成功：全部执行完毕，存在发送失败或客户失效；
 * 5）全部成功：全部执行完毕且全部发送成功（列表统一展示「已发送」）；
 * 6）已失败：全部执行完毕且全部失败；
 * 7）已失效：名单内客户全部在发送前失效（不发送）。
 *
 * 目标客户数（生成时圈定）= 成功 + 失败 + 待发送 + 已失效，四态互斥。
 */
export function sopSendOutcome(row: {
  status: SopTaskRunStatus
  successCount: number
  failCount: number
  /** 已失效客户数 */
  expiredCount?: number
  /** 目标客户数（用于判断是否「全部执行完毕」） */
  targetTotal?: number
  executedAt?: string
  endedAt?: string
}): SopSendOutcome {
  if (row.status === 'cancelled') return 'cancelled'
  const executed = row.executedAt ?? row.endedAt
  const done = Boolean(executed && executed !== '—')
  const success = row.successCount || 0
  const fail = row.failCount || 0
  const expired = row.expiredCount || 0
  const settled = success + fail
  const total = typeof row.targetTotal === 'number' ? row.targetTotal : settled + expired
  const handled = settled + expired
  // 名单内客户全部失效、从未发出任何一条
  if (expired > 0 && settled === 0 && handled >= total) return 'expired'
  if (!done || row.status === 'pending') {
    // 从未发出
    if (handled === 0) return 'unsent'
    // 已开始发送（含部分失效）但仍存在待发送
    if (handled < total) return 'sending'
    // 已全部处理但未标记完成：按处理结果定性
    if (fail === 0 && expired === 0) return 'all_success'
    if (success === 0 && fail === 0) return 'expired'
    if (success === 0) return 'failed'
    return 'partial'
  }
  if (success > 0 && (fail > 0 || expired > 0)) return 'partial'
  if (fail > 0 && success === 0) return 'failed'
  if (success > 0) return 'all_success'
  if (expired > 0) return 'expired'
  return 'unsent'
}

export function sopSendOutcomeLabel(row: {
  status: SopTaskRunStatus
  successCount: number
  failCount: number
  expiredCount?: number
  targetTotal?: number
  executedAt?: string
  endedAt?: string
}) {
  return SOP_SEND_OUTCOME_LABEL[sopSendOutcome(row)]
}

/**
 * 待审核发送列表：未整单审核完成前不按已发送统计，避免出现「待审核 + 部分发送」。
 * 例外：名单内客户已全部失效时不发送，直接呈现「已失效」。
 */
export function sopSendOutcomeForReviewList(
  row: Parameters<typeof sopReviewListStatus>[0] & Parameters<typeof sopSendOutcome>[0]
) {
  const outcome = sopSendOutcome(row)
  if (outcome === 'expired') return 'expired' as const
  const review = sopReviewListStatus(row)
  if (review === 'pending') return 'unsent' as const
  if (review === 'cancelled') return 'cancelled' as const
  return outcome
}

export function sopSendOutcomeLabelForReviewList(
  row: Parameters<typeof sopSendOutcomeForReviewList>[0]
) {
  return SOP_SEND_OUTCOME_LABEL[sopSendOutcomeForReviewList(row)]
}

/** 待审核发送列表展示文案：全部成功归并显示为「已发送」 */
export function sopSendOutcomeListLabelForReviewList(
  row: Parameters<typeof sopSendOutcomeForReviewList>[0]
) {
  const outcome = sopSendOutcomeForReviewList(row)
  return outcome === 'all_success' ? '已发送' : SOP_SEND_OUTCOME_LABEL[outcome]
}

/** 待审核发送列表「发送状态」筛选：按展示文案比较 */
export function sopSendOutcomeMatchesListFilterForReviewList(
  row: Parameters<typeof sopSendOutcomeForReviewList>[0],
  filter: SopListSendOutcome
) {
  return sopSendOutcomeListLabelForReviewList(row) === SOP_LIST_SEND_OUTCOME_LABEL[filter]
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

/**
 * 是否逾期：超过计划发送时间且未按时完成。
 * - 已取消不计逾期；
 * - 有实际执行：实际执行时间 > 计划发送时间 → 逾期；
 * - 无实际执行（含待审核、已审核未发送）：当前时间 > 计划发送时间 → 逾期；
 *   待审核按未执行判断。
 */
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
