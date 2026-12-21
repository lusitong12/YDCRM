import type { IntelliSopPlanInstance, SopReportRegion } from '@/types/intelligent-sop'
import { isTermCompleted } from '@/constants/intelligent-sop-term-calendar'

/**
 * 报表区域的**唯一推导入口**。
 *
 * 口径（改动前先读这三行，别再从期次状态另算一套）：
 * - 在期 SOP = 只圈「未完期」＝已开始且未结束的期次
 * - 库存 SOP = 只圈「已完期」期次，客户归属按最近一次进班判断
 * - 「未开始」期次两个区域都不进
 *
 * 优先用实例自带的 reportRegion（编排时已定），历史数据用期次完期状态兜底。
 */
export function derivePlanReportRegion(plan: IntelliSopPlanInstance): SopReportRegion {
  if (plan.reportRegion) return plan.reportRegion
  if (plan.termId) return isTermCompleted(plan.termId) ? 'stock' : 'in_progress'
  // 无期次的重资产行（旧数据）按库存处理：库存 SOP 本就不挂单一期次
  return 'stock'
}

/** 库存 SOP 行的期次名集合（用于期次列逗号展示 + 气泡看全部） */
export function resolvePlanTermNames(plan: IntelliSopPlanInstance): string[] {
  if (plan.termNameList?.length) return plan.termNameList.filter(Boolean)
  if (plan.termName) {
    return plan.termName
      .split(/[、,，]/)
      .map((s) => s.trim())
      .filter(Boolean)
  }
  return []
}

/** 期次列的短展示：库存多期用逗号分隔（超过 2 个折成「等 N 期」），气泡看全部 */
export function formatPlanTermCell(plan: IntelliSopPlanInstance, maxInline = 2) {
  const names = resolvePlanTermNames(plan)
  if (!names.length) return '—'
  if (names.length <= maxInline) return names.join('，')
  return `${names.slice(0, maxInline).join('，')} 等${names.length}期`
}

/** 期次列气泡全文：一行一个期次 */
export function formatPlanTermTooltip(plan: IntelliSopPlanInstance) {
  const names = resolvePlanTermNames(plan)
  if (!names.length) return '—'
  return names.join('\n')
}
