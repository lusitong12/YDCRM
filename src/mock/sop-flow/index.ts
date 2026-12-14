/**
 * SOP 环节 / 子流程 Mock
 */

import type { SopMainFlow, SopNodeCard, SopStageCard, SopSubFlowGraph } from '@/types/sop-flow'
import { assertValidSubFlow, createId, emptySubFlow } from '@/types/sop-flow'
import { rebuildSopRefFlags } from './rebuild-refs'
import { defaultNode, defaultStage, ensureSopFlow, sopFlowDb } from './store'

function cloneFlow(flow: SopMainFlow): SopMainFlow {
  return JSON.parse(JSON.stringify(flow)) as SopMainFlow
}

export function getSopMainFlowMock(sopId: number): SopMainFlow {
  return cloneFlow(ensureSopFlow(sopId))
}

export function saveSopMainFlowMock(payload: SopMainFlow) {
  if (!payload.sopId) throw new Error('SOP无效')
  if (!payload.stages?.length) throw new Error('请完善环节/节点信息')
  for (const stage of payload.stages) {
    if (!stage.name?.trim() || !stage.description?.trim()) {
      throw new Error('请完善环节/节点信息')
    }
    if (!stage.nodes?.length) throw new Error('请完善环节/节点信息')
    for (const node of stage.nodes) {
      if (!node.name?.trim() || !node.description?.trim()) {
        throw new Error('请完善环节/节点信息')
      }
      if (!node.startTime || !node.endTime || node.endTime <= node.startTime) {
        throw new Error('请完善环节/节点信息')
      }
      if (node.subFlow?.cards?.length) {
        assertValidSubFlow(node.subFlow, true)
      }
    }
  }
  sopFlowDb[payload.sopId] = cloneFlow({ ...payload, dirty: false })
  rebuildSopRefFlags()
  return sopFlowDb[payload.sopId]
}

export function addStageMock(sopId: number) {
  const flow = ensureSopFlow(sopId)
  flow.stages.push(defaultStage(`环节${flow.stages.length + 1}`))
  return cloneFlow(flow)
}

export function copyStageMock(sopId: number, stageId: string) {
  const flow = ensureSopFlow(sopId)
  const idx = flow.stages.findIndex((s) => s.id === stageId)
  if (idx < 0) throw new Error('环节不存在')
  const source = flow.stages[idx]
  const copied: SopStageCard = JSON.parse(JSON.stringify(source))
  copied.id = createId('stage')
  copied.name = `${source.name}（副本）`
  copied.nodes = copied.nodes.map((n) => ({
    ...n,
    id: createId('node'),
    subFlow: n.subFlow ? JSON.parse(JSON.stringify(n.subFlow)) : emptySubFlow()
  }))
  flow.stages.splice(idx + 1, 0, copied)
  rebuildSopRefFlags()
  return cloneFlow(flow)
}

export function deleteStageMock(sopId: number, stageId: string) {
  const flow = ensureSopFlow(sopId)
  if (flow.stages.length <= 1) throw new Error('至少保留一个环节')
  flow.stages = flow.stages.filter((s) => s.id !== stageId)
  rebuildSopRefFlags()
  return cloneFlow(flow)
}

export function addNodeMock(sopId: number, stageId: string) {
  const flow = ensureSopFlow(sopId)
  const stage = flow.stages.find((s) => s.id === stageId)
  if (!stage) throw new Error('环节不存在')
  stage.nodes.push(defaultNode(`节点${stage.nodes.length + 1}`))
  return cloneFlow(flow)
}

export function copyNodeMock(sopId: number, stageId: string, nodeId: string) {
  const flow = ensureSopFlow(sopId)
  const stage = flow.stages.find((s) => s.id === stageId)
  if (!stage) throw new Error('环节不存在')
  const idx = stage.nodes.findIndex((n) => n.id === nodeId)
  if (idx < 0) throw new Error('节点不存在')
  const source = stage.nodes[idx]
  const copied: SopNodeCard = JSON.parse(JSON.stringify(source))
  copied.id = createId('node')
  copied.name = `${source.name}（副本）`
  copied.subFlow = source.subFlow
    ? JSON.parse(JSON.stringify(source.subFlow))
    : emptySubFlow()
  stage.nodes.splice(idx + 1, 0, copied)
  rebuildSopRefFlags()
  return cloneFlow(flow)
}

export function deleteNodeMock(sopId: number, stageId: string, nodeId: string) {
  const flow = ensureSopFlow(sopId)
  const stage = flow.stages.find((s) => s.id === stageId)
  if (!stage) throw new Error('环节不存在')
  if (stage.nodes.length <= 1) throw new Error('环节内至少保留一个节点')
  stage.nodes = stage.nodes.filter((n) => n.id !== nodeId)
  rebuildSopRefFlags()
  return cloneFlow(flow)
}

export function getSubFlowMock(sopId: number, nodeId: string): {
  stageName: string
  node: SopNodeCard
} {
  const flow = ensureSopFlow(sopId)
  for (const stage of flow.stages) {
    const node = stage.nodes.find((n) => n.id === nodeId)
    if (node) {
      if (!node.subFlow) node.subFlow = emptySubFlow()
      return {
        stageName: stage.name,
        node: JSON.parse(JSON.stringify(node))
      }
    }
  }
  throw new Error('节点不存在')
}

export function saveSubFlowMock(sopId: number, nodeId: string, graph: SopSubFlowGraph) {
  assertValidSubFlow(graph)
  const flow = ensureSopFlow(sopId)
  for (const stage of flow.stages) {
    const node = stage.nodes.find((n) => n.id === nodeId)
    if (node) {
      node.subFlow = JSON.parse(JSON.stringify(graph))
      rebuildSopRefFlags()
      return { success: true }
    }
  }
  throw new Error('节点不存在')
}

/** 初始化时按流程图回写引用标记 */
rebuildSopRefFlags()
