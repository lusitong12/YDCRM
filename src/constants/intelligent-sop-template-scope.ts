import { deptNamesByIds } from '@/constants/intelligent-sop-material-depts'
import { normalizeIntelliSopDeptIds } from '@/constants/intelligent-sop-dept-tree'
import { isCampCourseType } from '@/constants/intelligent-sop-plan-start'
import {
  formatStaffLabels,
  staffByIds,
  type IntelliSopStaff
} from '@/constants/intelligent-sop-staff'
import type { SopTemplateScope, SopTemplateScopeEmployee, SopTermScopeMode } from '@/types/intelligent-sop'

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
  let types = [...new Set(fromArr.length ? fromArr : fromStr)]
  if (!types.length && allowed[0]) types = [allowed[0]]
  if (!isCampCourseType(courseType)) {
    types = types.slice(0, 1)
  } else if (types.length > 1) {
    // 训练营仅允许「全部」或单选一项；脏多选数据收敛为首项（全选则保留）
    const isAll = allowed.length > 0 && allowed.every((t) => types.includes(t))
    if (!isAll) types = [types[0]]
  }
  return types
}

function toScopeEmployees(staffRows: IntelliSopStaff[]): SopTemplateScopeEmployee[] {
  return staffRows.map((s) => ({
    id: s.id,
    name: s.name,
    deptId: s.deptId,
    deptName: s.deptName
  }))
}

export function defaultTemplateScope(): SopTemplateScope {
  const termTypes = ['社群期']
  const employeeIds = ['staff-01', 'staff-02']
  const employees = toScopeEmployees(staffByIds(employeeIds))
  const deptIds = normalizeIntelliSopDeptIds(employees.map((e) => e.deptId))
  return {
    courseType: '训练营',
    termType: formatTermTypesLabel(termTypes),
    termTypes,
    termScopeMode: 'all',
    termIds: [],
    deptIds,
    deptNames: deptNamesByIds(deptIds),
    employeeIds,
    employeeLabels: formatStaffLabels(employeeIds),
    employees,
    employeeGender: ''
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
  const termScopeMode: SopTermScopeMode = scope.termScopeMode === 'specified' ? 'specified' : 'all'
  const termIds = termScopeMode === 'specified' && scope.termIds?.length ? [...scope.termIds] : []

  let employeeIds = [...(scope.employeeIds || [])]
  if (!employeeIds.length && scope.employees?.length) {
    employeeIds = scope.employees.map((e) => e.id)
  }
  const staffRows = staffByIds(employeeIds)
  const employees = toScopeEmployees(staffRows)
  employeeIds = employees.map((e) => e.id)
  const deptIds = employees.length
    ? normalizeIntelliSopDeptIds(employees.map((e) => e.deptId))
    : normalizeIntelliSopDeptIds(scope.deptIds)

  return {
    courseType,
    termType,
    termTypes,
    termScopeMode,
    termIds,
    deptIds,
    termScopeLabel: formatTermScopeLabel(termScopeMode, termIds),
    deptNames: deptNamesByIds(deptIds),
    employeeIds,
    employeeLabels: formatStaffLabels(employeeIds),
    employees,
    employeeGender: scope.employeeGender || ''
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
  const staff = n.employeeLabels || n.deptNames || '—'
  return `${n.courseType} · ${n.termType} · ${staff}`
}

/** 期次名称是否命中已选期型（多选任一即可） */
export function termOptionMatchesTermTypes(termLabel: string, termTypes: string[]) {
  if (!termTypes.length) return true
  return termTypes.some((t) => termLabel.includes(t))
}
