import { deptAncestorIds } from '@/constants/intelligent-sop-mock-viewer'
import {
  isAudienceConditionConfigured,
  normalizeAudienceConfig
} from '@/constants/sop-audience-filter'
import { formatTermScopeLabel } from '@/constants/intelligent-sop-template-scope'
import type { IntelliSopTemplate, SopPlanStartExecMode } from '@/types/intelligent-sop'

/**
 * 模板重叠判定：判断两个模板是否在「抢同一批客户」。
 *
 * 八个条件分两组：
 *  - 范围类（5 项）：课程类型、适用期型、适用期次范围、是否完期、适用部门
 *  - 客户类（2 项）：员工性别、圈选客户条件
 *  - 触发口径（1 项）：触发条件类型 + 定时时间 / 标签组
 *
 * 档位：
 *  - 范围类 5 项全部一致 → 高重叠。
 *  - 部分一致 → 疑似重叠。
 * 两档在保存时都会弹「用户范围重合」提醒（逐条列出重合模板名称），确认后照常保存；
 * 列表仍标记「与 N 个模板存在范围交叉」。各模板独立生成与发送，不做跨模板限流。
 */

export type SopOverlapFieldKey =
  | 'courseType'
  | 'termTypes'
  | 'termScope'
  | 'isCompletedTerm'
  | 'deptIds'
  | 'employeeGender'
  | 'audience'
  | 'trigger'

export type SopOverlapFieldResult = {
  key: SopOverlapFieldKey
  label: string
  group: 'scope' | 'customer' | 'trigger'
  /** 是否会被客户真正感知为重复（范围类必比对；客户类与触发口径只降档） */
  blocking: boolean
  same: boolean
}

export type SopOverlapResult = {
  /** 命中的对方模板 id */
  otherId: string
  otherName: string
  /** 高重叠：范围类 5 项全同 */
  level: 'high' | 'suspected' | 'none'
  fields: SopOverlapFieldResult[]
  /** 不一致但属于范围类的字段名，用于提示文案 */
  diffScopeFields: string[]
  /** 触发口径一致（仅影响提示文案，不影响档位） */
  sameTrigger: boolean
}

const SCOPE_FIELDS: { key: SopOverlapFieldKey; label: string }[] = [
  { key: 'courseType', label: '课程类型' },
  { key: 'termTypes', label: '适用期型' },
  { key: 'termScope', label: '适用期次范围' },
  { key: 'isCompletedTerm', label: '期次状态' },
  { key: 'deptIds', label: '适用部门' }
]

function normalizeIdSet(ids?: string[]) {
  return new Set((ids || []).map(String).filter(Boolean))
}

/** 部门比对：按部门树祖先 / 后代包含判定（一方包含另一方即为相交） */
export function deptScopesIntersect(a?: string[], b?: string[]): boolean {
  const left = [...normalizeIdSet(a)]
  const right = [...normalizeIdSet(b)]
  if (!left.length || !right.length) return false
  return left.some((idA) => {
    const ancestorsA = deptAncestorIds(idA)
    return right.some((idB) => {
      if (idA === idB) return true
      if (ancestorsA.includes(idB)) return true
      return deptAncestorIds(idB).includes(idA)
    })
  })
}

function sameSet(a?: string[], b?: string[]) {
  const left = [...normalizeIdSet(a)].sort()
  const right = [...normalizeIdSet(b)].sort()
  if (left.length !== right.length) return false
  return left.every((v, i) => v === right[i])
}

/** 期次范围比对：全部期次 vs 指定期次，或两个指定集合有交集 */
function termScopeIntersect(a: IntelliSopTemplate['scope'], b: IntelliSopTemplate['scope']) {
  if (a.termScopeMode === 'all' || b.termScopeMode === 'all') return true
  const setB = normalizeIdSet(b.termIds)
  return a.termIds.some((id) => setB.has(id))
}

/** 圈选客户条件比对：条件组结构一致视为相同（同一批客户） */
function audienceConfigEqual(a: IntelliSopTemplate, b: IntelliSopTemplate) {
  const ca = normalizeAudienceConfig(a.audienceConfig)
  const cb = normalizeAudienceConfig(b.audienceConfig)
  const configuredA = isAudienceConditionConfigured(ca)
  const configuredB = isAudienceConditionConfigured(cb)
  if (!configuredA && !configuredB) return true
  if (configuredA !== configuredB) return false
  // 原型：以格式化后的摘要作为结构指纹（同一条件组生成的摘要一致）
  return String(a.audienceSummary || '') === String(b.audienceSummary || '')
}

function triggerSignature(tpl: IntelliSopTemplate) {
  const mode: SopPlanStartExecMode = tpl.planStartExecMode || 'immediate'
  const tags = (tpl.triggerTagGroups || []).map((g) => [...g].sort().join('|')).join('&&')
  const dt = mode === 'datetime' ? String(tpl.planStartDatetime || '') : ''
  return {
    mode,
    tags,
    dt,
    offset: mode === 'immediate' || mode === 'datetime' || mode === 'tag_trigger'
      ? 0
      : Number(tpl.planStartOffsetDays || 0)
  }
}

/** 单个模板对「全部其他模板」的重叠比对 */
export function compareTemplateOverlap(
  target: IntelliSopTemplate,
  others: IntelliSopTemplate[]
): SopOverlapResult[] {
  const results: SopOverlapResult[] = []

  for (const other of others) {
    if (!other || other.id === target.id) continue

    const sameCourseType = target.scope.courseType === other.scope.courseType
    const sameTermTypes = sameSet(target.scope.termTypes, other.scope.termTypes)
    const sameTermScope =
      target.scope.termScopeMode === other.scope.termScopeMode &&
      (target.scope.termScopeMode === 'all' ||
        (termScopeIntersect(target.scope, other.scope) &&
          sameSet(target.scope.termIds, other.scope.termIds)))
    const sameCompleted =
      (target.scope.isCompletedTerm || 'no') === (other.scope.isCompletedTerm || 'no')
    const deptHit = deptScopesIntersect(target.scope.deptIds, other.scope.deptIds)

    const scopeMatches = [sameCourseType, sameTermTypes, sameTermScope, sameCompleted, deptHit]
    const scopeAllSame = scopeMatches.every(Boolean)

    const sameGender = (target.scope.employeeGender || '') === (other.scope.employeeGender || '')
    const sameAudience = audienceConfigEqual(target, other)

    const tSig = triggerSignature(target)
    const oSig = triggerSignature(other)
    const sameTrigger =
      tSig.mode === oSig.mode && tSig.tags === oSig.tags && tSig.dt === oSig.dt && tSig.offset === oSig.offset

    const fields: SopOverlapFieldResult[] = [
      ...SCOPE_FIELDS.map((f, i) => ({
        key: f.key,
        label: f.label,
        group: 'scope' as const,
        blocking: true,
        same: scopeMatches[i]
      })),
      { key: 'employeeGender', label: '员工性别', group: 'customer', blocking: false, same: sameGender },
      { key: 'audience', label: '圈选客户条件', group: 'customer', blocking: false, same: sameAudience },
      { key: 'trigger', label: '触发条件', group: 'trigger', blocking: false, same: sameTrigger }
    ]

    const diffScopeFields = fields.filter((f) => f.group === 'scope' && !f.same).map((f) => f.label)

    let level: SopOverlapResult['level'] = 'none'
    if (scopeAllSame) level = 'high'
    else if (scopeMatches.filter(Boolean).length >= 3) level = 'suspected'

    results.push({
      otherId: other.id,
      otherName: other.name,
      level,
      fields,
      diffScopeFields,
      sameTrigger
    })
  }

  return results.filter((r) => r.level !== 'none')
}

/** 列表标记用：统计范围交叉的模板数量 */
export function countScopeCrossTemplates(
  target: IntelliSopTemplate,
  others: IntelliSopTemplate[]
): number {
  return compareTemplateOverlap(target, others).length
}

/** 高重叠的提示文案 */
export function formatHighOverlapMessage(results: SopOverlapResult[]) {
  const names = results.map((r) => `「${r.otherName}」`).join('、')
  return `检测到与 ${names} 的适用范围内 5 项关键条件（课程类型、期型、期次范围、是否完期、适用部门）完全一致，这些模板会对同一批客户重复执行。\n\n确认后仍可保存，系统不会阻断。`
}

/** 期次范围展示（重叠弹窗里用） */
export function describeTermScope(scope: IntelliSopTemplate['scope']) {
  return formatTermScopeLabel(scope.termScopeMode, scope.termIds)
}
