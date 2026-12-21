import {
  execGroupFullLabel,
  execGroupSalesDeptId,
  listExecGroupDeptNodes
} from '@/constants/intelligent-sop-dept-tree'

/**
 * 执行组 = 适用部门树里的「组」层级（第三级），不是小组。
 *
 * 三个业务部同构，各有「销售一部一组/二组、销售二部一组/二组」，组名会重名，
 * 因此统一使用三段全名：`业务一部·销售一部一组`。
 */
export const SOP_EXEC_GROUPS = listExecGroupDeptNodes().map((g) => ({
  /** 三段全名，报表/待审核展示与筛选用 */
  name: execGroupFullLabel(g.id),
  /** 组在部门树中的节点 id */
  deptId: g.id,
  /** 组名（不含业务部），例如 销售一部一组 */
  shortName: g.label,
  bizDeptId: g.bizId,
  salesDeptId: g.salesId
}))

export const SOP_EXEC_DEPT_OPTIONS = SOP_EXEC_GROUPS.map((g) => g.name)

export type SopExecDeptName = string

/** 执行组全名 → 组部门 id */
export function execGroupDeptIdByName(name: string): string {
  return SOP_EXEC_GROUPS.find((g) => g.name === name)?.deptId || ''
}

/** 组部门 id → 执行组全名 */
export function execGroupNameByDeptId(deptId: string): string {
  return SOP_EXEC_GROUPS.find((g) => g.deptId === deptId)?.name || ''
}

/** 销售部 id → 该销售部所辖执行组全名列表 */
export function execGroupNamesBySalesDept(salesDeptId: string): string[] {
  return SOP_EXEC_GROUPS.filter((g) => g.salesDeptId === salesDeptId).map((g) => g.name)
}

/** 业务部 id → 该业务部所辖执行组全名列表 */
export function execGroupNamesByBizDept(bizDeptId: string): string[] {
  return SOP_EXEC_GROUPS.filter((g) => g.bizDeptId === bizDeptId).map((g) => g.name)
}

/** 执行组全名 → 所属销售部 id（升级主管 / 新购主管的分配依据） */
export function execGroupSalesDeptIdByName(name: string): string {
  const deptId = execGroupDeptIdByName(name)
  return deptId ? execGroupSalesDeptId(deptId) : ''
}
