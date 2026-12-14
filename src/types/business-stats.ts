/** 业务统计模块类型定义（对齐 CRM 销售报表 V1.2.1 正式发布合并版） */

export type YesNoText = '是' | '否' | '-'

export interface PageResult<T> {
  list: T[]
  total: number
  lastUpdateTime: string
}

/** 催到课客户明细（V1.2.1.3 + .7 + .10 + .11） */
export interface UrgeCustomerItem {
  id: number
  customerId: string
  customerName: string
  customerNickname: string
  periodName: string
  classDate: string
  lessonStartTime: string
  courseName: string
  resourceType: '当期资源' | '库存资源'
  clicked: YesNoText
  reserved: YesNoText
  attended: YesNoText
  liveAttended: YesNoText
  replayAttended: YesNoText
  liveWatchMinutes: number
  replayWatchMinutes: number
  latestCallMinutes: number
  latestCallTime: string
  /** 公众号消息推送-是否点击 */
  mpClicked: YesNoText
  /** AI外呼-是否拨打 */
  aiCalled: YesNoText
  /** AI外呼-是否接听 */
  aiAnswered: YesNoText
  /** AI外呼-是否预约 */
  aiReserved: YesNoText
  /** 手动跟进-是否跟进 */
  manualFollowed: YesNoText
  /** 手动跟进-是否预约 */
  manualReserved: YesNoText
  /** APP课程入口-是否点击 */
  appClicked: YesNoText
  /** PC课程入口-是否点击 */
  pcClicked: YesNoText
  /** 小程序课程入口-是否点击 */
  miniClicked: YesNoText
  serviceDept: string
  serviceSales: string
}

export interface UrgeCustomerQuery {
  periodName?: string
  classDate?: string
  courseName?: string
  clicked?: string
  reserved?: string
  attended?: string
  liveAttended?: string
  replayAttended?: string
  resourceType?: string
  liveWatchMin?: number
  liveWatchMax?: number
  replayWatchMin?: number
  replayWatchMax?: number
  callTimeStart?: string
  callTimeEnd?: string
  callDurationMin?: number
  callDurationMax?: number
  serviceDept?: string
  salesName?: string
  customerKeyword?: string
  page: number
  pageSize: number
}

/** 催到课课次明细（V1.2.1.4 + .11） */
export interface UrgeSessionItem {
  id: number
  periodName: string
  classDate: string
  lessonStartTime: string
  courseName: string
  serviceDept: string
  serviceSales: string
  totalResources: number
  totalClicked: number
  totalReserved: number
  notReserved: number
  totalAttended: number
  liveAttended: number
  replayAttended: number
  notAttended: number
  mpClickCount: number
  aiCallCount: number
  aiAnswerCount: number
  aiReserveCount: number
  manualFollowCount: number
  manualReserveCount: number
  appClickCount: number
  pcClickCount: number
  miniClickCount: number
}

export interface UrgeSessionQuery {
  dimension: 'lesson' | 'sales'
  periodName?: string
  classDate?: string
  courseName?: string
  serviceDept?: string
  salesName?: string
  page: number
  pageSize: number
}

/** 客户跟进-通话明细行（V1.2.1.1） */
export interface CustomerFollowCallRecord {
  callTime: string
  /** 外呼 / 企微 */
  channel: '外呼' | '企微'
  /** 来电 / 去电 */
  callDirection: '来电' | '去电'
  connected: YesNoText
  /** 分钟，保留两位小数 */
  minutes: number
}

/** 意向分层-用户满足条件（左指标 / 右条件组） */
export interface IntentMatchMetricValue {
  metricName: string
  value: string
}

export interface IntentMatchConditionGroup {
  groupName: string
  metrics: IntentMatchMetricValue[]
}

export interface IntentMatchDetail {
  tagName: string
  /** 左侧：该标签涉及的全部指标 */
  allMetrics: string[]
  /** 右侧：条件组及命中值 */
  groups: IntentMatchConditionGroup[]
}

/** 客户跟进数据统计（V1.2.1.1 + .11 期次名称） */
export interface CustomerFollowItem {
  id: number
  /** 跳转客户详情用 */
  customerDetailId: number
  statDate: string
  customerId: string
  customerName: string
  customerNickname: string
  /** 列表展示「期次名称」（文档原「班级名称」，V1.2.1.11 更名） */
  periodName: string
  stageName: string
  fundAmount: string
  talkMinutes: number
  screenshotUrls: string[]
  firstKickOrder: YesNoText
  noQuoteReason: string
  noPayReason: string
  intentTags: string
  intentMatch: IntentMatchDetail | null
  callRecords: CustomerFollowCallRecord[]
  sopName: string
  serviceDept: string
  serviceDeptId: number
  serviceSales: string
  serviceSalesId: number
}

export interface CustomerFollowQuery {
  page: number
  pageSize: number
  dateStart?: string
  dateEnd?: string
  periodName?: string
  stageNames?: string[]
  firstKickOrder?: string
  sopNames?: string[]
  intentTags?: string[]
  serviceDept?: string
  salesName?: string
  fundAmount?: string
  customerKeyword?: string
}

/** 工作执行统计维度（V1.2.1.2） */
export type WorkStatDimension = 'level1' | 'level2' | 'level3' | 'level4' | 'employee'

/** 资源标签页：全部 / 当期 / 库存 */
export type WorkResourceTab = 'all' | 'current' | 'stock'

export interface WorkClassOption {
  name: string
  /** 班级理念课次数量，用于动态「看理念N」列 */
  conceptLessonCount: number
}

export interface WorkDeptNode {
  id: number
  label: string
  children?: WorkDeptNode[]
}

export interface WorkExecutionQuery {
  page: number
  pageSize: number
  dateStart?: string
  dateEnd?: string
  deptId?: number | ''
  salesName?: string
  /** 理念：单选班级名；售卖：多选 */
  className?: string
  classNames?: string[]
  dimension?: WorkStatDimension
  resourceTab?: WorkResourceTab
}

/** 理念指标块（随全部/当期/库存切换口径） */
export interface ConceptWorkMetrics {
  wechatCount: number
  wechatRate: string
  accountCount: number
  accountRate: string
  todayFirstConcept: number
  totalFirstConcept: number
  firstConceptRate: string
  todaySecondConcept: number
  totalSecondConcept: number
  secondConceptRate: string
  viewConceptCounts: number[]
  viewConceptRates: string[]
}

/** 理念工作执行数据统计行 */
export interface ConceptWorkItem {
  id: number
  statDate: string
  deptL1: string
  deptL2: string
  deptL3: string
  deptL4: string
  salesName: string
  salesId: number
  deptId: number
  className: string
  totalResource: number
  currentResource: number
  stockResource: number
  metricsAll: ConceptWorkMetrics
  metricsCurrent: ConceptWorkMetrics
  metricsStock: ConceptWorkMetrics
}

/** 售卖指标块 */
export interface SalesWorkMetrics {
  todayQuoteCount: number
  roundQuoteCount: number
  todayOrderCount: number
  totalOrderCount: number
  todayPerformance: number
  totalPerformance: number
  intentCustomerCount: number
  totalQuoteRate: string
  totalOrderRate: string
  quoteConvertRate: string
}

/** 售卖工作执行数据统计行 */
export interface SalesWorkItem {
  id: number
  statDate: string
  deptL1: string
  deptL2: string
  deptL3: string
  deptL4: string
  salesName: string
  salesId: number
  deptId: number
  className: string
  totalResource: number
  currentResource: number
  stockResource: number
  metricsAll: SalesWorkMetrics
  metricsCurrent: SalesWorkMetrics
  metricsStock: SalesWorkMetrics
}

/** 开户跟进数据统计查询 */
export interface AccountOpenFollowQuery {
  page: number
  pageSize: number
  dateStart?: string
  dateEnd?: string
  deptId?: number
  salesName?: string
}

/** 开户跟进数据统计行（一名业务人员 × 一个自然日） */
export interface AccountOpenFollowItem {
  id: number
  statDate: string
  staffName: string
  deptName: string
  deptId: number
  todayRotateNew: number
  totalRotateNew: number
  todayEffectiveCalls: number
  todayOpenNormal: number
  todayOpenPt: number
  todayOpenTotal: number
  tomorrowExpectedOpen: number
  totalOpenNormal: number
  totalOpenPt: number
  totalOpenSum: number
  todayEffectiveAdvance: number
}

/** @deprecated 旧共用骨架，保留避免外部误引用编译失败 */
export interface WorkExecutionItem {
  id: number
  statDate: string
  periodName: string
  serviceDept: string
  serviceSales: string
  customerCount: number
  followCount: number
  callMinutes: number
  completedRate: string
}
