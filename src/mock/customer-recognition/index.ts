/**
 * 客户认可日志 Mock
 */

import type {
  CustomerRecognitionItem,
  CustomerRecognitionQuery,
  PageResult
} from '@/types/customer-recognition'

const list: CustomerRecognitionItem[] = [
  {
    id: 1,
    customerName: '张三',
    mobile: '138****1001',
    updateType: 'ai',
    recognitionType: 'express',
    recognitionStatus: 'recognized',
    classId: 1,
    className: '量化三星2班（升级）',
    updateTime: '2026-08-11 09:20:00',
    remark: '老师讲得太好了，我完全认同这个思路。后面我会按这个方法练习。'
  },
  {
    id: 2,
    customerName: '李四',
    mobile: '139****2002',
    updateType: 'manual',
    recognitionType: 'quant',
    recognitionStatus: 'recognized',
    classId: 1,
    className: '量化三星2班（升级）',
    updateTime: '2026-08-11 10:05:00',
    remark: '跟进时客户口头确认认可量化理念'
  },
  {
    id: 3,
    customerName: '王五',
    mobile: '137****3003',
    updateType: 'ai',
    recognitionType: 'high_precision',
    recognitionStatus: 'recognized',
    classId: 2,
    className: '六星服务A班（升级）',
    updateTime: '2026-08-10 16:40:00',
    remark: '老师，量化理念这块能再展开讲讲吗？我对高精尖部分特别感兴趣。'
  },
  {
    id: 4,
    customerName: '赵六',
    mobile: '136****4004',
    updateType: 'manual',
    recognitionType: 'express',
    recognitionStatus: 'not_recognized',
    classId: 3,
    className: '新购体验5班',
    updateTime: '2026-08-09 14:12:00',
    remark: '客户表示暂不认可，需继续培育'
  },
  {
    id: 5,
    customerName: '陈七',
    mobile: '135****5005',
    updateType: 'ai',
    recognitionType: 'quant',
    recognitionStatus: 'recognized',
    classId: 2,
    className: '六星服务A班（升级）',
    updateTime: '2026-08-08 20:10:00',
    remark: '听完今晚的分享，我确实更认可你们的方法了。'
  },
  {
    id: 6,
    customerName: '周八',
    mobile: '134****6006',
    updateType: 'manual',
    recognitionType: 'high_precision',
    recognitionStatus: 'recognized',
    classId: 1,
    className: '量化三星2班（升级）',
    updateTime: '2026-08-07 11:30:00',
    remark: ''
  }
]

function paginate<T>(rows: T[], page = 1, pageSize = 20): PageResult<T> {
  const p = Number(page) || 1
  const size = Number(pageSize) || 20
  const start = (p - 1) * size
  return { list: rows.slice(start, start + size), total: rows.length }
}

/** 客户认可日志列表（按更新时间降序） */
export function getCustomerRecognitionListMock(params: CustomerRecognitionQuery) {
  let rows = [...list].sort((a, b) => (a.updateTime < b.updateTime ? 1 : -1))
  const keyword = params.customer?.trim()
  if (keyword) {
    rows = rows.filter(
      (i) => i.customerName.includes(keyword) || i.mobile.includes(keyword)
    )
  }
  if (params.recognitionType) {
    rows = rows.filter((i) => i.recognitionType === params.recognitionType)
  }
  if (params.classId) {
    rows = rows.filter((i) => i.classId === Number(params.classId))
  }
  if (params.updateType) {
    rows = rows.filter((i) => i.updateType === params.updateType)
  }
  if (params.updateTimeStart) {
    rows = rows.filter((i) => i.updateTime >= `${params.updateTimeStart} 00:00:00`)
  }
  if (params.updateTimeEnd) {
    rows = rows.filter((i) => i.updateTime <= `${params.updateTimeEnd} 23:59:59`)
  }
  return paginate(rows, params.page, params.pageSize)
}

/** 期次下拉（去重） */
export function getCustomerRecognitionClassOptionsMock() {
  const map = new Map<number, string>()
  list.forEach((i) => map.set(i.classId, i.className))
  return Array.from(map.entries()).map(([id, name]) => ({ id, name }))
}
