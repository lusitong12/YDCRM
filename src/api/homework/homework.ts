/**
 * 作业管理 API
 */

import request from '@/utils/http'
import type { Homework, HomeworkFormData, HomeworkListParams } from '@/types/homework/homework'
import {
  addHomeworkMock,
  copyHomeworkMock,
  deleteHomeworkMock,
  getHomeworkClassOptionsMock,
  getHomeworkDetailMock,
  getHomeworkListMock,
  getHomeworkStudentOptionsMock,
  publishHomeworkMock,
  updateHomeworkMock,
  withdrawHomeworkMock
} from '@/mock/homework/homework'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

const mockDelay = <T>(data: T) =>
  new Promise<{ code: number; data: T; message: string }>((resolve) => {
    setTimeout(() => {
      resolve({ code: 200, data, message: 'success' })
    }, 300)
  })

const mockReject = (message: string) =>
  new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error(message)), 300)
  })

/**
 * 获取作业列表
 */
export function getHomeworkList(params: HomeworkListParams) {
  if (USE_MOCK) {
    return mockDelay(getHomeworkListMock(params))
  }

  return request.get<{ list: Homework[]; total: number }>({
    url: '/admin/homework/list',
    params
  })
}

/**
 * 获取作业详情
 */
export function getHomeworkDetail(id: number) {
  if (USE_MOCK) {
    const detail = getHomeworkDetailMock(id)
    if (!detail) {
      return mockReject('作业不存在')
    }
    return mockDelay(detail)
  }

  return request.get<Homework>({
    url: `/admin/homework/detail/${id}`
  })
}

/**
 * 新增作业
 */
export function addHomework(data: HomeworkFormData) {
  if (USE_MOCK) {
    return mockDelay(addHomeworkMock(data))
  }

  return request.post<Homework>({
    url: '/admin/homework/add',
    data
  })
}

/**
 * 更新作业
 */
export function updateHomework(id: number, data: HomeworkFormData) {
  if (USE_MOCK) {
    try {
      return mockDelay(updateHomeworkMock(id, data))
    } catch (error) {
      return mockReject((error as Error).message)
    }
  }

  return request.put<Homework>({
    url: `/admin/homework/update/${id}`,
    data
  })
}

/**
 * 删除作业
 */
export function deleteHomework(id: number) {
  if (USE_MOCK) {
    try {
      deleteHomeworkMock(id)
      return mockDelay(true)
    } catch (error) {
      return mockReject((error as Error).message)
    }
  }

  return request.del({
    url: `/admin/homework/delete/${id}`
  })
}

/**
 * 复制作业
 */
export function copyHomework(id: number) {
  if (USE_MOCK) {
    try {
      return mockDelay(copyHomeworkMock(id))
    } catch (error) {
      return mockReject((error as Error).message)
    }
  }

  return request.post<Homework>({
    url: `/admin/homework/copy/${id}`
  })
}

/**
 * 发布作业
 */
export function publishHomework(id: number) {
  if (USE_MOCK) {
    try {
      return mockDelay(publishHomeworkMock(id))
    } catch (error) {
      return mockReject((error as Error).message)
    }
  }

  return request.post<Homework>({
    url: `/admin/homework/publish/${id}`
  })
}

/**
 * 撤回作业
 */
export function withdrawHomework(id: number) {
  if (USE_MOCK) {
    try {
      return mockDelay(withdrawHomeworkMock(id))
    } catch (error) {
      return mockReject((error as Error).message)
    }
  }

  return request.post<Homework>({
    url: `/admin/homework/withdraw/${id}`
  })
}

/**
 * 获取期次选项
 */
export function getHomeworkClassOptions() {
  if (USE_MOCK) {
    return mockDelay(getHomeworkClassOptionsMock())
  }

  return request.get<{ id: number; name: string; studentCount: number }[]>({
    url: '/admin/homework/class-options'
  })
}

/**
 * 获取学员选项
 */
export function getHomeworkStudentOptions() {
  if (USE_MOCK) {
    return mockDelay(getHomeworkStudentOptionsMock())
  }

  return request.get<{ id: number; name: string; classId: number }[]>({
    url: '/admin/homework/student-options'
  })
}
