import type {
  SopDayContentReviewDefault,
  SopTaskContentReviewMode,
  SopTemplateDay,
  SopTemplateTask
} from '@/types/intelligent-sop'

export const SOP_DAY_CONTENT_REVIEW_OPTIONS: {
  value: SopDayContentReviewDefault
  label: string
}[] = [
  { value: 'required', label: '需要审核' },
  { value: 'not_required', label: '无需审核' }
]

export const SOP_TASK_CONTENT_REVIEW_OPTIONS: {
  value: SopTaskContentReviewMode
  label: string
}[] = [
  { value: 'follow_day', label: '跟随本日' },
  { value: 'required', label: '需要审核' },
  { value: 'not_required', label: '无需审核' }
]

export const SOP_DAY_CONTENT_REVIEW_LABEL: Record<SopDayContentReviewDefault, string> = {
  required: '需要审核',
  not_required: '无需审核'
}

export function defaultDayContentReview(): SopDayContentReviewDefault {
  return 'required'
}

export function defaultTaskContentReviewMode(): SopTaskContentReviewMode {
  return 'follow_day'
}

export function normalizeDayContentReview(
  value?: SopDayContentReviewDefault | null
): SopDayContentReviewDefault {
  return value === 'not_required' ? 'not_required' : 'required'
}

export function normalizeTaskContentReviewMode(
  value?: SopTaskContentReviewMode | null
): SopTaskContentReviewMode {
  if (value === 'required' || value === 'not_required') return value
  return 'follow_day'
}

/** 按引用素材「是否审核」判断子任务是否需人工审核（任一需审则整任务需审） */
/**
 * 任务内任一素材需审核 → 整任务需审核（含「需审 + 无需审」混排）。
 * 全部无需审或无素材 → 不进待审核列表，可直接发送。
 */
export function resolveTaskNeedsReviewByMaterials(
  task: Pick<SopTemplateTask, 'contents'> | undefined
): boolean {
  const list = (task?.contents ?? []).filter((c) => !c.deleted)
  if (!list.length) return false
  if (list.some((c) => c.needReviewBeforeSend !== undefined)) {
    return list.some((c) => Boolean(c.needReviewBeforeSend))
  }
  return false
}

/**
 * 解析子任务最终是否需要人工审核（以引用素材「是否审核」为准）。
 * day / contentReviewMode 参数保留兼容旧调用，已不再参与判定。
 */
export function resolveTaskNeedsContentReview(
  _day: Pick<SopTemplateDay, 'contentReviewDefault'> | undefined,
  task: Pick<SopTemplateTask, 'contentReviewMode' | 'contents'> | undefined
): boolean {
  return resolveTaskNeedsReviewByMaterials(task)
}
