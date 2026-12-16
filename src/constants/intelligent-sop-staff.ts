import { deptSelfAndDescendantIds } from '@/constants/intelligent-sop-dept-tree'

/** 智能 SOP · 部门下适用员工（Mock） */
export interface IntelliSopStaff {
  id: string
  name: string
  deptId: string
  deptName: string
}

export const INTELLI_SOP_STAFF: IntelliSopStaff[] = [
  { id: 'staff-01', name: '张明', deptId: 'dept-sales4-g3-1', deptName: '销售四部三组一小组' },
  { id: 'staff-02', name: '李华', deptId: 'dept-sales4-g3-1', deptName: '销售四部三组一小组' },
  { id: 'staff-03', name: '王芳', deptId: 'dept-sales4-g3-2', deptName: '销售四部三组二小组' },
  { id: 'staff-04', name: '赵强', deptId: 'dept-biz1-content', deptName: '内容运营组' },
  { id: 'staff-05', name: '陈静', deptId: 'dept-biz1-strategy', deptName: '策略运营组' },
  { id: 'staff-06', name: '刘洋', deptId: 'dept-biz2-g1', deptName: '业务二部一组' },
  { id: 'staff-07', name: '周婷', deptId: 'dept-biz2-g2', deptName: '业务二部二组' },
  { id: 'staff-08', name: '吴磊', deptId: 'dept-biz3-g1', deptName: '业务三部一组' },
  { id: 'staff-09', name: '郑雪', deptId: 'dept-biz1-general', deptName: '综合部' },
  { id: 'staff-10', name: '孙伟', deptId: 'dept-sales4', deptName: '销售四部' }
]

export function staffByIds(ids: string[] | undefined): IntelliSopStaff[] {
  if (!ids?.length) return []
  const set = new Set(ids)
  return INTELLI_SOP_STAFF.filter((s) => set.has(s.id))
}

/** 按所选部门列出员工（含各部门下级） */
export function staffOptionsByDeptIds(deptIds: string[] | undefined): IntelliSopStaff[] {
  if (!deptIds?.length) return []
  const set = new Set(deptIds.flatMap((id) => deptSelfAndDescendantIds(id)))
  return INTELLI_SOP_STAFF.filter((s) => set.has(s.deptId))
}

export function formatStaffLabels(ids: string[] | undefined): string {
  const rows = staffByIds(ids)
  if (!rows.length) return ''
  return rows.map((s) => `${s.name}（${s.deptName}）`).join('、')
}
