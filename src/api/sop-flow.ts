/**
 * SOP 环节 / 子流程 API
 */

import type { SopMainFlow, SopSubFlowGraph } from '@/types/sop-flow'
import {
  addNodeMock,
  addStageMock,
  copyNodeMock,
  copyStageMock,
  deleteNodeMock,
  deleteStageMock,
  getSopMainFlowMock,
  getSubFlowMock,
  saveSopMainFlowMock,
  saveSubFlowMock
} from '@/mock/sop-flow'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

function mockResponse<T>(data: T) {
  return new Promise<{ code: number; data: T; message: string }>((resolve) => {
    setTimeout(() => resolve({ code: 200, data, message: 'success' }), 220)
  })
}

function runMock<T>(fn: () => T) {
  try {
    return mockResponse(fn())
  } catch (error: any) {
    return Promise.reject(error)
  }
}

/** 获取 SOP 主流程 */
export function fetchSopMainFlow(sopId: number) {
  if (USE_MOCK) return runMock(() => getSopMainFlowMock(sopId))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 保存主流程 */
export function saveSopMainFlow(payload: SopMainFlow) {
  if (USE_MOCK) return runMock(() => saveSopMainFlowMock(payload))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 新增环节 */
export function addSopStage(sopId: number) {
  if (USE_MOCK) return runMock(() => addStageMock(sopId))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 复制环节 */
export function copySopStage(sopId: number, stageId: string) {
  if (USE_MOCK) return runMock(() => copyStageMock(sopId, stageId))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 删除环节 */
export function deleteSopStage(sopId: number, stageId: string) {
  if (USE_MOCK) return runMock(() => deleteStageMock(sopId, stageId))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 新增节点 */
export function addSopNode(sopId: number, stageId: string) {
  if (USE_MOCK) return runMock(() => addNodeMock(sopId, stageId))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 复制节点 */
export function copySopNode(sopId: number, stageId: string, nodeId: string) {
  if (USE_MOCK) return runMock(() => copyNodeMock(sopId, stageId, nodeId))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 删除节点 */
export function deleteSopNode(sopId: number, stageId: string, nodeId: string) {
  if (USE_MOCK) return runMock(() => deleteNodeMock(sopId, stageId, nodeId))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 获取子流程 */
export function fetchSubFlow(sopId: number, nodeId: string) {
  if (USE_MOCK) return runMock(() => getSubFlowMock(sopId, nodeId))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 保存子流程 */
export function saveSubFlow(sopId: number, nodeId: string, graph: SopSubFlowGraph) {
  if (USE_MOCK) return runMock(() => saveSubFlowMock(sopId, nodeId, graph))
  return Promise.reject(new Error('请开启 Mock 模式'))
}
