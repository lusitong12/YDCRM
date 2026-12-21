import type { SopPlanStartExecMode, SopTermCompletedState } from '@/types/intelligent-sop'
import {
  getTermRecencyDate,
  isTermInProgress
} from '@/constants/intelligent-sop-term-calendar'

export type SopTermRef = { id: string; label: string }

/** 进线/开班：按「符合该触发条件的期」绑定，各期独立生效 */
export function isTermBoundExecMode(mode: SopPlanStartExecMode) {
  return mode === 'inbound_start' || mode === 'inbound_end' || mode === 'class_open'
}

/** 立即 / 定时 / 标签：客户侧扫描适用期次（含未完期与已完期）后去重，仅挂靠一期 */
export function isAllTermsScanExecMode(mode: SopPlanStartExecMode) {
  return mode === 'immediate' || mode === 'datetime' || mode === 'tag_trigger'
}

/**
 * 按触发方式过滤「本期可生效」的期次。
 * - 进线起止 / 开班时间：只对「正在进行」的期次生效（已完期即不再扫描）
 * - 立即 / 定时 / 标签：不限期次状态，未完期与已完期的期次均参与扫描
 */
export function filterActiveTerms(mode: SopPlanStartExecMode, terms: SopTermRef[]): SopTermRef[] {
  if (!terms.length) return []
  if (isTermBoundExecMode(mode)) {
    return terms.filter((t) => isTermInProgress(t.id))
  }
  if (isAllTermsScanExecMode(mode)) {
    return [...terms]
  }
  return [...terms]
}

/**
 * 按期次锚点日期取「最近一期」。
 * 日期相同时保序（取靠后出现的，与既有行为一致）。
 */
export function pickLatestTerm(terms: SopTermRef[]): SopTermRef | null {
  if (!terms.length) return null
  if (terms.length === 1) return terms[0]

  return (
    [...terms].sort((a, b) => {
      const da = getTermRecencyDate(a.id) || ''
      const db = getTermRecencyDate(b.id) || ''
      if (da !== db) return db.localeCompare(da)
      return terms.indexOf(b) - terms.indexOf(a)
    })[0] ?? null
  )
}

/**
 * 按触发方式决定「计划实例」挂靠的期次（原型编排入口）。
 * - 进线/开班：候选期为「正在进行」的期次（各期各自判断是否到触发日）
 * - 立即/定时/标签：适用范围内全部期次均参与扫描
 *
 * 全部期次扫描型再按模板的期次状态分叉，这是报表两个区域的来源：
 * - 未完期（在期 SOP）：**每个期次各建一个实例**，报表一期一行
 * - 已完期（库存 SOP）：只建**一个**实例，期次不落到实例上（termId 留空），
 *   报表一个 SOP 一行，期次列展示模板圈定的期次集合
 */
export function resolveOrchestrateTerms(
  mode: SopPlanStartExecMode,
  terms: SopTermRef[],
  termCompletedState?: SopTermCompletedState
): SopTermRef[] {
  if (!terms.length) return []
  if (isTermBoundExecMode(mode)) {
    return filterActiveTerms(mode, terms)
  }
  const scanned = filterActiveTerms(mode, terms)
  if (termCompletedState === 'completed') {
    // 库存 SOP：不按期次拆实例，期次集合挂到实例的 termNameList 上
    return scanned.length ? [scanned[0]] : []
  }
  return scanned
}

export function formatTermMatchRuleHint(mode: SopPlanStartExecMode) {
  if (isTermBoundExecMode(mode)) {
    return '进线/开班触发：只对「正在进行」的期次生效；客户归属期次必须是该期次，期次结束即停止生成任务。'
  }
  if (isAllTermsScanExecMode(mode)) {
    return '立即/定时/标签触发：扫描全部期次（含未完期与已完期）；每个客户只按唯一归属期次命中一次——取最近一次进班的那一期，再判该期是否完期。'
  }
  return ''
}