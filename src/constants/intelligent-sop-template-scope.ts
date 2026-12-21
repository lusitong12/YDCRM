import { deptNamesByIds } from '@/constants/intelligent-sop-material-depts'
import { normalizeIntelliSopDeptIds } from '@/constants/intelligent-sop-dept-tree'
import { isCampCourseType } from '@/constants/intelligent-sop-plan-start'
import {
  formatStaffLabels,
  staffByIds,
  staffOptionsByDeptIds,
  type IntelliSopStaff
} from '@/constants/intelligent-sop-staff'
import type {
  SopTemplateScope,
  SopTemplateScopeEmployee,
  SopTermCompletedState,
  SopTermScopeMode
} from '@/types/intelligent-sop'

/** 与作业规则/引擎 SOP 对齐 */
export const SOP_TEMPLATE_COURSE_TYPES = ['训练营', '实战掘金', '策略解盘', '量化掘金'] as const

export const SOP_TEMPLATE_TERM_TYPES_BY_COURSE: Record<string, string[]> = {
  训练营: ['开户期', '社群期'],
  实战掘金: ['服务期', '营销期'],
  策略解盘: ['服务期', '营销期'],
  量化掘金: ['服务期', '营销期']
}

/** 指定期次 Mock 选项（含已完期的历史期次，用于库存 SOP 验收） */
export const SOP_TEMPLATE_TERM_OPTIONS = [
  { id: 'term-30-soc', label: '2026年第30期·新购训练营（社群期）', courseType: '训练营', termType: '社群期' },
  { id: 'term-29-open', label: '2026年第29期·新购训练营（开户期）', courseType: '训练营', termType: '开户期' },
  { id: 'term-32-open', label: '2026年第32期·新购训练营（开户期）', courseType: '训练营', termType: '开户期' },
  { id: 'term-32-soc', label: '2026年第32期·新购训练营（社群期）', courseType: '训练营', termType: '社群期' },
  { id: 'term-31-soc', label: '2026年第31期·新购训练营（社群期）', courseType: '训练营', termType: '社群期' },
  { id: 'term-12-up', label: '2026年第12期·升级量化训练营（社群期）', courseType: '训练营', termType: '社群期' },
  { id: 'term-32-svc', label: '2026年第32期·实战掘金（服务期）', courseType: '实战掘金', termType: '服务期' }
] as const

/** 期次状态选项（三段联动第一段） */
export const SOP_TERM_COMPLETED_STATE_OPTIONS: {
  value: SopTermCompletedState
  label: string
  hint: string
}[] = [
  {
    value: 'in_progress',
    label: '未完期',
    hint: '只对「已开始且未结束」的期次生效，任务挂该期次，报表按「在期 SOP」统计。'
  },
  {
    value: 'completed',
    label: '已完期',
    hint: '只对「已结束」的期次生效，任务挂 SOP 不挂期次，报表按「库存 SOP」统计。'
  }
]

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

/** 期次状态 → 是否完期（唯一推导方向，避免两处字段打架） */
export function termCompletedStateToYesNo(state: SopTermCompletedState | undefined): 'yes' | 'no' {
  return state === 'completed' ? 'yes' : 'no'
}

/** 历史数据的 isCompletedTerm → 期次状态 */
export function yesNoToTermCompletedState(val: 'yes' | 'no' | undefined): SopTermCompletedState {
  return val === 'yes' ? 'completed' : 'in_progress'
}

export function defaultTemplateScope(): SopTemplateScope {
  const termTypes = ['社群期']
  const deptIds = normalizeIntelliSopDeptIds(['dept-biz1-s1-g1'])
  const employees = toScopeEmployees(staffOptionsByDeptIds(deptIds))
  const employeeIds = employees.map((e) => e.id)
  return {
    courseType: '训练营',
    termType: formatTermTypesLabel(termTypes),
    termTypes,
    termScopeMode: 'all',
    termIds: [],
    termCompletedState: 'in_progress',
    isCompletedTerm: 'no',
    deptIds,
    deptNames: deptNamesByIds(deptIds),
    scopeMode: 'department',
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

  const termCompletedState: SopTermCompletedState = scope.termCompletedState
    ? scope.termCompletedState === 'completed'
      ? 'completed'
      : 'in_progress'
    : yesNoToTermCompletedState(scope.isCompletedTerm)

  const isDepartmentMode = scope.scopeMode === 'department'
  let deptIds = normalizeIntelliSopDeptIds(scope.deptIds)
  let staffRows: IntelliSopStaff[]
  if (isDepartmentMode) {
    // 适用部门为配置入口，员工由部门（含下级）派生，仅用于执行匹配与可见性
    staffRows = staffOptionsByDeptIds(deptIds)
  } else {
    let employeeIds = [...(scope.employeeIds || [])]
    if (!employeeIds.length && scope.employees?.length) {
      employeeIds = scope.employees.map((e) => e.id)
    }
    staffRows = staffByIds(employeeIds)
    deptIds = staffRows.length
      ? normalizeIntelliSopDeptIds(staffRows.map((e) => e.deptId))
      : deptIds
  }
  const employees = toScopeEmployees(staffRows)
  const employeeIds = employees.map((e) => e.id)

  return {
    courseType,
    termType,
    termTypes,
    termScopeMode,
    termIds,
    termCompletedState,
    isCompletedTerm: termCompletedStateToYesNo(termCompletedState),
    deptIds,
    termScopeLabel: formatTermScopeLabel(termScopeMode, termIds),
    deptNames: deptNamesByIds(deptIds),
    scopeMode: isDepartmentMode ? 'department' : 'employee',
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

/** 期次范围的完整展示：期次状态 + 范围（+ 具体期次） */
export function formatTermScopeFullLabel(
  state: SopTermCompletedState | undefined,
  mode: SopTermScopeMode,
  termIds: string[]
) {
  const stateLabel = state === 'completed' ? '已完期' : '未完期'
  if (mode === 'all') return `${stateLabel} · 全部期次`
  return `${stateLabel} · ${formatTermScopeLabel(mode, termIds)}`
}

export function formatTemplateScopeSummary(scope: SopTemplateScope) {
  const n = normalizeTemplateScope(scope)
  const scopeText =
    n.scopeMode === 'department'
      ? n.deptNames || n.employeeLabels || '—'
      : n.employeeLabels || n.deptNames || '—'
  return `${n.courseType} · ${n.termType} · ${scopeText}`
}

/** 期次名称是否命中已选期型（多选任一即可） */
export function termOptionMatchesTermTypes(termLabel: string, termTypes: string[]) {
  if (!termTypes.length) return true
  return termTypes.some((t) => termLabel.includes(t))
}

/** 期次 id → 期次标签 */
export function termLabelById(termId: string) {
  return SOP_TEMPLATE_TERM_OPTIONS.find((t) => t.id === termId)?.label || termId
}
