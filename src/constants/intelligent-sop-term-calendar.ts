import dayjs from 'dayjs'
import { normalizePlanStartExecMode } from '@/constants/intelligent-sop-plan-start'
import type { IntelliSopTemplate, SopPlanStartBaseAnchor } from '@/types/intelligent-sop'

/** Mock：各期次进线/开班锚点日期 */
const TERM_SCHEDULE_BASE: Record<
  string,
  { inboundStart: string; inboundEnd: string; classOpen: string }
> = {
  'term-32-open': {
    inboundStart: '2026-12-01',
    inboundEnd: '2026-12-02',
    classOpen: '2026-12-08'
  },
  'term-32-soc': {
    inboundStart: '2026-12-05',
    inboundEnd: '2026-12-06',
    classOpen: '2026-12-09'
  },
  'term-31-soc': {
    inboundStart: '2026-11-28',
    inboundEnd: '2026-11-29',
    classOpen: '2026-12-02'
  },
  'term-12-up': {
    inboundStart: '2026-12-03',
    inboundEnd: '2026-12-04',
    classOpen: '2026-12-07'
  }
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

/** 模板计划开始日（按班级/期次） */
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
