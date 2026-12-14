import type { SopPlanStartExecMode } from '@/types/intelligent-sop'
import { getTermRecencyDate } from '@/constants/intelligent-sop-term-calendar'

export type SopTermRef = { id: string; label: string }

/** 进线/开班：按「符合该触发条件的期」绑定，各期独立生效 */
export function isTermBoundExecMode(mode: SopPlanStartExecMode) {
  return mode === 'inbound_start' || mode === 'inbound_end' || mode === 'class_open'
}

/**
 * 立即 / 定时 / 标签：扫描全部适用期次；
 * 同一客户多期命中时只建一条实例，挂靠最近一期（含已结束期）。
 */
export function isAllTermsScanExecMode(mode: SopPlanStartExecMode) {
  return mode === 'immediate' || mode === 'datetime' || mode === 'tag_trigger'
}

/** 按期次锚点日期取「最近一期」（日期越大越近；无日历时保序末位） */
export function pickLatestTerm(terms: SopTermRef[]): SopTermRef | null {
  if (!terms.length) return null
  if (terms.length === 1) return terms[0]
  const ranked = [...terms].sort((a, b) => {
    const da = getTermRecencyDate(a.id) || ''
    const db = getTermRecencyDate(b.id) || ''
    if (da !== db) return db.localeCompare(da)
    return terms.indexOf(b) - terms.indexOf(a)
  })
  return ranked[0] ?? null
}

/**
 * 按触发方式决定「计划实例」挂靠的期次（原型编排入口）。
 * - 进线/开班：候选期全集（各期各自判断是否到触发日）
 * - 立即/定时/标签：产品规则为客户侧扫全期后去重；原型计划实例仅绑定最近一期
 */
export function resolveOrchestrateTerms(
  mode: SopPlanStartExecMode,
  terms: SopTermRef[]
): SopTermRef[] {
  if (!terms.length) return []
  if (isTermBoundExecMode(mode)) return [...terms]
  const latest = pickLatestTerm(terms)
  return latest ? [latest] : []
}

export function formatTermMatchRuleHint(mode: SopPlanStartExecMode) {
  if (isTermBoundExecMode(mode)) {
    return '进线/开班触发：仅对符合该触发条件的期次客户生效（各期独立）。'
  }
  if (isAllTermsScanExecMode(mode)) {
    return '立即/定时/标签触发：客户侧扫描全部适用期次（含已结束）；同一客户多期命中时挂靠最近一期建实例。'
  }
  return ''
}
