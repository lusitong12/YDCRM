import type { RuleDeptNode } from '@/types/mini-program-ops'

/** 智能 SOP 模板 · 权限内适用部门树（与服务部门树交互一致） */
export const INTELLI_SOP_DEPT_TREE: RuleDeptNode[] = [
  {
    id: 'dept-biz1',
    label: '业务一部',
    children: [
      { id: 'dept-biz1-general', label: '综合部' },
      {
        id: 'dept-biz1-sales-ops',
        label: '销售运营部',
        children: [
          { id: 'dept-biz1-content', label: '内容运营组' },
          { id: 'dept-biz1-strategy', label: '策略运营组' }
        ]
      },
      {
        id: 'dept-sales4',
        label: '销售四部',
        children: [
          {
            id: 'dept-sales4-g3',
            label: '销售四部三组',
            children: [
              { id: 'dept-sales4-g3-1', label: '销售四部三组一小组' },
              { id: 'dept-sales4-g3-2', label: '销售四部三组二小组' }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'dept-biz2',
    label: '业务二部',
    children: [
      { id: 'dept-biz2-g1', label: '业务二部一组' },
      { id: 'dept-biz2-g2', label: '业务二部二组' }
    ]
  },
  {
    id: 'dept-biz3',
    label: '业务三部',
    children: [{ id: 'dept-biz3-g1', label: '业务三部一组' }]
  }
]

const LEGACY_FLAT_DEPT_MAP: Record<string, string> = {
  'd-all': 'dept-biz1',
  'd-up1': 'dept-biz1',
  'd-up2': 'dept-biz2',
  'd-mkt': 'dept-biz1-sales-ops'
}

const deptIdSet = new Set<string>()
const deptLabelByIdMap = new Map<string, string>()

function walk(nodes: RuleDeptNode[], fn: (n: RuleDeptNode) => void) {
  nodes.forEach((node) => {
    fn(node)
    if (node.children?.length) walk(node.children, fn)
  })
}

walk(INTELLI_SOP_DEPT_TREE, (node) => {
  const id = String(node.id)
  deptIdSet.add(id)
  deptLabelByIdMap.set(id, node.label)
})

/** 历史平铺部门 id → 树节点 id */
export function normalizeIntelliSopDeptIds(ids: string[] | undefined): string[] {
  if (!ids?.length) return ['dept-biz1']
  const mapped = ids.map((id) => {
    if (deptIdSet.has(id)) return id
    return LEGACY_FLAT_DEPT_MAP[id] || id
  })
  const valid = mapped.filter((id) => deptIdSet.has(id))
  return valid.length ? [...new Set(valid)] : ['dept-biz1']
}

export function deptLabelById(id: string) {
  return deptLabelByIdMap.get(id)
}

export function deptNamesFromTreeIds(ids: string[]) {
  return normalizeIntelliSopDeptIds(ids)
    .map((id) => deptLabelById(id) || id)
    .join('、')
}