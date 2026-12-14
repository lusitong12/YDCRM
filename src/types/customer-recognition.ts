/** 客户认可日志 */

export type RecognitionUpdateType = 'manual' | 'ai'

export type RecognitionType =
  | 'express'
  | 'high_precision'
  | 'quant'

export type RecognitionStatus = 'recognized' | 'not_recognized'

export interface CustomerRecognitionItem {
  id: number
  customerName: string
  /** 脱敏手机号 */
  mobile: string
  updateType: RecognitionUpdateType
  recognitionType: RecognitionType
  recognitionStatus: RecognitionStatus
  classId: number
  className: string
  updateTime: string
  /** 备注；AI 更新时为捕捉内容 */
  remark: string
}

export interface CustomerRecognitionQuery {
  page?: number
  pageSize?: number
  customer?: string
  recognitionType?: RecognitionType | ''
  classId?: number | string
  updateType?: RecognitionUpdateType | ''
  updateTimeStart?: string
  updateTimeEnd?: string
}

export interface PageResult<T> {
  list: T[]
  total: number
}

export const RECOGNITION_TYPE_LABEL: Record<RecognitionType, string> = {
  express: '表达认可',
  high_precision: '高精尖理念认可',
  quant: '量化理念认可'
}

export const UPDATE_TYPE_LABEL: Record<RecognitionUpdateType, string> = {
  manual: '手动',
  ai: 'AI'
}

export const RECOGNITION_STATUS_LABEL: Record<RecognitionStatus, string> = {
  recognized: '已认可',
  not_recognized: '未认可'
}
