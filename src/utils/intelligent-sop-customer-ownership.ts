import dayjs from 'dayjs'
import {
  getIntelliSopMockNow,
  getTermRecencyDate,
  isTermCompleted,
  isTermInProgress
} from '@/constants/intelligent-sop-term-calendar'
import type { SopPlanStartExecMode, SopTemplateScope } from '@/types/intelligent-sop'
import { termLabelById } from '@/constants/intelligent-sop-template-scope'

/**
 * 客户 → 期次的唯一归属判定。
 *
 * 铁律：一个客户在任何时刻有且只有一条归属记录，落在唯一一个期次上。
 * 判定规则（单段，不做任何「在期优先」兜底）：
 *   取该客户全部进班记录中**进班时间最晚**的那一期，然后判断这一期是否已完期。
 *
 * 由此自动得到两条业务结论：
 *   - 客户进了新期次，归属立刻切到新期次，旧期次的模板不再执行；
 *   - 新期次结束后客户没再进班，归属停在该期次，此时该期已完期，落入「库存 SOP」。
 *
 * 注意：不再有「仍有在期期次时归在期期次」的兜底，因为那会导致
 * 「客户最近进的是已完期期次，却被判回旧的在期期次」这种与事实相反的结果。
 */
export type CustomerTermMembership = {
  /** 客户 id */
  customerId: string
  /** 归属期次 id */
  termId: string
  /** 进班时间，归属判定的唯一依据 */
  joinTime: string
}

export type CustomerOwnership = {
  customerId: string
  termId: string
  joinTime: string
  /** 归属期次此刻是否在期（未完期） */
  inProgress: boolean
  /** 归属期次是否已完期 */
  completed: boolean
  /** 该客户的全部进班记录（用于解释「为什么归到这一期次」） */
  memberships: CustomerTermMembership[]
}

/** 在同一期次里重复进班时，取最晚一次的进班时间 */
function latestJoinPerTerm(memberships: CustomerTermMembership[]) {
  const byTerm = new Map<string, CustomerTermMembership>()
  for (const m of memberships) {
    if (!m.termId) continue
    const prev = byTerm.get(m.termId)
    if (!prev || String(m.joinTime || '') > String(prev.joinTime || '')) {
      byTerm.set(m.termId, m)
    }
  }
  return [...byTerm.values()]
}

/** 取「进班时间最晚」的一条；时间相同则取期次锚点日期更新的那一期 */
function pickLatestByJoinTime(rows: CustomerTermMembership[]): CustomerTermMembership | null {
  if (!rows.length) return null
  return (
    [...rows].sort((a, b) => {
      const ja = String(a.joinTime || '')
      const jb = String(b.joinTime || '')
      if (ja !== jb) return jb.localeCompare(ja)
      const ra = getTermRecencyDate(a.termId) || ''
      const rb = getTermRecencyDate(b.termId) || ''
      if (ra !== rb) return rb.localeCompare(ra)
      return rows.indexOf(b) - rows.indexOf(a)
    })[0] ?? null
  )
}

/**
 * 解析客户唯一归属。
 * @param memberships 该客户的全部进班记录
 * @param now 判定时刻（原型演示日）
 */
export function resolveCustomerOwnership(
  memberships: CustomerTermMembership[],
  now = getIntelliSopMockNow()
): CustomerOwnership | null {
  const rows = latestJoinPerTerm(memberships)
  if (!rows.length) return null

  // 单段判定：全部记录里取进班最晚的一期，再判这一期是否完期
  const picked = pickLatestByJoinTime(rows)
  if (!picked) return null

  return {
    customerId: picked.customerId,
    termId: picked.termId,
    joinTime: picked.joinTime,
    inProgress: isTermInProgress(picked.termId, now),
    completed: isTermCompleted(picked.termId, now),
    memberships: rows
  }
}

/** 批量解析，返回按 customerId 索引的唯一归属表 */
export function resolveAllCustomerOwnership(
  allMemberships: CustomerTermMembership[],
  now = getIntelliSopMockNow()
): Map<string, CustomerOwnership> {
  const grouped = new Map<string, CustomerTermMembership[]>()
  for (const m of allMemberships) {
    if (!m.customerId) continue
    const list = grouped.get(m.customerId)
    if (list) list.push(m)
    else grouped.set(m.customerId, [m])
  }
  const result = new Map<string, CustomerOwnership>()
  for (const [customerId, rows] of grouped) {
    const own = resolveCustomerOwnership(rows, now)
    if (own) result.set(customerId, own)
  }
  return result
}

/**
 * 五关判定：模板是否对「该客户」命中。任一关不通过即淘汰。
 *
 * 第 1 关 期次池：由模板适用范围（课程类型 / 期型 / 期次范围）圈出候选期次集合；
 * 第 2 关 客户归属：客户的唯一归属期次必须落在候选期次集合内（只认最近一个期次，不做兜底）；
 * 第 3 关 完期状态：归属期次的完期状态必须等于模板「是否完期」（结束日当天仍算在期）；
 * 第 4 关 客户条件：圈选条件 / 部门 / 性别；
 * 第 5 关 触发方式：是否已到触发时点（由调度层判断，本函数只做前四关）。
 */
export type SopCustomerMatchInput = {
  ownership: CustomerOwnership
  /** 模板适用范围内的候选期次 id 集合（第 1 关结果） */
  candidateTermIds: Set<string>
  scope: Pick<SopTemplateScope, 'isCompletedTerm' | 'termCompletedState' | 'termTypes'>
  /** 第 4 关结果：由客户条件求值给出 */
  meetsAudience: boolean
}

export type SopCustomerMatchResult = {
  hit: boolean
  /** 被淘汰的关卡序号 1–4；0 表示全部通过 */
  failedGate: 0 | 1 | 2 | 3 | 4
  reason: string
}

export function matchTemplateForCustomer(input: SopCustomerMatchInput): SopCustomerMatchResult {
  const { ownership, candidateTermIds, scope, meetsAudience } = input

  if (!candidateTermIds.size) {
    return { hit: false, failedGate: 1, reason: '模板适用范围内没有可扫描的期次' }
  }
  if (!candidateTermIds.has(ownership.termId)) {
    return {
      hit: false,
      failedGate: 2,
      reason: `客户归属期次 ${ownership.termId} 不在模板适用范围内（只认最近一个期次，不做兜底）`
    }
  }

  // 第 3 关 完期状态：期次状态（已完期 / 未完期）与客户归属期次是否一致
  const expectCompleted =
    scope.termCompletedState
      ? scope.termCompletedState === 'completed'
      : scope.isCompletedTerm === 'yes'
  if (ownership.completed !== expectCompleted) {
    return {
      hit: false,
      failedGate: 3,
      reason: expectCompleted
        ? '模板要求已完期客户，但客户最近一次进班的期次仍未完期'
        : '模板要求未完期客户，但客户最近一次进班的期次已完期'
    }
  }

  if (!meetsAudience) {
    return { hit: false, failedGate: 4, reason: '客户不满足圈选条件 / 部门 / 性别' }
  }

  return { hit: true, failedGate: 0, reason: '命中' }
}

/**
 * 生成时归属期次：任务在「内容生成提醒时间」生成，同时解析客户唯一归属期次并圈定名单。
 *
 * 名单与归属期次在生成这一刻首次圈定，此后名单进入「动态复核期」：
 * - 生成后 → 发送前 10 分钟：每轮扫描重跑五关（期次池 / 唯一归属 / 期次状态 / 客户条件 / 触发时点），
 *   任一关不再通过（如客户进新期次、期次状态变化、条件不满足、被拉黑 / 删好友）→ 该客户标记
 *   「已失效」、不发送，但**不删除**，并记录失效时间与失效原因。
 * - 到「发送前 10 分钟」名单冻结：此后不再复核、不再改判，按当前有效名单发送。
 * 多日 SOP 逐日生成，每天到点只生成当天子任务，并在生成时圈定当天名单、各自独立进入动态复核期。
 */
export type SopLockedTermInput = {
  /** 有进班记录、参与归属判定的客户数 */
  judgedCount: number
  /** 解析出唯一归属的客户数 */
  ownedCount: number
}

export type SopLockedTermResult = {
  locked: boolean
  /** 未锁定原因，仅 locked=false 时有值 */
  reason?: string
}

export function resolveLockedTermName(input: SopLockedTermInput): SopLockedTermResult {
  if (!input.judgedCount) {
    return { locked: false, reason: '客户无进班记录，解析不出唯一归属期次' }
  }
  if (input.ownedCount < input.judgedCount) {
    return { locked: false, reason: '部分客户无进班记录，归属期次不完整' }
  }
  return { locked: true }
}

/** 两类触发的时间基准：期历锚点 vs 客户事件锚点 */
export function isTermCalendarAnchoredMode(mode: SopPlanStartExecMode) {
  return mode === 'inbound_start' || mode === 'inbound_end' || mode === 'class_open'
}

/** 演示：判断进班时间是否早于某个日期（用于「最近一个期次」解释文案） */
export function formatOwnershipExplain(own: CustomerOwnership) {
  const join = own.joinTime ? dayjs(own.joinTime).format('YYYY-MM-DD HH:mm') : '—'
  const state = own.completed ? '已完期' : own.inProgress ? '在期' : '未开始'
  return `归属期次 ${termLabelById(own.termId)}（${state}），进班时间 ${join}`
}
