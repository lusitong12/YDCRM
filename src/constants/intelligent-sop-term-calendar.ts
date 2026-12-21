import dayjs from 'dayjs'
import { normalizePlanStartExecMode } from '@/constants/intelligent-sop-plan-start'
import { isCampCourseType } from '@/constants/intelligent-sop-plan-start'
import type { IntelliSopTemplate, SopPlanStartBaseAnchor } from '@/types/intelligent-sop'

/**
 * Mock：各期次的开班锚点日期 + 期次结束日
 *
 * 口径说明（写清楚是为了让后续改动不再跑偏）：
 * - 训练营：客户先「进线」再「开班」，期次的**开始时间 = 进线开始日**（inboundStart）
 * - 非训练营：没有进线环节，期次的**开始时间 = 开班日**（classOpen）
 * - 两者的**结束时间 = termEnd**，过了结束日即「已完期」（库存）
 *
 * 期次三态：
 * - 未开始：当前时间早于开始时间 → 不进任何圈选
 * - 未完期（在期）：已过开始时间、未过结束日 → 进「在期 SOP」
 * - 已完期（库存）：已过结束日 → 进「库存 SOP」
 */
export const TERM_SCHEDULE_BASE: Record<
  string,
  {
    courseType: string
    inboundStart: string
    inboundEnd: string
    classOpen: string
    termEnd: string
  }
> = {
  // ---- 历史已完期期次（库存 SOP 验收用）----
  'term-30-soc': {
    courseType: '训练营',
    inboundStart: '2026-11-10',
    inboundEnd: '2026-11-11',
    classOpen: '2026-11-14',
    termEnd: '2026-11-28'
  },
  'term-29-open': {
    courseType: '训练营',
    inboundStart: '2026-11-02',
    inboundEnd: '2026-11-03',
    classOpen: '2026-11-09',
    termEnd: '2026-11-23'
  },
  // ---- 在期期次 ----
  'term-32-open': {
    courseType: '训练营',
    inboundStart: '2026-12-01',
    inboundEnd: '2026-12-02',
    classOpen: '2026-12-08',
    termEnd: '2026-12-22'
  },
  'term-32-soc': {
    courseType: '训练营',
    inboundStart: '2026-12-05',
    inboundEnd: '2026-12-06',
    classOpen: '2026-12-09',
    termEnd: '2026-12-23'
  },
  'term-31-soc': {
    courseType: '训练营',
    inboundStart: '2026-11-28',
    inboundEnd: '2026-11-29',
    classOpen: '2026-12-02',
    termEnd: '2026-12-16'
  },
  'term-12-up': {
    courseType: '训练营',
    inboundStart: '2026-12-03',
    inboundEnd: '2026-12-04',
    classOpen: '2026-12-07',
    termEnd: '2026-12-21'
  },
  // ---- 非训练营期次（无进线，开始时间 = 开班日 classOpen）----
  'term-32-svc': {
    courseType: '实战掘金',
    inboundStart: '',
    inboundEnd: '',
    classOpen: '2026-12-02',
    termEnd: '2026-12-20'
  }
}

/** 期次所属课程类型（缺数据时按训练营保守处理） */
export function getTermCourseType(termId: string): string {
  return TERM_SCHEDULE_BASE[termId]?.courseType || '训练营'
}

/** 期次开始时间：训练营 = 进线开始日；非训练营 = 开班日 */
export function getTermStartDate(termId: string): string | null {
  const row = TERM_SCHEDULE_BASE[termId]
  if (!row) return null
  return isCampCourseType(row.courseType) ? row.inboundStart : row.classOpen
}

function anchorDate(termId: string, anchor: SopPlanStartBaseAnchor): string | null {
  const row = TERM_SCHEDULE_BASE[termId]
  if (!row) return null
  if (anchor === 'class_open') return row.classOpen
  if (anchor === 'inbound_end') return row.inboundEnd
  return row.inboundStart
}

/** 期次「新旧」比较用日期：优先开班日，其次进线结束/开始 */
export function getTermRecencyDate(termId: string) {
  const row = TERM_SCHEDULE_BASE[termId]
  if (!row) return null
  return row.classOpen || row.inboundEnd || row.inboundStart || null
}

/** 期次结束日（未完期判断基准） */
export function getTermEndDate(termId: string) {
  const row = TERM_SCHEDULE_BASE[termId]
  if (!row) return null
  return row.termEnd || null
}

/**
 * 该期次此刻是否已完期。
 * 判定：当前时刻是否已过该期结束日（含结束日当天仍未完期）。
 * 无结束日数据的期次视为未结束（保守：仍参与扫描）。
 */
export function isTermCompleted(termId: string, now = getIntelliSopMockNow()) {
  const end = getTermEndDate(termId)
  if (!end) return false
  return now.isAfter(dayjs(end).endOf('day'))
}

/**
 * 该期次此刻是否「进行中（未完期）」：
 * 已过该期的**开始时间**（训练营取进线开始、非训练营取开班）且尚未过结束日。
 */
export function isTermInProgress(termId: string, now = getIntelliSopMockNow()) {
  if (isTermCompleted(termId, now)) return false
  const start = getTermStartDate(termId)
  if (!start) return true
  return !now.isBefore(dayjs(start).startOf('day'))
}

/** 该期次此刻是否「未开始」：还没到开始时间 */
export function isTermNotStarted(termId: string, now = getIntelliSopMockNow()) {
  const start = getTermStartDate(termId)
  if (!start) return false
  return now.isBefore(dayjs(start).startOf('day'))
}

/** 模板计划开始日（按期次） */
export function resolveTermPlanStartDate(tpl: IntelliSopTemplate, termId: string) {
  const mode = normalizePlanStartExecMode(
    tpl.planStartExecMode,
    tpl.scope?.courseType,
    tpl.planStartBaseAnchor,
    tpl.planStartExecMode === 'tag_trigger'
  )
  if (mode === 'immediate' || mode === 'tag_trigger') {
    // 标签触发：原型按「已触发」处理，计划起点取当前演示日
    return getIntelliSopMockNow().format('YYYY-MM-DD')
  }
  if (mode === 'datetime') {
    const raw = (tpl.planStartDatetime || '').trim()
    if (!raw) return null
    const d = dayjs(raw.replace(' ', 'T'))
    return d.isValid() ? d.format('YYYY-MM-DD') : null
  }
  const anchor: SopPlanStartBaseAnchor =
    mode === 'inbound_end' ? 'inbound_end' : mode === 'class_open' ? 'class_open' : 'inbound_start'
  const base = anchorDate(termId, anchor)
  if (!base) return null
  const offset = Math.max(0, Math.floor(tpl.planStartOffsetDays ?? 0))
  return dayjs(base).add(offset, 'day').format('YYYY-MM-DD')
}

/** 原型演示用「当前时刻」（与种子数据对齐，可按需改为 dayjs()） */
export function getIntelliSopMockNow() {
  return dayjs('2026-12-05T10:05:00')
}

/** 全部已完期期次 id（按结束日由近到远） */
export function listCompletedTermIds(now = getIntelliSopMockNow()): string[] {
  return Object.keys(TERM_SCHEDULE_BASE)
    .filter((id) => isTermCompleted(id, now))
    .sort((a, b) => String(getTermEndDate(b)).localeCompare(String(getTermEndDate(a))))
}

/** 全部未完期（在期）期次 id */
export function listInProgressTermIds(now = getIntelliSopMockNow()): string[] {
  return Object.keys(TERM_SCHEDULE_BASE).filter((id) => isTermInProgress(id, now))
}
