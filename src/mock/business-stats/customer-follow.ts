/**
 * 客户跟进数据统计 Mock（V1.2.1.1 + .11）
 */

import type {
  CustomerFollowItem,
  CustomerFollowQuery,
  PageResult
} from '@/types/business-stats'

const LAST_UPDATE = '2026-08-13 11:00:00'

export const fundAmountOptions = [
  '10万元以内',
  '10万元-30万元',
  '30万元-100万元',
  '100万元以上',
  '从未从事过金融市场投资'
]

export const sopNameOptions = ['三星新购SOP', '六星升级SOP', '八星实战SOP']

export const intentTagOptions = ['高意向', '中意向', '观望', '低意向']

/** 原型演示日（与「默认当日」筛选对齐） */
export const CUSTOMER_FOLLOW_DEMO_DATE = '2026-08-13'

function mockShot(label: string, color: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320"><rect fill="${color}" width="100%" height="100%"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#303133" font-size="22" font-family="sans-serif">${label}</text></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

const customerFollowList: CustomerFollowItem[] = [
  {
    id: 1,
    customerDetailId: 10086001,
    statDate: CUSTOMER_FOLLOW_DEMO_DATE,
    customerId: 'C10086001',
    customerName: '王明',
    customerNickname: '老王量化',
    periodName: '量化三星2班（新购）',
    stageName: '理念期',
    fundAmount: '30万元-100万元',
    talkMinutes: 15.5,
    screenshotUrls: [mockShot('沟通截图 1', '#d9ecff'), mockShot('沟通截图 2', '#e1f3d8')],
    firstKickOrder: '是',
    noQuoteReason: '-',
    noPayReason: '资金周转中',
    intentTags: '高意向',
    intentMatch: {
      tagName: '高意向',
      allMetrics: ['沟通时长', '是否首次踢单', '资金量', '今日是否报价'],
      groups: [
        {
          groupName: '条件组1',
          metrics: [
            { metricName: '沟通时长', value: '≥ 10 分钟' },
            { metricName: '是否首次踢单', value: '是' }
          ]
        },
        {
          groupName: '条件组2',
          metrics: [
            { metricName: '资金量', value: '30万元-100万元 / 100万元以上' },
            { metricName: '今日是否报价', value: '是' }
          ]
        }
      ]
    },
    callRecords: [
      {
        callTime: `${CUSTOMER_FOLLOW_DEMO_DATE} 10:12:00`,
        channel: '外呼',
        callDirection: '去电',
        connected: '是',
        minutes: 9.3
      },
      {
        callTime: `${CUSTOMER_FOLLOW_DEMO_DATE} 15:40:00`,
        channel: '企微',
        callDirection: '来电',
        connected: '是',
        minutes: 6.2
      }
    ],
    sopName: '三星新购SOP',
    serviceDept: '营销中心-销售一组-销售一组2小组',
    serviceDeptId: 201,
    serviceSales: '张销售',
    serviceSalesId: 1001
  },
  {
    id: 2,
    customerDetailId: 10086003,
    statDate: CUSTOMER_FOLLOW_DEMO_DATE,
    customerId: 'C10086003',
    customerName: '赵强',
    customerNickname: '强哥',
    periodName: '六星服务A班（升级）',
    stageName: '售卖期',
    fundAmount: '100万元以上',
    talkMinutes: 22.0,
    screenshotUrls: [],
    firstKickOrder: '否',
    noQuoteReason: '需再观察行情',
    noPayReason: '-',
    intentTags: '中意向',
    intentMatch: {
      tagName: '中意向',
      allMetrics: ['沟通时长', '今日是否理念传递', '资金量'],
      groups: [
        {
          groupName: '条件组1',
          metrics: [
            { metricName: '沟通时长', value: '≥ 5 分钟' },
            { metricName: '今日是否理念传递', value: '是' },
            { metricName: '资金量', value: '100万元以上' }
          ]
        }
      ]
    },
    callRecords: [
      {
        callTime: `${CUSTOMER_FOLLOW_DEMO_DATE} 09:05:00`,
        channel: '外呼',
        callDirection: '去电',
        connected: '否',
        minutes: 0
      },
      {
        callTime: `${CUSTOMER_FOLLOW_DEMO_DATE} 11:20:00`,
        channel: '外呼',
        callDirection: '去电',
        connected: '是',
        minutes: 14.5
      },
      {
        callTime: `${CUSTOMER_FOLLOW_DEMO_DATE} 16:08:00`,
        channel: '企微',
        callDirection: '去电',
        connected: '是',
        minutes: 7.5
      }
    ],
    sopName: '六星升级SOP',
    serviceDept: '营销中心-销售二组-销售二组1小组',
    serviceDeptId: 202,
    serviceSales: '刘销售',
    serviceSalesId: 1002
  },
  {
    id: 3,
    customerDetailId: 10086005,
    statDate: CUSTOMER_FOLLOW_DEMO_DATE,
    customerId: 'C10086005',
    customerName: '周磊',
    customerNickname: '磊子',
    periodName: '量化三星2班（新购）',
    stageName: '理念期',
    fundAmount: '10万元-30万元',
    talkMinutes: 0,
    screenshotUrls: [mockShot('沟通截图', '#fdf6ec')],
    firstKickOrder: '否',
    noQuoteReason: '未到报价环节',
    noPayReason: '-',
    intentTags: '观望',
    intentMatch: {
      tagName: '观望',
      allMetrics: ['沟通时长', '资金量'],
      groups: [
        {
          groupName: '条件组1',
          metrics: [
            { metricName: '沟通时长', value: '< 5 分钟' },
            { metricName: '资金量', value: '10万元-30万元' }
          ]
        }
      ]
    },
    callRecords: [],
    sopName: '三星新购SOP',
    serviceDept: '营销中心-销售一组-销售一组2小组',
    serviceDeptId: 201,
    serviceSales: '张销售',
    serviceSalesId: 1001
  }
]

function paginate(list: CustomerFollowItem[], page: number, pageSize: number): PageResult<CustomerFollowItem> {
  const start = (page - 1) * pageSize
  return {
    list: list.slice(start, start + pageSize),
    total: list.length,
    lastUpdateTime: LAST_UPDATE
  }
}

/** 查询客户跟进数据统计 */
export function queryCustomerFollowMock(params: CustomerFollowQuery): PageResult<CustomerFollowItem> {
  let list = [...customerFollowList]
  if (params.dateStart) list = list.filter((i) => i.statDate >= params.dateStart!)
  if (params.dateEnd) list = list.filter((i) => i.statDate <= params.dateEnd!)
  if (params.periodName) list = list.filter((i) => i.periodName === params.periodName)
  if (params.stageNames?.length) {
    list = list.filter((i) => params.stageNames!.includes(i.stageName))
  }
  if (params.firstKickOrder) list = list.filter((i) => i.firstKickOrder === params.firstKickOrder)
  if (params.sopNames?.length) list = list.filter((i) => params.sopNames!.includes(i.sopName))
  if (params.intentTags?.length) {
    list = list.filter((i) => params.intentTags!.some((tag) => i.intentTags.includes(tag)))
  }
  if (params.serviceDept) list = list.filter((i) => i.serviceDept === params.serviceDept)
  if (params.fundAmount) list = list.filter((i) => i.fundAmount === params.fundAmount)
  if (params.salesName) list = list.filter((i) => i.serviceSales.includes(params.salesName!))
  if (params.customerKeyword) {
    const kw = params.customerKeyword
    list = list.filter((i) => {
      if (i.customerId === kw) return true
      return i.customerName.includes(kw) || i.customerNickname.includes(kw)
    })
  }
  // 日期降序 → 服务部门ID降序 → 销售人员ID降序
  list.sort((a, b) => {
    if (a.statDate !== b.statDate) return a.statDate < b.statDate ? 1 : -1
    if (a.serviceDeptId !== b.serviceDeptId) return b.serviceDeptId - a.serviceDeptId
    return b.serviceSalesId - a.serviceSalesId
  })
  return paginate(list, params.page, params.pageSize)
}

