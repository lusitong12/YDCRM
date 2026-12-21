import type { RuleDeptNode } from '@/types/mini-program-ops'

/**
 * 智能 SOP 模板 · 权限内适用部门树（与服务部门树交互一致）
 *
 * 真实组织架构为四级：业务部 → 销售部 → 组 → 小组。
 * 三个业务部同构，各自含「销售一部、销售二部」，每个销售部含「一组、二组」，
 * 每个组含「一小组、二小组」。
 *
 * 注意：三个业务部下都有名为「销售一部一组」的组，标签会重名。
 * 执行组一律用三段全名（业务一部·销售一部一组）区分，见 intelligent-sop-exec-depts.ts。
 */
function buildSalesDept(bizId: string, salesId: string, salesLabel: string): RuleDeptNode {
  return {
    id: `${bizId}-${salesId}`,
    label: salesLabel,
    children: [1, 2].map((groupNo) => {
      const groupId = `${bizId}-${salesId}-g${groupNo}`
      const groupLabel = `${salesLabel}${groupNo === 1 ? '一' : '二'}组`
      return {
        id: groupId,
        label: groupLabel,
        children: [1, 2].map((subNo) => ({
          id: `${groupId}-${subNo}`,
          label: `${groupLabel}${subNo === 1 ? '一' : '二'}小组`
        }))
      }
    })
  }
}

function buildBizDept(bizId: string, bizLabel: string): RuleDeptNode {
  return {
    id: bizId,
    label: bizLabel,
    children: [buildSalesDept(bizId, 's1', '销售一部'), buildSalesDept(bizId, 's2', '销售二部')]
  }
}

export const INTELLI_SOP_DEPT_TREE: RuleDeptNode[] = [
  buildBizDept('dept-biz1', '业务一部'),
  buildBizDept('dept-biz2', '业务二部'),
  buildBizDept('dept-biz3', '业务三部')
]

/** 历史平铺部门 id → 树节点 id（旧结构：综合部、销售运营部、销售四部） */
const LEGACY_FLAT_DEPT_MAP: Record<string, string> = {
  'd-all': 'dept-biz1',
  'd-up1': 'dept-biz1',
  'd-up2': 'dept-biz2',
  'd-mkt': 'dept-biz1',
  'dept-biz1-general': 'dept-biz1',
  'dept-biz1-sales-ops': 'dept-biz1',
  'dept-biz1-content': 'dept-biz1',
  'dept-biz1-strategy': 'dept-biz1',
  'dept-sales4': 'dept-biz1',
  'dept-sales4-g3': 'dept-biz1-s1-g1',
  'dept-sales4-g3-1': 'dept-biz1-s1-g1',
  'dept-sales4-g3-2': 'dept-biz1-s1-g1',
  'dept-biz2-g1': 'dept-biz2-s1-g1',
  'dept-biz2-g2': 'dept-biz2-s1-g2',
  'dept-biz3-g1': 'dept-biz3-s1-g1'
}

/** 「本部」节点 id 后缀：部门自身（不含下级），例如 dept-biz1#self */
export const DEPT_SELF_SUFFIX = '#self'

/** 是否为「本部」节点 id */
export function isDeptSelfId(id: string) {
  return typeof id === 'string' && id.endsWith(DEPT_SELF_SUFFIX)
}

/** 取部门基础 id（去掉 #self 后缀） */
export function deptBaseId(id: string) {
  return isDeptSelfId(id) ? id.slice(0, -DEPT_SELF_SUFFIX.length) : id
}

/** 构造部门「本部」节点 id */
export function deptSelfId(id: string) {
  return `${deptBaseId(id)}${DEPT_SELF_SUFFIX}`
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

/** 注册每个部门的「本部」节点 id 与展示名 */
walk(INTELLI_SOP_DEPT_TREE, (node) => {
  const id = String(node.id)
  const selfId = deptSelfId(id)
  deptIdSet.add(selfId)
  deptLabelByIdMap.set(selfId, `${node.label}本部`)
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

/** 适用部门展示分隔符：多个「最高部门」之间用逗号隔开 */
export const DEPT_NAME_SEPARATOR = '，'

/**
 * 取「最高部门」基础 id 列表：
 * 先做覆盖根压缩（去掉已被上级覆盖的下级），再把「本部」节点归到其所属部门，去重。
 * 同级多个则并列返回。
 */
export function highestDeptDisplayIds(ids: string[] | undefined): string[] {
  const roots = compressDeptCoverageRoots(ids)
  return [...new Set(roots.map((id) => deptBaseId(id)))]
}

/** 列表展示：所选的「最高部门」名称，多个用逗号隔开 */
export function deptNamesFromTreeIds(ids: string[]) {
  return highestDeptDisplayIds(ids)
    .map((id) => deptLabelById(id) || id)
    .join(DEPT_NAME_SEPARATOR)
}

/** 部门自身及全部下级 id（含自身、含各级「本部」节点） */
export function deptSelfAndDescendantIds(rootId: string): string[] {
  // 「本部」节点仅代表部门自身，不含下级
  if (isDeptSelfId(rootId)) return [rootId]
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
    result.push(deptSelfId(String(n.id)))
    n.children?.forEach(collect)
  }
  const root = findNode(INTELLI_SOP_DEPT_TREE)
  if (root) collect(root)
  else if (deptIdSet.has(rootId)) {
    result.push(rootId)
    result.push(deptSelfId(rootId))
  }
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
  // 「本部」节点的上级即其所属部门
  if (isDeptSelfId(id)) return deptBaseId(id)
  return parentIdByChild.get(id) ?? null
}

/** 多部门中的「最高部门」：组织树上最靠近根（祖先链最短） */
export function highestOwnerDeptId(deptIds: string[] | undefined): string {
  const bases = [...new Set(normalizeIntelliSopDeptIds(deptIds).map((id) => deptBaseId(id)))]
  if (!bases.length) return 'dept-biz1'
  let best = bases[0]
  let bestDepth = Number.POSITIVE_INFINITY
  for (const id of bases) {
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

/**
 * 适用于选择器的展示树：为每个部门注入一个「XX本部」叶子节点（排在最前）。
 * 「本部」代表部门自身（不含下级），用于「只选部门本身、不选下级」的场景。
 */
export function buildDeptTreeWithSelf(nodes: RuleDeptNode[]): RuleDeptNode[] {
  return nodes.map((n) => {
    const children = (n.children || []).map((c) => buildDeptTreeWithSelf([c])[0])
    const selfNode: RuleDeptNode = { id: deptSelfId(String(n.id)), label: `${n.label}本部` }
    return { ...n, children: [selfNode, ...children] }
  })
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

/** 部门树全部「组」层级节点（执行组来源，第三级），按树序返回 */
export function listExecGroupDeptNodes(): { id: string; label: string; bizId: string; salesId: string }[] {
  const out: { id: string; label: string; bizId: string; salesId: string }[] = []
  INTELLI_SOP_DEPT_TREE.forEach((biz) => {
    ;(biz.children || []).forEach((sales) => {
      ;(sales.children || []).forEach((group) => {
        out.push({
          id: String(group.id),
          label: group.label,
          bizId: String(biz.id),
          salesId: String(sales.id)
        })
      })
    })
  })
  return out
}

/** 组 id → 「业务部·组名」三段全名，例如 业务一部·销售一部一组 */
export function execGroupFullLabel(groupDeptId: string): string {
  const chain = deptAncestorChain(deptBaseId(groupDeptId))
  if (chain.length >= 3) {
    const bizLabel = deptLabelById(chain[0]) || chain[0]
    const groupLabel = deptLabelById(chain[chain.length - 1]) || chain[chain.length - 1]
    return `${bizLabel}·${groupLabel}`
  }
  return deptLabelById(groupDeptId) || groupDeptId
}

/** 组 id → 所属业务部 id */
export function execGroupBizDeptId(groupDeptId: string): string {
  const chain = deptAncestorChain(deptBaseId(groupDeptId))
  return chain[0] || ''
}

/** 组 id → 所属销售部 id */
export function execGroupSalesDeptId(groupDeptId: string): string {
  const chain = deptAncestorChain(deptBaseId(groupDeptId))
  return chain.length >= 3 ? chain[1] : ''
}

/**
 * 覆盖范围 → 执行组（组层级）id 列表。
 * 选到业务部/销售部时自动展开成下属每个组，各自成一条任务。
 */
export function expandCoverageToExecGroups(deptIds: string[] | undefined): string[] {
  const roots = compressDeptCoverageRoots(deptIds)
  const allGroups = listExecGroupDeptNodes()
  if (!roots.length) return allGroups.map((g) => g.id)
  const hit = allGroups.filter((g) =>
    roots.some((root) => {
      const base = deptBaseId(root)
      const chain = deptAncestorChain(g.id)
      return chain.includes(base)
    })
  )
  return hit.length ? hit.map((g) => g.id) : allGroups.map((g) => g.id)
}

/** 客户归属部门 id → 所属执行组 id（小组自动向上归到组） */
export function resolveExecGroupOfDept(deptId: string): string {
  const chain = deptAncestorChain(deptBaseId(deptId))
  // 业务部 → 销售部 → 组 → 小组，组是第三级
  if (chain.length >= 3) return chain[2]
  return chain[chain.length - 1] || deptId
}
