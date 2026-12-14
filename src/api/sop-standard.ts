import request from '@/utils/http'
import {
  deleteStrategyMock,
  fetchBatchDetailMock,
  fetchBatchesMock,
  fetchCircleCustomersMock,
  fetchMomentsTasksMock,
  fetchPublishedStrategiesMock,
  fetchStrategiesMock,
  manualSendMock,
  saveMomentsTaskMock,
  saveStrategyMock,
  setStrategyStatusMock,
  simulateSendMock
} from '@/mock/sop-standard'
import type {
  CircleCustomer,
  CircleQuery,
  SopBatch,
  SopBatchDetail,
  SopBatchQuery,
  SopMaterial,
  SopStrategy,
  SopMomentsTask,
  SopStrategyQuery,
  SopStrategySave,
  StrategyStatus
} from '@/types/sop-standard'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

function mockResponse<T>(task: () => T) {
  return new Promise<{ code: number; data: T; message: string }>((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve({ code: 200, data: task(), message: 'success' })
      } catch (error) {
        reject(error)
      }
    }, 300)
  })
}

/** 策略列表。GET /new-workbench/sop-standard/strategies */
export function fetchStrategies(query: SopStrategyQuery) {
  if (USE_MOCK) return mockResponse(() => fetchStrategiesMock(query))
  return request.get<{ list: SopStrategy[]; total: number }>({
    url: '/new-workbench/sop-standard/strategies',
    params: query
  })
}

/** 保存策略。POST /new-workbench/sop-standard/strategy/save */
export function saveStrategy(payload: SopStrategySave) {
  if (USE_MOCK) return mockResponse(() => saveStrategyMock(payload))
  return request.post<SopStrategy>({
    url: '/new-workbench/sop-standard/strategy/save',
    data: payload
  })
}

/** 删除策略。POST /new-workbench/sop-standard/strategy/delete */
export function deleteStrategy(id: string) {
  if (USE_MOCK) return mockResponse(() => deleteStrategyMock(id))
  return request.post<void>({ url: '/new-workbench/sop-standard/strategy/delete', data: { id } })
}

/** 发布或撤回策略。POST /new-workbench/sop-standard/strategy/status */
export function setStrategyStatus(id: string, status: StrategyStatus) {
  if (USE_MOCK) return mockResponse(() => setStrategyStatusMock(id, status))
  return request.post<SopStrategy>({
    url: '/new-workbench/sop-standard/strategy/status',
    data: { id, status }
  })
}

/** 模拟到点发送。POST /new-workbench/sop-standard/strategy/simulate */
export function simulateStrategySend(id: string) {
  if (USE_MOCK) return mockResponse(() => simulateSendMock(id))
  return request.post<SopBatch>({
    url: '/new-workbench/sop-standard/strategy/simulate',
    data: { id }
  })
}

/** 已发布策略。GET /new-workbench/sop-standard/strategies/published */
export function fetchPublishedStrategies() {
  if (USE_MOCK) return mockResponse(() => fetchPublishedStrategiesMock())
  return request.get<SopStrategy[]>({ url: '/new-workbench/sop-standard/strategies/published' })
}

/** 可圈选客户。GET /new-workbench/sop-standard/customers */
export function fetchCircleCustomers(query: CircleQuery) {
  if (USE_MOCK) return mockResponse(() => fetchCircleCustomersMock(query))
  return request.get<CircleCustomer[]>({
    url: '/new-workbench/sop-standard/customers',
    params: query
  })
}

/** 手动圈选发送。POST /new-workbench/sop-standard/manual-send */
export function manualSend(strategyId: string, customerIds: string[], materials: SopMaterial[]) {
  if (USE_MOCK) return mockResponse(() => manualSendMock(strategyId, customerIds, materials))
  return request.post<SopBatch>({
    url: '/new-workbench/sop-standard/manual-send',
    data: { strategyId, customerIds, materials }
  })
}

/** 发送批次。GET /new-workbench/sop-standard/batches */
export function fetchBatches(query: SopBatchQuery) {
  if (USE_MOCK) return mockResponse(() => fetchBatchesMock(query))
  return request.get<{ list: SopBatch[]; total: number }>({
    url: '/new-workbench/sop-standard/batches',
    params: query
  })
}

/** 批次明细。GET /new-workbench/sop-standard/batches/:id */
export function fetchBatchDetail(id: string) {
  if (USE_MOCK) return mockResponse(() => fetchBatchDetailMock(id))
  return request.get<SopBatchDetail>({ url: `/new-workbench/sop-standard/batches/${id}` })
}

/** 朋友圈任务。GET /new-workbench/sop-standard/moments */
export function fetchMomentsTasks(query: { name: string; status: '' | 'draft' | 'published' }) {
  if (USE_MOCK) return mockResponse(() => fetchMomentsTasksMock(query))
  return request.get<SopMomentsTask[]>({
    url: '/new-workbench/sop-standard/moments',
    params: query
  })
}

/** 保存朋友圈任务。POST /new-workbench/sop-standard/moments/save */
export function saveMomentsTask(
  payload: Omit<SopMomentsTask, 'id' | 'updatedAt'> & { id?: string }
) {
  if (USE_MOCK) return mockResponse(() => saveMomentsTaskMock(payload))
  return request.post<SopMomentsTask>({
    url: '/new-workbench/sop-standard/moments/save',
    data: payload
  })
}
