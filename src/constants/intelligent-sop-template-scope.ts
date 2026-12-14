import { deptNamesByIds } from '@/constants/intelligent-sop-material-depts'
import { normalizeIntelliSopDeptIds } from '@/constants/intelligent-sop-dept-tree'
import { isCampCourseType } from '@/constants/intelligent-sop-plan-start'
import type { SopTemplateScope, SopTermScopeMode } from '@/types/intelligent-sop'

/** 与作业规则/引擎 SOP 对齐 */
export const SOP_TEMPLATE_COURSE_TYPES = ['训练营', '实战掘金', '策略解盘', '量化掘金'] as const

export const SOP_TEMPLATE_TERM_TYPES_BY_COURSE: Record<string, string[]> = {
  训练营: ['开户期', '社群期'],
  实战掘金: ['服务期', '营销期'],
  策略解盘: ['服务期', '营销期'],
  量化掘金: ['服务期', '营销期']
}

/** 指定期次 Mock 选项 */
export const SOP_TEMPLATE_TERM_OPTIONS = [
  { id: 'term-32-open', label: '2026年第32期·新购训练营（开户期）' },
  { id: 'term-32-soc', label: '2026年第32期·新购训练营（社群期）' },
  { id: 'term-31-soc', label: '2026年第31期·新购训练营（社群期）' },
  { id: 'term-12-up', label: '2026年第12期·升级量化训练营' }
] as const

export function formatTermTypesLabel(termTypes: string[]) {
  return termTypes.filter(Boolean).join('、')
}

/** 从旧 termType 字符串或 termTypes 归一化为合法列表 */
export function normalizeScopeTermTypes(
  courseType: string,
  scope: Pick<SopTemplateScope, 'termType' | 'termTypes'>
): string[] {
  const allowed = SOP_TEMPLATE_TERM_TYPES_BY_COURSE[courseType] || []
  const fromArr = (scope.termTypes || []).filter((t) => allowed.includes(t))
  const fromStr = String(scope.termType || '')
    .split(/[、,，]/)
    .map((s) => s.trim())
    .filter((t) => allowed.includes(t))
  let types = fromArr.length ? fromArr : fromStr
  if (!types.length && allowed[0]) types = [allowed[0]]
  if (!isCampCourseType(courseType)) types = types.slice(0, 1)
  return [...new Set(types)]
}

export function defaultTemplateScope(): SopTemplateScope {
  const termTypes = ['社群期']
  return {
    courseType: '训练营',
    termType: formatTermTypesLabel(termTypes),
    termTypes,
    termScopeMode: 'all',
    termIds: [],
    deptIds: ['dept-biz1']
  }
}

export function normalizeTemplateScope(
  scope: Partial<SopTemplateScope> & { courseType?: string }
): SopTemplateScope {
  const courseType = scope.courseType || '训练营'
  const termTypes = normalizeScopeTermTypes(courseType, {
    termType: scope.termType || '',
    termTypes: scope.termTypes || []
  })
  const termType = formatTermTypesLabel(termTypes)
  const deptIds = normalizeIntelliSopDeptIds(scope.deptIds)
  const termScopeMode: SopTermScopeMode = scope.termScopeMode === 'specified' ? 'specified' : 'all'
  const termIds = termScopeMode === 'specified' && scope.termIds?.length ? [...scope.termIds] : []
  return {
    courseType,
    termType,
    termTypes,
    termScopeMode,
    termIds,
    deptIds,
    termScopeLabel: formatTermScopeLabel(termScopeMode, termIds),
    deptNames: deptNamesByIds(deptIds)
  }
}

export function formatTermScopeLabel(mode: SopTermScopeMode, termIds: string[]) {
  if (mode === 'all') return '全部期次'
  if (!termIds.length) return '指定期次（未选）'
  const labels = termIds
    .map((id) => SOP_TEMPLATE_TERM_OPTIONS.find((t) => t.id === id)?.label || id)
    .join('；')
  return labels
}

export function formatTemplateScopeSummary(scope: SopTemplateScope) {
  const n = normalizeTemplateScope(scope)
  return `${n.courseType} · ${n.termType} · ${n.deptNames}`
}

/** 期次名称是否命中已选期型（多选任一即可） */
export function termOptionMatchesTermTypes(termLabel: string, termTypes: string[]) {
  if (!termTypes.length) return true
  return termTypes.some((t) => termLabel.includes(t))
}
