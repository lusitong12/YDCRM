import {
  SOP_EXEC_DEPT_OPTIONS,
  execGroupSalesDeptIdByName
} from '@/constants/intelligent-sop-exec-depts'
import { SOP_TASK_GEN_REMIND_ROLE_LABEL } from '@/constants/intelligent-sop-task-gen-remind'
import type { SopTaskGenRemindRole } from '@/types/intelligent-sop'

/**
 * 待审核任务 · 审核归属组织
 *
 * 生成待审核任务时：一个「任务 + 执行组」生成一条数据。
 *
 * 审核权规则：
 * 1. 该组主管是**默认审核人**（必有，不可取消）。
 * 2. 业务经理（本业务部）、业务总监（全公司）作为上级，**可代审**；
 *    主管与上级之间谁先审谁生效，列表只显示一个审核状态。
 * 3. 「提醒角色」勾了哪个角色，就提醒谁；勾上级只**追加**代审权，不替换主管。
 */

/** 组织层级：组 → 业务部 → 中心 */
export type SopReviewOrgLevel = 'group' | 'biz' | 'center'

export interface SopReviewOrgNode {
  id: string
  label: string
  level: SopReviewOrgLevel
  children?: SopReviewOrgNode[]
}

const TREE_BIZ_LABELS = ['业务一部', '业务二部', '业务三部']
const TREE_SALES_LABELS = ['销售一部', '销售二部']
const TREE_GROUP_LABELS = ['一组', '二组']

/** 审核组织树：中心 → 业务部 → 组（与适用部门树同构，只展开到组层级） */
export const SOP_REVIEW_ORG_TREE: SopReviewOrgNode[] = [
  {
    id: 'rev-center',
    label: '销售中心',
    level: 'center',
    children: TREE_BIZ_LABELS.map((bizLabel, bi) => ({
      id: `rev-biz${bi + 1}`,
      label: bizLabel,
      level: 'biz' as SopReviewOrgLevel,
      children: TREE_SALES_LABELS.flatMap((salesLabel, si) =>
        TREE_GROUP_LABELS.map((groupLabel, gi) => ({
          id: `rev-biz${bi + 1}-s${si + 1}-g${gi + 1}`,
          label: `${salesLabel}${groupLabel}`,
          level: 'group' as SopReviewOrgLevel
        }))
      )
    }))
  }
]

export type { SopTaskGenRemindRole }

/** 组织成员（Mock）：所在部门 + 担任角色 */
export interface SopReviewPerson {
  name: string
  role: SopTaskGenRemindRole
  /** 组织树节点 id */
  deptId: string
  deptName: string
}

const BIZ_LABELS = TREE_BIZ_LABELS
const SALES_LABELS = TREE_SALES_LABELS
const GROUP_LABELS = TREE_GROUP_LABELS

/**
 * 人员编排（Mock）：每组件一位主管；每业务部一位经理；全公司一位总监。
 * 主管姓名按「业务部-销售部-组」顺序编排，便于验收时核对。
 */
const SUPERVISOR_NAMES = [
  ['周志远', '吴迪', '郑海涛', '钱程'],
  ['孙立群', '马晓东', '朱文斌', '胡悦'],
  ['林保国', '高伟强', '何建军', '罗晓峰']
]

const MANAGER_NAMES = ['徐建国', '曹明辉', '袁志刚']
const DIRECTOR_NAME = '宋文华'

function groupNodeId(bizIdx: number, salesIdx: number, groupIdx: number) {
  return `rev-biz${bizIdx + 1}-s${salesIdx + 1}-g${groupIdx + 1}`
}

/** 全部组主管 + 业务经理 + 业务总监 */
export const SOP_REVIEW_PERSONS: SopReviewPerson[] = (() => {
  const out: SopReviewPerson[] = []
  BIZ_LABELS.forEach((bizLabel, bi) => {
    SALES_LABELS.forEach((salesLabel, si) => {
      GROUP_LABELS.forEach((groupLabel, gi) => {
        const nodeId = groupNodeId(bi, si, gi)
        const role: SopTaskGenRemindRole = si === 0 ? 'upgrade_supervisor' : 'new_purchase_supervisor'
        out.push({
          name: SUPERVISOR_NAMES[bi][si * 2 + gi],
          role,
          deptId: nodeId,
          deptName: `${bizLabel}·${salesLabel}${groupLabel}`
        })
      })
    })
    out.push({
      name: MANAGER_NAMES[bi],
      role: 'business_manager',
      deptId: `rev-biz${bi + 1}`,
      deptName: bizLabel
    })
  })
  out.push({
    name: DIRECTOR_NAME,
    role: 'business_director',
    deptId: 'rev-center',
    deptName: '销售中心'
  })
  return out
})()

/** 执行组全名（业务一部·销售一部一组）→ 组织树组节点 id */
export const SOP_REVIEW_GROUP_NODE_ID: Record<string, string> = (() => {
  const map: Record<string, string> = {}
  BIZ_LABELS.forEach((bizLabel, bi) => {
    SALES_LABELS.forEach((salesLabel, si) => {
      GROUP_LABELS.forEach((groupLabel, gi) => {
        map[`${bizLabel}·${salesLabel}${groupLabel}`] = groupNodeId(bi, si, gi)
      })
    })
  })
  return map
})()

const reviewNodeById = new Map<string, SopReviewOrgNode>()
const reviewParentId = new Map<string, string | null>()

function indexReviewOrg(nodes: SopReviewOrgNode[], parentId: string | null = null) {
  nodes.forEach((node) => {
    reviewNodeById.set(node.id, node)
    reviewParentId.set(node.id, parentId)
    if (node.children?.length) indexReviewOrg(node.children, node.id)
  })
}

indexReviewOrg(SOP_REVIEW_ORG_TREE)

export function reviewOrgNodeById(id: string) {
  return reviewNodeById.get(id)
}

/** 组节点 → 所属业务部节点 id（业务经理就近取人的依据） */
export function reviewBizNodeIdOfGroup(groupNodeId: string): string {
  let cur: string | null = groupNodeId
  const guard = new Set<string>()
  while (cur && !guard.has(cur)) {
    guard.add(cur)
    const node = reviewNodeById.get(cur)
    if (node?.level === 'biz') return node.id
    cur = reviewParentId.get(cur) ?? null
  }
  return ''
}

export interface SopReviewerCandidate {
  name: string
  role: SopTaskGenRemindRole
  roleLabel: string
  deptId: string
  deptName: string
  level: SopReviewOrgLevel
}

export interface SopReviewerResolution {
  /** 执行组全名 */
  groupName: string
  /** 组在组织树上的节点 id */
  groupNodeId: string
  /** 默认审核人：该组主管 */
  reviewerName: string
  reviewerDeptId: string
  reviewerDeptName: string
  role: SopTaskGenRemindRole
  roleLabel: string
  /** 上级可代审人（业务经理、业务总监），按层级由近到远 */
  deputies: SopReviewerCandidate[]
  /** 整条链路都无组长主管的人 */
  fallback: boolean
}

/**
 * 解析某执行组的审核人。
 * 默认审核人固定为该组主管；业务经理（本业务部）与业务总监作为可代审人追加。
 */
export function resolveSopReviewerByGroup(groupName: string): SopReviewerResolution {
  const group = groupName || SOP_EXEC_DEPT_OPTIONS[0]
  const groupNodeId = SOP_REVIEW_GROUP_NODE_ID[group] || ''
  const supervisor = SOP_REVIEW_PERSONS.find((p) => p.deptId === groupNodeId) || null
  const bizNodeId = groupNodeId ? reviewBizNodeIdOfGroup(groupNodeId) : ''
  const deputies: SopReviewerCandidate[] = []

  if (bizNodeId) {
    const manager = SOP_REVIEW_PERSONS.find(
      (p) => p.deptId === bizNodeId && p.role === 'business_manager'
    )
    if (manager) {
      deputies.push({
        name: manager.name,
        role: manager.role,
        roleLabel: SOP_TASK_GEN_REMIND_ROLE_LABEL[manager.role],
        deptId: manager.deptId,
        deptName: manager.deptName,
        level: 'biz'
      })
    }
  }
  const director = SOP_REVIEW_PERSONS.find((p) => p.role === 'business_director')
  if (director) {
    deputies.push({
      name: director.name,
      role: director.role,
      roleLabel: SOP_TASK_GEN_REMIND_ROLE_LABEL[director.role],
      deptId: director.deptId,
      deptName: director.deptName,
      level: 'center'
    })
  }

  if (!supervisor) {
    return {
      groupName: group,
      groupNodeId,
      reviewerName: '待指定',
      reviewerDeptId: '',
      reviewerDeptName: '—',
      role: 'business_director',
      roleLabel: SOP_TASK_GEN_REMIND_ROLE_LABEL.business_director,
      deputies,
      fallback: true
    }
  }

  return {
    groupName: group,
    groupNodeId,
    reviewerName: supervisor.name,
    reviewerDeptId: supervisor.deptId,
    reviewerDeptName: supervisor.deptName,
    role: supervisor.role,
    roleLabel: SOP_TASK_GEN_REMIND_ROLE_LABEL[supervisor.role],
    deputies,
    fallback: false
  }
}

/** 审核人展示：周志远（升级主管） */
export function formatSopReviewerDisplay(res: SopReviewerResolution) {
  if (res.fallback) return '待指定'
  return `${res.reviewerName}（${res.roleLabel}）`
}

/** 审核人来源说明：本组审核（业务一部·销售一部一组）+ 上级可代审 */
export function sopReviewerSourceLabel(res: SopReviewerResolution) {
  if (res.fallback) return '本组未配置组长主管，需人工指定'
  const base = `本组审核（${res.reviewerDeptName}）`
  if (!res.deputies.length) return base
  const dep = res.deputies.map((d) => `${d.name}（${d.roleLabel}）`).join('、')
  return `${base}，上级可代审：${dep}`
}

/** 主管 + 全部可代审人（去重，按层级由近到远） */
export function sopReviewCandidates(res: SopReviewerResolution): SopReviewerCandidate[] {
  const list: SopReviewerCandidate[] = []
  if (!res.fallback) {
    list.push({
      name: res.reviewerName,
      role: res.role,
      roleLabel: res.roleLabel,
      deptId: res.reviewerDeptId,
      deptName: res.reviewerDeptName,
      level: 'group'
    })
  }
  res.deputies.forEach((d) => {
    if (!list.some((x) => x.name === d.name && x.role === d.role)) list.push(d)
  })
  return list
}

/** 按提醒角色筛出应提醒的人（可多选）：主管 + 勾选的上级角色 */
export function sopRemindTargets(
  res: SopReviewerResolution,
  remindRoles: SopTaskGenRemindRole[] | undefined
): SopReviewerCandidate[] {
  const roles = remindRoles?.length ? remindRoles : []
  const all = sopReviewCandidates(res)
  if (!roles.length) return all.filter((c) => c.level === 'group')
  return all.filter((c) => {
    if (c.level === 'group') return true
    return roles.includes(c.role)
  })
}

/** 执行组列表（一个任务按组各生成一条待审核数据） */
export function sopReviewGroups(): string[] {
  return [...SOP_EXEC_DEPT_OPTIONS]
}

/** 校验某执行组的审核人是否齐全（用于 mock 数据自检） */
export function isExecGroupReviewReady(groupName: string): boolean {
  const res = resolveSopReviewerByGroup(groupName)
  return !res.fallback
}

/** 执行组全名 → 所属销售部（升级主管/新购主管判定的转出） */
export { execGroupSalesDeptIdByName }
