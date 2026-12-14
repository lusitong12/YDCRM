/**
 * 客响报表统计 Mock（客户回复明细）
 */

import type {
  CustomerReplyMetrics,
  HandlePendingPayload,
  HandledMessageItem,
  KexiangDictItem,
  KexiangFilterQuery,
  KexiangPageResult,
  PendingCustomerItem,
  PendingMessageItem
} from '@/types/kexiang-report'

const LAST_UPDATE = '2026-08-12 10:30:00'

export const kexiangDeptOptions: KexiangDictItem[] = [
  { id: 'd1', name: '营销中心-销售一组' },
  { id: 'd2', name: '营销中心-销售二组' },
  { id: 'd3', name: '客服中心-客服一组' }
]

export const kexiangEmployeeOptions: KexiangDictItem[] = [
  { id: 'e1', name: '张销售' },
  { id: 'e2', name: '李销售' },
  { id: 'e3', name: '王客服' },
  { id: 'e4', name: '赵销售' }
]

export const kexiangPeriodOptions: string[] = [
  '量化三星2班（新购）',
  '六星服务A班（升级）',
  '八星实战追踪班（新购）',
  '九星尊享班（升级）'
]

let pendingList: PendingCustomerItem[] = [
  {
    id: 1,
    customerId: 'C20001',
    customerName: '王明',
    customerNickname: '老王量化',
    customerGrade: 'A',
    messagePreview: '老师，今天的策略我想再确认一下仓位…',
    waitMinutes: 48,
    sendTime: '2026-08-12 09:12:08',
    timeoutStatus: 'timedOut',
    serviceDept: '营销中心-销售一组',
    serviceDeptId: 'd1',
    serviceEmployee: '张销售',
    serviceEmployeeId: 'e1',
    periodName: '量化三星2班（新购）'
  },
  {
    id: 2,
    customerId: 'C20002',
    customerName: '李芳',
    customerNickname: '芳芳',
    customerGrade: 'B',
    messagePreview: '好的，那我再看看',
    waitMinutes: 36,
    sendTime: '2026-08-12 09:30:22',
    timeoutStatus: 'timedOut',
    serviceDept: '营销中心-销售一组',
    serviceDeptId: 'd1',
    serviceEmployee: '张销售',
    serviceEmployeeId: 'e1',
    periodName: '量化三星2班（新购）'
  },
  {
    id: 3,
    customerId: 'C20003',
    customerName: '赵强',
    customerNickname: '强哥',
    customerGrade: 'A',
    messagePreview: '视频打不通，方便电话吗？',
    waitMinutes: 22,
    sendTime: '2026-08-12 09:55:01',
    timeoutStatus: 'timedOut',
    serviceDept: '营销中心-销售二组',
    serviceDeptId: 'd2',
    serviceEmployee: '李销售',
    serviceEmployeeId: 'e2',
    periodName: '六星服务A班（升级）'
  },
  {
    id: 4,
    customerId: 'C20004',
    customerName: '陈丽',
    customerNickname: '小丽',
    customerGrade: 'C',
    messagePreview: '课程回放链接发我一下谢谢',
    waitMinutes: 12,
    sendTime: '2026-08-12 10:08:44',
    timeoutStatus: 'normal',
    serviceDept: '客服中心-客服一组',
    serviceDeptId: 'd3',
    serviceEmployee: '王客服',
    serviceEmployeeId: 'e3',
    periodName: '八星实战追踪班（新购）'
  },
  {
    id: 5,
    customerId: 'C20005',
    customerName: '周杰',
    customerNickname: '阿杰',
    customerGrade: 'B',
    messagePreview: '昨晚说的升级方案细节再发一遍',
    waitMinutes: 8,
    sendTime: '2026-08-12 10:15:19',
    timeoutStatus: 'normal',
    serviceDept: '营销中心-销售一组',
    serviceDeptId: 'd1',
    serviceEmployee: '赵销售',
    serviceEmployeeId: 'e4',
    periodName: '九星尊享班（升级）'
  },
  {
    id: 6,
    customerId: 'C20006',
    customerName: '吴敏',
    customerNickname: '敏敏',
    customerGrade: 'A',
    messagePreview: '我刚才转账了，帮我确认下到账',
    waitMinutes: 5,
    sendTime: '2026-08-12 10:22:03',
    timeoutStatus: 'normal',
    serviceDept: '营销中心-销售二组',
    serviceDeptId: 'd2',
    serviceEmployee: '李销售',
    serviceEmployeeId: 'e2',
    periodName: '六星服务A班（升级）'
  }
]

const pendingMessagesMap: Record<number, PendingMessageItem[]> = {
  1: [
    {
      id: 101,
      content: '老师，今天的策略我想再确认一下仓位控制怎么做？',
      sendTime: '2026-08-12 09:12:08'
    },
    { id: 102, content: '另外昨晚那波回撤我有点慌，方便语音吗？', sendTime: '2026-08-12 09:18:33' }
  ],
  2: [{ id: 201, content: '好的，那我再看看资料，有问题再问您', sendTime: '2026-08-12 09:30:22' }],
  3: [
    { id: 301, content: '视频打不通，方便电话吗？', sendTime: '2026-08-12 09:55:01' },
    { id: 302, content: '我这边信号不太好', sendTime: '2026-08-12 09:56:12' }
  ],
  4: [{ id: 401, content: '课程回放链接发我一下谢谢', sendTime: '2026-08-12 10:08:44' }],
  5: [{ id: 501, content: '昨晚说的升级方案细节再发一遍', sendTime: '2026-08-12 10:15:19' }],
  6: [{ id: 601, content: '我刚才转账了，帮我确认下到账', sendTime: '2026-08-12 10:22:03' }]
}

const handledList: HandledMessageItem[] = [
  {
    id: 1001,
    customerId: 'C19901',
    customerName: '孙悦',
    customerNickname: '悦悦',
    messageContent: '老师在吗？关于加仓我还有疑问',
    waitMinutes: 45,
    sendTime: '2026-08-12 08:20:11',
    replyStatus: 'wecom',
    handleRemark: '',
    serviceEmployee: '张销售',
    serviceDept: '营销中心-销售一组',
    periodName: '量化三星2班（新购）'
  },
  {
    id: 1002,
    customerId: 'C19902',
    customerName: '郑凯',
    customerNickname: '凯哥',
    messageContent: '电话没打通，我再打给你',
    waitMinutes: 62,
    sendTime: '2026-08-11 15:05:40',
    replyStatus: 'outbound',
    handleRemark: '',
    serviceEmployee: '李销售',
    serviceDept: '营销中心-销售二组',
    periodName: '六星服务A班（升级）'
  },
  {
    id: 1003,
    customerId: 'C19903',
    customerName: '冯雪',
    customerNickname: '小雪',
    messageContent: '表情包消息（已过滤后仍超时处理）',
    waitMinutes: 38,
    sendTime: '2026-08-12 07:40:00',
    replyStatus: 'noNeed',
    handleRemark: '客户误发，无需回复',
    serviceEmployee: '王客服',
    serviceDept: '客服中心-客服一组',
    periodName: '八星实战追踪班（新购）'
  },
  {
    id: 1004,
    customerId: 'C19904',
    customerName: '钱进',
    customerNickname: '进哥',
    messageContent: '升级合同条款再确认下第三条',
    waitMinutes: 55,
    sendTime: '2026-08-11 11:12:09',
    replyStatus: 'wecom',
    handleRemark: '',
    serviceEmployee: '赵销售',
    serviceDept: '营销中心-销售一组',
    periodName: '九星尊享班（升级）'
  }
]

const metricsState = {
  totalResourceCount: 128,
  pendingCustomerCount: 6,
  timeoutCustomerCount: 3,
  repliedCustomerCount: 86,
  noNeedReplyCount: 4,
  avgResponseMinutes: 42
}

function formatRate(numerator: number, denominator: number): string {
  if (!denominator) return '0.0%'
  return `${((numerator / denominator) * 100).toFixed(1)}%`
}

function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h <= 0) return `${m}分`
  return `${h}小时${m}分`
}

function inDateRange(sendTime: string, query: KexiangFilterQuery) {
  if (!query.dateStart || !query.dateEnd) return true
  const day = sendTime.slice(0, 10)
  return day >= query.dateStart && day <= query.dateEnd
}

function matchFilter(
  item: {
    serviceDeptId?: string
    serviceDept?: string
    serviceEmployee: string
    periodName: string
    sendTime: string
  },
  query: KexiangFilterQuery
) {
  if (!inDateRange(item.sendTime, query)) return false
  if (query.deptId) {
    if (item.serviceDeptId) {
      if (String(query.deptId) !== item.serviceDeptId) return false
    } else if (item.serviceDept) {
      const dept = kexiangDeptOptions.find((d) => d.id === String(query.deptId))
      if (dept && item.serviceDept !== dept.name) return false
    }
  }
  if (query.employeeName && !item.serviceEmployee.includes(query.employeeName.trim())) return false
  if (query.periodName && item.periodName !== query.periodName) return false
  return true
}

/**
 * 获取客户回复明细核心指标
 */
export function getCustomerReplyMetricsMock(query: KexiangFilterQuery): CustomerReplyMetrics {
  const pending = pendingList.filter((item) => matchFilter(item, query))
  const pendingCount = pending.length
  const timeoutCount = pending.filter((item) => item.timeoutStatus === 'timedOut').length
  const consultCustomerCount =
    metricsState.repliedCustomerCount + pendingCount + metricsState.noNeedReplyCount
  return {
    totalResourceCount: metricsState.totalResourceCount,
    consultCustomerCount,
    pendingCustomerCount: pendingCount,
    timeoutCustomerCount: timeoutCount,
    timeoutRate: formatRate(timeoutCount, consultCustomerCount),
    repliedCustomerCount: metricsState.repliedCustomerCount,
    replyRate: formatRate(metricsState.repliedCustomerCount, consultCustomerCount),
    avgResponseDuration: formatDuration(metricsState.avgResponseMinutes),
    noNeedReplyCount: metricsState.noNeedReplyCount,
    lastUpdateTime: LAST_UPDATE
  }
}

/**
 * 待处理列表
 */
export function getPendingCustomerListMock(
  query: KexiangFilterQuery & {
    page: number
    pageSize: number
    nickname?: string
    timeoutStatus?: string
  }
): KexiangPageResult<PendingCustomerItem> {
  let list = pendingList.filter((item) => matchFilter(item, query))
  if (query.nickname) {
    list = list.filter((item) => item.customerNickname.includes(query.nickname!.trim()))
  }
  if (query.timeoutStatus === 'timedOut' || query.timeoutStatus === 'normal') {
    list = list.filter((item) => item.timeoutStatus === query.timeoutStatus)
  }
  list = [...list].sort((a, b) => {
    if (a.timeoutStatus !== b.timeoutStatus) {
      return a.timeoutStatus === 'timedOut' ? -1 : 1
    }
    return b.waitMinutes - a.waitMinutes
  })
  const page = Number(query.page) || 1
  const pageSize = Number(query.pageSize) || 20
  const start = (page - 1) * pageSize
  return {
    list: list.slice(start, start + pageSize),
    total: list.length,
    lastUpdateTime: LAST_UPDATE
  }
}

/**
 * 待回复消息列表
 */
export function getPendingMessagesMock(pendingId: number): PendingMessageItem[] {
  const list = pendingMessagesMap[pendingId] || []
  return [...list].sort((a, b) => (a.sendTime < b.sendTime ? 1 : -1))
}

/**
 * 超时已处理列表
 */
export function getHandledMessageListMock(
  query: KexiangFilterQuery & { page: number; pageSize: number; nickname?: string }
): KexiangPageResult<HandledMessageItem> {
  let list = handledList.filter((item) => {
    const deptId = kexiangDeptOptions.find((d) => d.name === item.serviceDept)?.id
    return matchFilter(
      {
        serviceDeptId: deptId,
        serviceDept: item.serviceDept,
        serviceEmployee: item.serviceEmployee,
        periodName: item.periodName,
        sendTime: item.sendTime
      },
      query
    )
  })
  if (query.nickname) {
    list = list.filter((item) => item.customerNickname.includes(query.nickname!.trim()))
  }
  list = [...list].sort((a, b) => (a.sendTime < b.sendTime ? 1 : -1))
  const page = Number(query.page) || 1
  const pageSize = Number(query.pageSize) || 20
  const start = (page - 1) * pageSize
  return {
    list: list.slice(start, start + pageSize),
    total: list.length,
    lastUpdateTime: LAST_UPDATE
  }
}

/**
 * 处理待回复客户
 */
export function handlePendingCustomersMock(payload: HandlePendingPayload): { success: boolean } {
  const idSet = new Set(payload.ids.map((id) => Number(id)))
  const removed = pendingList.filter((item) => idSet.has(item.id))
  pendingList = pendingList.filter((item) => !idSet.has(item.id))
  removed.forEach((item) => {
    const msgs = pendingMessagesMap[item.id] || []
    const first = msgs[msgs.length - 1]
    handledList.unshift({
      id: Date.now() + item.id,
      customerId: item.customerId,
      customerName: item.customerName,
      customerNickname: item.customerNickname,
      messageContent: first?.content || item.messagePreview,
      waitMinutes: item.waitMinutes,
      sendTime: item.sendTime,
      replyStatus: 'noNeed',
      handleRemark: payload.handleRemark,
      serviceEmployee: item.serviceEmployee,
      serviceDept: item.serviceDept,
      periodName: item.periodName
    })
    delete pendingMessagesMap[item.id]
  })
  metricsState.pendingCustomerCount = pendingList.length
  metricsState.timeoutCustomerCount = pendingList.filter(
    (i) => i.timeoutStatus === 'timedOut'
  ).length
  metricsState.noNeedReplyCount += removed.length
  return { success: true }
}

export {
  getEmployeeReplyMetricsMock,
  getEmployeeStatListMock,
  getRankListMock,
  getTimeoutDistMock,
  getTrendChartMock,
  getTrendMetricsMock,
  getUrgeEffectMock,
  urgeEmployeesMock
} from './employee-trend'
