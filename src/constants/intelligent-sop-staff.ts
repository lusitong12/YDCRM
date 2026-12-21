import { INTELLI_SOP_DEPT_TREE, deptLabelById } from '@/constants/intelligent-sop-dept-tree'
import type { RuleDeptNode } from '@/types/mini-program-ops'

/** 智能 SOP · 部门下适用员工（Mock） */
export interface IntelliSopStaff {
  id: string
  name: string
  deptId: string
  deptName: string
}

const SUB_GROUP_NAMES = [
  ['张明', '李华'],
  ['王芳', '赵强'],
  ['刘洋', '周婷'],
  ['吴磊', '郑雪'],
  ['孙伟', '冯磊'],
  ['陈晨', '许静'],
  ['何涛', '吕娜'],
  ['施磊', '孔月'],
  ['曹阳', '严雪'],
  ['华磊', '金晶'],
  ['魏东', '陶敏'],
  ['姜华', '戚薇']
]

/** 按新四级部门树生成员工：每个「小组」配 2 人，共 24 人（12 组 × 2 小组 × 1 人 取前 24） */
function buildStaff(): IntelliSopStaff[] {
  const groups: RuleDeptNode[] = []
  INTELLI_SOP_DEPT_TREE.forEach((biz) => {
    ;(biz.children || []).forEach((sales) => {
      ;(sales.children || []).forEach((group) => groups.push(group))
    })
  })

  const out: IntelliSopStaff[] = []
  let seq = 0
  groups.forEach((group, gi) => {
    const subs = group.children || []
    subs.forEach((sub, si) => {
      const names = SUB_GROUP_NAMES[gi % SUB_GROUP_NAMES.length]
      const name = names[si % names.length]
      seq += 1
      out.push({
        id: `staff-${String(seq).padStart(2, '0')}`,
        name,
        deptId: String(sub.id),
        deptName: deptLabelById(String(sub.id)) || String(sub.label)
      })
    })
  })
  return out
}

export const INTELLI_SOP_STAFF: IntelliSopStaff[] = buildStaff()

export function staffByIds(ids: string[] | undefined): IntelliSopStaff[] {
  if (!ids?.length) return []
  const set = new Set(ids)
  return INTELLI_SOP_STAFF.filter((s) => set.has(s.id))
}

/** 按所选部门列出员工（含各部门下级） */
export function staffOptionsByDeptIds(deptIds: string[] | undefined): IntelliSopStaff[] {
  if (!deptIds?.length) return []
  const set = new Set(deptIds.flatMap((id) => deptSelfAndDescendantIdsLite(id)))
  return INTELLI_SOP_STAFF.filter((s) => set.has(s.deptId))
}

/** 取部门自身及全部下级 id（轻量版，避免循环依赖） */
function deptSelfAndDescendantIdsLite(rootId: string): string[] {
  const result: string[] = []
  function findNode(nodes: RuleDeptNode[]): RuleDeptNode | null {
    for (const n of nodes) {
      if (String(n.id) === rootId) return n
      if (n.children?.length) {
        const hit = findNode(n.children)
        if (hit) return hit
      }
    }
    return null
  }
  function collect(n: RuleDeptNode) {
    result.push(String(n.id))
    n.children?.forEach(collect)
  }
  const root = findNode(INTELLI_SOP_DEPT_TREE)
  if (root) collect(root)
  else result.push(rootId)
  return result
}

export function formatStaffLabels(ids: string[] | undefined): string {
  const rows = staffByIds(ids)
  if (!rows.length) return ''
  return rows.map((s) => `${s.name}（${s.deptName}）`).join('、')
}
