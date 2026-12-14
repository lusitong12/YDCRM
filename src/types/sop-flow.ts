/** 销售 SOP · 环节设置 / 子流程 */

export type FlowNodeKind = 'start' | 'end' | 'stage' | 'node' | 'event' | 'behavior'

export interface SopFlowTimeRange {
  /** 直播第 N 天 */
  liveDay: number
  /** before | after | same */
  mode: 'before' | 'after' | 'same'
  offsetDays: number
}

export interface SopStageCard {
  id: string
  name: string
  description: string
  start: SopFlowTimeRange
  end: SopFlowTimeRange
  nodes: SopNodeCard[]
}

export interface SopNodeCard {
  id: string
  name: string
  description: string
  /** HH:mm */
  startTime: string
  /** HH:mm */
  endTime: string
  /** 子流程图 */
  subFlow?: SopSubFlowGraph
}

export interface SopMainFlow {
  sopId: number
  stages: SopStageCard[]
  dirty?: boolean
}

export type SubFlowCardType = 'event' | 'manual_behavior' | 'system_behavior'

export interface SopSubFlowCard {
  id: string
  type: SubFlowCardType
  refId: number
  name: string
  summary: string
  x: number
  y: number
  seq: number
}

export interface SopSubFlowEdge {
  id: string
  from: string
  to: string
}

export interface SopSubFlowGraph {
  cards: SopSubFlowCard[]
  edges: SopSubFlowEdge[]
}

export function formatLiveDayRange(r: SopFlowTimeRange): string {
  const day = `直播第${r.liveDay}天`
  if (r.mode === 'same') return day
  const prefix = r.mode === 'before' ? '前' : '后'
  return `${day}${prefix}${Math.abs(r.offsetDays)}天`
}

export function emptySubFlow(): SopSubFlowGraph {
  return { cards: [], edges: [] }
}

export function createId(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
}

/** 校验子流程：出入线连通 + 无环；空图抛错 */
export function assertValidSubFlow(graph: SopSubFlowGraph, allowEmpty = false) {
  const { cards, edges } = graph
  if (!cards.length) {
    if (allowEmpty) return
    throw new Error('请绑定启用的行为/事件')
  }
  const ids = new Set(cards.map((c) => c.id))
  const outs = new Map<string, number>()
  const ins = new Map<string, number>()
  cards.forEach((c) => {
    outs.set(c.id, 0)
    ins.set(c.id, 0)
  })
  edges.forEach((e) => {
    if (!ids.has(e.from) || !ids.has(e.to)) throw new Error('连线指向无效节点')
    outs.set(e.from, (outs.get(e.from) || 0) + 1)
    ins.set(e.to, (ins.get(e.to) || 0) + 1)
  })
  if (cards.length > 1) {
    for (const c of cards) {
      const outN = outs.get(c.id) || 0
      const inN = ins.get(c.id) || 0
      if (outN === 0 && inN === 0) {
        throw new Error('所有事件/行为须有出入连线')
      }
    }
    const sources = cards.filter((c) => (ins.get(c.id) || 0) === 0)
    const sinks = cards.filter((c) => (outs.get(c.id) || 0) === 0)
    if (!sources.length || !sinks.length) {
      throw new Error('所有事件/行为须有出入连线')
    }
    for (const c of cards) {
      const outN = outs.get(c.id) || 0
      const inN = ins.get(c.id) || 0
      const isSource = inN === 0
      const isSink = outN === 0
      if (!isSource && !isSink && (outN === 0 || inN === 0)) {
        throw new Error('所有事件/行为须有出入连线')
      }
      if (isSource && outN === 0) throw new Error('所有事件/行为须有出入连线')
      if (isSink && inN === 0) throw new Error('所有事件/行为须有出入连线')
    }
  }
  const adj = new Map<string, string[]>()
  cards.forEach((c) => adj.set(c.id, []))
  edges.forEach((e) => adj.get(e.from)!.push(e.to))
  const visiting = new Set<string>()
  const visited = new Set<string>()
  function dfs(u: string): boolean {
    if (visiting.has(u)) return true
    if (visited.has(u)) return false
    visiting.add(u)
    for (const v of adj.get(u) || []) {
      if (dfs(v)) return true
    }
    visiting.delete(u)
    visited.add(u)
    return false
  }
  for (const c of cards) {
    if (dfs(c.id)) throw new Error('不能存在环路')
  }
}
