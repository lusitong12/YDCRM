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

/** 部门自身及全部下级 id（含自身） */
export function deptSelfAndDescendantIds(rootId: string): string[] {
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
  else if (deptIdSet.has(rootId)) result.push(rootId)
  return result.length ? result : normalizeIntelliSopDeptIds([rootId])
}

const parentIdByChild = new Map<string, string | null>()
function indexParentMap(nodes: RuleDeptNode[], parentId: string | null = null) {
  nodes.forEach((n) => {
    parentIdByChild.set(String(n.id), parentId)
    if (n.children?.length) indexParentMap(n.children, String(n.id))
  })
}
indexParentMap(INTELLI_SOP_DEPT_TREE)

function findParentId(id: string) {
  return parentIdByChild.get(id) ?? null
}

/** 多部门中的「最高部门」：组织树上最靠近根（祖先链最短） */
export function highestOwnerDeptId(deptIds: string[] | undefined): string {
  const ids = normalizeIntelliSopDeptIds(deptIds)
  if (!ids.length) return 'dept-biz1'
  let best = ids[0]
  let bestDepth = Number.POSITIVE_INFINITY
  for (const id of ids) {
    let depth = 0
    let cur: string | null = id
    const guard = new Set<string>()
    while (cur && !guard.has(cur)) {
      guard.add(cur)
      depth += 1
      cur = findParentId(cur)
    }
    if (depth < bestDepth) {
      bestDepth = depth
      best = id
    }
  }
  return best
}

/** 祖先链（含自身），根在前 */
export function deptAncestorChain(deptId: string): string[] {
  const chain: string[] = []
  let cur: string | null = deptId
  const guard = new Set<string>()
  while (cur && !guard.has(cur)) {
    guard.add(cur)
    chain.unshift(cur)
    cur = findParentId(cur)
  }
  return chain
}

/**
 * 覆盖根压缩：若已选上级，去掉其下级 id。
 * 存上级即可覆盖「当前及以后新增」的下级部门。
 */
export function compressDeptCoverageRoots(deptIds: string[] | undefined): string[] {
  const ids = normalizeIntelliSopDeptIds(deptIds)
  if (!ids.length) return []
  const set = new Set(ids)
  return ids.filter((id) => {
    const ancestors = deptAncestorChain(id).filter((a) => a !== id)
    return !ancestors.some((a) => set.has(a))
  })
}

/** 覆盖根展开为树勾选用的 id（自身+全部下级） */
export function expandDeptCoverageForTree(deptIds: string[] | undefined): string[] {
  const roots = compressDeptCoverageRoots(deptIds)
  const out = new Set<string>()
  roots.forEach((id) => {
    deptSelfAndDescendantIds(id).forEach((x) => out.add(x))
  })
  return [...out]
}

/** target 是否落在任一覆盖根之下（含根自身） */
export function isDeptCoveredByRoots(targetDeptId: string, coverageRoots: string[] | undefined) {
  const roots = compressDeptCoverageRoots(coverageRoots)
  if (!roots.length) return false
  const chain = deptAncestorChain(targetDeptId)
  return roots.some((root) => chain.includes(root))
}

/** 列表筛选：覆盖根与筛选项是否有交集（含上下级覆盖） */
export function deptCoverageIntersects(coverageRoots: string[] | undefined, filterIds: string[]) {
  if (!filterIds.length) return true
  const roots = compressDeptCoverageRoots(coverageRoots)
  if (!roots.length) return false
  return filterIds.some(
    (fid) =>
      isDeptCoveredByRoots(fid, roots) || roots.some((root) => isDeptCoveredByRoots(root, [fid]))
  )
}