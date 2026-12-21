import {
  execGroupFullLabel,
  highestOwnerDeptId,
  INTELLI_SOP_DEPT_TREE,
  listExecGroupDeptNodes
} from '@/constants/intelligent-sop-dept-tree'
import type { RuleDeptNode } from '@/types/mini-program-ops'

/**
 * 原型登录身份（Mock）：业务一部领导 —— 可见下属部门适用员工对应模板
 * 切换 viewer 可演示「非领导不可见」
 */
export type IntelliSopMockViewerRole = 'leader' | 'staff'

export interface IntelliSopMockViewer {
  userId: string
  name: string
  /** 任职部门 */
  deptId: string
  role: IntelliSopMockViewerRole
}

/** 当前 Mock 查看人：业务一部领导 */
export const INTELLI_SOP_MOCK_VIEWER: IntelliSopMockViewer = {
  userId: 'viewer-leader-biz1',
  name: '演示领导（业务一部）',
  deptId: 'dept-biz1',
  role: 'leader'
}

const parentById = new Map<string, string | null>()

function indexParents(nodes: RuleDeptNode[], parentId: string | null = null) {
  nodes.forEach((n) => {
    const id = String(n.id)
    parentById.set(id, parentId)
    if (n.children?.length) indexParents(n.children, id)
  })
}

indexParents(INTELLI_SOP_DEPT_TREE)

/** 部门自身及全部上级部门 id（含自身） */
export function deptAncestorIds(deptId: string): string[] {
  const chain: string[] = []
  let cur: string | null = deptId
  const guard = new Set<string>()
  while (cur && !guard.has(cur)) {
    guard.add(cur)
    chain.push(cur)
    cur = parentById.get(cur) ?? null
  }
  return chain
}

/**
 * 领导可见：当前用户为领导，且其任职部门落在「适用员工所属部门」的祖先链上
 * （即：员工部门及其上级部门的领导可见）
 */
export function canLeaderViewTemplateByStaffDepts(
  viewer: IntelliSopMockViewer,
  staffDeptIds: string[]
): boolean {
  if (viewer.role !== 'leader') return false
  if (!staffDeptIds.length) return false
  return staffDeptIds.some((deptId) => deptAncestorIds(deptId).includes(viewer.deptId))
}

/**
 * 素材可编辑：当前人任职部门在「适用部门最高部门」之上或等于该部门
 */
export function canEditMaterialByOwnerDepts(
  viewer: IntelliSopMockViewer,
  scopeDeptIds: string[] | undefined
): boolean {
  const highest = highestOwnerDeptId(scopeDeptIds)
  return deptAncestorIds(highest).includes(viewer.deptId)
}

/**
 * 执行组 → 组织架构归属（原型映射；真实环境由组织服务返回）
 * 执行组即部门树第三级「组」，三段全名直接反查组节点 id，用于触达内容配置的越权拦截。
 */
export const SOP_EXEC_GROUP_DEPT_MAP: Record<string, string> = (() => {
  const map: Record<string, string> = {}
  listExecGroupDeptNodes().forEach((g) => {
    map[execGroupFullLabel(g.id)] = g.id
  })
  return map
})()

/**
 * 触达内容配置可操作：适用执行组全部落在当前人权限范围内（本部门及其下级）。
 * 任一组超出权限即拦截，提示「无操作权限，当前权限低于其适用部门」。
 */
export function canOperatePlanByExecDepts(
  viewer: IntelliSopMockViewer,
  execGroups: string[] | undefined | null
): boolean {
  const groups = (execGroups || []).map((g) => String(g).trim()).filter(Boolean)
  if (!groups.length) return true
  return groups.every((group) => {
    const deptId = SOP_EXEC_GROUP_DEPT_MAP[group]
    if (!deptId) return true
    return deptAncestorIds(deptId).includes(viewer.deptId)
  })
}
