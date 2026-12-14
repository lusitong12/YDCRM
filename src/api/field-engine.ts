/**
 * 字段引擎 API
 */

import type {
  CreatePagePayload,
  MasterListParams,
  MasterPage,
  PageInstance,
  PageListParams,
  SaveFieldsPayload
} from '@/types/field-engine'
import {
  createPageMock,
  deletePageMock,
  getMasterDetailMock,
  getMasterListMock,
  getMasterOptionsMock,
  getPageDetailMock,
  getPageListMock,
  nextFieldIdMock,
  saveMasterFieldsMock,
  savePageFieldsMock
} from '@/mock/field-engine'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

function mockResponse<T>(data: T) {
  return new Promise<{ code: number; data: T; message: string }>((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve({ code: 200, data, message: 'success' })
      } catch (e) {
        reject(e)
      }
    }, 280)
  })
}

function runMock<T>(fn: () => T) {
  try {
    return mockResponse(fn())
  } catch (error) {
    return Promise.reject(error)
  }
}

/** 母版列表（按名称查询） */
export function fetchMasterList(params: MasterListParams) {
  if (USE_MOCK) return runMock(() => getMasterListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 母版下拉选项 */
export function fetchMasterOptions() {
  if (USE_MOCK) return runMock(() => getMasterOptionsMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 母版详情 */
export function fetchMasterDetail(id: number) {
  if (USE_MOCK) return runMock(() => getMasterDetailMock(id))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 保存母版字段设置 */
export function saveMasterFields(payload: SaveFieldsPayload) {
  if (USE_MOCK) return runMock(() => saveMasterFieldsMock(payload))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 页面管理列表（名称/母版/部门） */
export function fetchPageList(params: PageListParams) {
  if (USE_MOCK) return runMock(() => getPageListMock(params))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 页面详情 */
export function fetchPageDetail(id: number) {
  if (USE_MOCK) return runMock(() => getPageDetailMock(id))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 新增页面实例 */
export function createPageInstance(payload: CreatePagePayload) {
  if (USE_MOCK) return runMock(() => createPageMock(payload))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 保存页面字段设置 */
export function savePageFields(payload: SaveFieldsPayload) {
  if (USE_MOCK) return runMock(() => savePageFieldsMock(payload))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 删除页面实例 */
export function deletePageInstance(id: number) {
  if (USE_MOCK) return runMock(() => deletePageMock(id))
  return Promise.reject(new Error('请开启 Mock 模式'))
}

/** 生成新字段 ID */
export function createFieldId() {
  if (USE_MOCK) return runMock(() => nextFieldIdMock())
  return Promise.reject(new Error('请开启 Mock 模式'))
}

export type { MasterPage, PageInstance }
