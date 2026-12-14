/**
 * 企微同步引擎 Mock 种子（固定数据）
 */

import type { TagDictItem, WecomEngineSyncLog, WecomSyncStrategy } from '@/types/wecom-sync-engine'
import { calcStrategyStatus } from '@/types/wecom-sync-engine'
import { bizDeptOptions } from '@/mock/sales-intent/store'

export { bizDeptOptions }

export const intentTagDict: TagDictItem[] = [
  { id: 'it1', name: '超S+', type: 'intent' },
  { id: 'it2', name: 'A1', type: 'intent' },
  { id: 'it3', name: '意向强烈', type: 'intent' },
  { id: 'it4', name: '有意向', type: 'intent' },
  { id: 'it5', name: '观望', type: 'intent' },
  { id: 'it6', name: '低意向', type: 'intent' }
]

export const otherTagDict: TagDictItem[] = [
  { id: 'ot1', name: '今日冒泡', type: 'other' },
  { id: 'ot2', name: '已入群', type: 'other' },
  { id: 'ot3', name: '约第一节', type: 'other' },
  { id: 'ot4', name: '高意向跟进', type: 'other' },
  { id: 'ot5', name: '体验课学员', type: 'other' },
  { id: 'ot6', name: '回流客户', type: 'other' }
]

function withStatus(item: Omit<WecomSyncStrategy, 'status'>): WecomSyncStrategy {
  return {
    ...item,
    status: calcStrategyStatus(item.validityType, item.validFrom, item.validTo)
  }
}

let nextStrategyId = 4
let nextLogId = 7

export function allocStrategyId() {
  return nextStrategyId++
}

export function allocLogId() {
  return nextLogId++
}

export const strategyList: WecomSyncStrategy[] = [
  withStatus({
    id: 1,
    name: '备注全量同步',
    audience: '全部客户',
    audienceTagIds: [],
    syncFrequency: 'realtime',
    deptIds: ['d2', 'd3'],
    deptNames: ['营销服务中心-销售服务部', '营销服务中心-销售服务部-销售一部'],
    paths: ['remark'],
    remarkFields: ['crm_nickname', 'wecom_nickname'],
    remarkUpdateRule: 'overwrite',
    descFields: [],
    descUpdateRule: 'overwrite',
    tags: [],
    validityType: 'permanent',
    validFrom: null,
    validTo: null,
    syncStatus: 'success',
    lastSyncTime: '2026-08-11 10:20:00',
    createBy: '管理员',
    createTime: '2026-07-01 09:00:00',
    operateBy: '管理员',
    operateTime: '2026-08-11 10:20:00',
    updateTime: '2026-08-11 10:20:00',
    updateBy: '管理员'
  }),
  withStatus({
    id: 2,
    name: '描述增量同步',
    audience: '超S+、A1',
    audienceTagIds: ['it1', 'it2'],
    syncFrequency: 'hourly',
    deptIds: ['d3'],
    deptNames: ['营销服务中心-销售服务部-销售一部'],
    paths: ['description'],
    remarkFields: [],
    remarkUpdateRule: 'overwrite',
    descFields: ['crm_nickname', 'customer_id'],
    descUpdateRule: 'append',
    tags: [],
    validityType: 'custom',
    validFrom: '2026-09-01 00:00:00',
    validTo: '2026-12-31 23:59:59',
    syncStatus: 'idle',
    createBy: '运营小李',
    createTime: '2026-07-15 14:00:00',
    operateBy: '运营小李',
    operateTime: '2026-08-01 08:00:00',
    updateTime: '2026-08-01 08:00:00',
    updateBy: '运营小李'
  }),
  withStatus({
    id: 3,
    name: '标签同步策略',
    audience: '意向强烈、有意向',
    audienceTagIds: ['it3', 'it4'],
    syncFrequency: 'daily',
    deptIds: ['d4'],
    deptNames: ['客服中心-客服一组'],
    paths: ['tag'],
    remarkFields: [],
    remarkUpdateRule: 'overwrite',
    descFields: [],
    descUpdateRule: 'overwrite',
    tags: [
      { id: 'it3', name: '意向强烈', type: 'intent' },
      { id: 'ot1', name: '今日冒泡', type: 'other' },
      { id: 'ot3', name: '约第一节', type: 'other' }
    ],
    validityType: 'custom',
    validFrom: '2026-06-01 00:00:00',
    validTo: '2026-07-31 23:59:59',
    syncStatus: 'success',
    lastSyncTime: '2026-07-30 18:00:00',
    createBy: '管理员',
    createTime: '2026-06-01 10:00:00',
    operateBy: '管理员',
    operateTime: '2026-07-30 18:00:00',
    updateTime: '2026-07-30 18:00:00',
    updateBy: '管理员'
  })
]

export const syncLogList: WecomEngineSyncLog[] = [
  {
    id: 1,
    strategyId: 1,
    wecomPath: 'remark',
    originalValue: '老备注',
    syncedValue: '张三｜小张',
    expectedValue: '张三｜小张',
    truncated: false,
    serviceDept: '营销服务中心-销售服务部-销售一部',
    serviceSales: '张销售',
    updateTime: '2026-08-11 10:20:01'
  },
  {
    id: 2,
    strategyId: 1,
    wecomPath: 'remark',
    originalValue: '李四备注很长很长很长很长很长很长很长很长',
    syncedValue: '李四｜李四儿',
    expectedValue: '李四｜李四儿｜额外尾缀内容超长被截',
    truncated: true,
    serviceDept: '营销服务中心-销售服务部',
    serviceSales: '李销售',
    updateTime: '2026-08-11 10:20:05'
  },
  {
    id: 3,
    strategyId: 2,
    wecomPath: 'description',
    originalValue: '已约课',
    syncedValue: '已约课王五｜C1003',
    expectedValue: '已约课王五｜C1003',
    truncated: false,
    serviceDept: '营销服务中心-销售服务部-销售一部',
    serviceSales: '张销售',
    updateTime: '2026-08-10 15:30:00'
  },
  {
    id: 4,
    strategyId: 3,
    wecomPath: 'tag',
    originalValue: '观望',
    syncedValue: '意向强烈、今日冒泡、约第一节',
    expectedValue: '意向强烈、今日冒泡、约第一节',
    truncated: false,
    serviceDept: '客服中心-客服一组',
    serviceSales: '王客服',
    updateTime: '2026-07-30 18:00:10'
  },
  {
    id: 5,
    strategyId: 3,
    wecomPath: 'tag',
    originalValue: '无',
    syncedValue: '意向强烈、今日冒泡',
    expectedValue: '意向强烈、今日冒泡、约第一节、高意向跟进',
    truncated: true,
    serviceDept: '客服中心-客服一组',
    serviceSales: '王客服',
    updateTime: '2026-07-28 11:12:00'
  },
  {
    id: 6,
    strategyId: 1,
    wecomPath: 'remark',
    originalValue: '',
    syncedValue: '赵六｜六六',
    expectedValue: '赵六｜六六',
    truncated: false,
    serviceDept: '营销服务中心-销售服务部-销售一部',
    serviceSales: '李销售',
    updateTime: '2026-08-09 09:00:00'
  }
]
