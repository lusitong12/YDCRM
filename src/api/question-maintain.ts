import request from '@/utils/http'
import {
  deleteQuestionMaintainMock,
  fetchQuestionMaintainListMock,
  saveQuestionMaintainMock,
  setQuestionMaintainStatusMock
} from '@/mock/question-maintain'
import type {
  QuestionMaintainItem,
  QuestionMaintainQuery,
  QuestionMaintainSave,
  QuestionStatus
} from '@/types/question-maintain'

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

/**
 * 问题维护列表
 * GET /engine-config/question-maintain/list
 */
export function fetchQuestionMaintainList(query: QuestionMaintainQuery) {
  if (USE_MOCK) return mockResponse(() => fetchQuestionMaintainListMock(query))
  return request.get<{ list: QuestionMaintainItem[]; total: number }>({
    url: '/engine-config/question-maintain/list',
    params: query
  })
}

/**
 * 新增或更新问题
 * POST /engine-config/question-maintain/save
 */
export function saveQuestionMaintain(payload: QuestionMaintainSave) {
  if (USE_MOCK) return mockResponse(() => saveQuestionMaintainMock(payload))
  return request.post<QuestionMaintainItem>({
    url: '/engine-config/question-maintain/save',
    data: payload
  })
}

/**
 * 启用或禁用问题
 * POST /engine-config/question-maintain/status
 */
export function setQuestionMaintainStatus(id: string, status: QuestionStatus) {
  if (USE_MOCK) return mockResponse(() => setQuestionMaintainStatusMock(id, status))
  return request.post<QuestionMaintainItem>({
    url: '/engine-config/question-maintain/status',
    data: { id, status }
  })
}

/**
 * 删除问题
 * POST /engine-config/question-maintain/delete
 */
export function deleteQuestionMaintain(id: string) {
  if (USE_MOCK) return mockResponse(() => deleteQuestionMaintainMock(id))
  return request.post<boolean>({
    url: '/engine-config/question-maintain/delete',
    data: { id }
  })
}
