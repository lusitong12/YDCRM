/**
 * 理念/售卖工作执行 Mock 种子数据
 */
import type { ConceptWorkItem, SalesWorkItem } from '@/types/business-stats'
import { conceptMetrics, salesMetrics } from './work-execution-metrics'

export const conceptSeed: ConceptWorkItem[] = [
  {
    id: 1,
    statDate: '2026-08-13',
    deptL1: '营销中心',
    deptL2: '业务一部',
    deptL3: '业务一部六组',
    deptL4: '业务一部六组一小组',
    salesName: '张销售',
    salesId: 1001,
    deptId: 1111,
    className: '量化三星2班（新购）',
    totalResource: 80,
    currentResource: 50,
    stockResource: 30,
    metricsAll: conceptMetrics(80, [40, 28, 18], {
      wechatCount: 60,
      accountCount: 22,
      todayFirstConcept: 12,
      totalFirstConcept: 48,
      todaySecondConcept: 6,
      totalSecondConcept: 30
    }),
    metricsCurrent: conceptMetrics(50, [28, 20, 12], {
      wechatCount: 40,
      accountCount: 15,
      todayFirstConcept: 8,
      totalFirstConcept: 32,
      todaySecondConcept: 4,
      totalSecondConcept: 20
    }),
    metricsStock: conceptMetrics(30, [12, 8, 6], {
      wechatCount: 20,
      accountCount: 7,
      todayFirstConcept: 4,
      totalFirstConcept: 16,
      todaySecondConcept: 2,
      totalSecondConcept: 10
    })
  },
  {
    id: 2,
    statDate: '2026-08-13',
    deptL1: '营销中心',
    deptL2: '业务一部',
    deptL3: '业务一部七组',
    deptL4: '业务一部七组一小组',
    salesName: '王丽丽',
    salesId: 1003,
    deptId: 1121,
    className: '量化三星2班（新购）',
    totalResource: 60,
    currentResource: 40,
    stockResource: 20,
    metricsAll: conceptMetrics(60, [30, 22, 14], {
      wechatCount: 45,
      accountCount: 16,
      todayFirstConcept: 9,
      totalFirstConcept: 36,
      todaySecondConcept: 5,
      totalSecondConcept: 22
    }),
    metricsCurrent: conceptMetrics(40, [22, 16, 10], {
      wechatCount: 32,
      accountCount: 12,
      todayFirstConcept: 6,
      totalFirstConcept: 26,
      todaySecondConcept: 3,
      totalSecondConcept: 16
    }),
    metricsStock: conceptMetrics(20, [8, 6, 4], {
      wechatCount: 13,
      accountCount: 4,
      todayFirstConcept: 3,
      totalFirstConcept: 10,
      todaySecondConcept: 2,
      totalSecondConcept: 6
    })
  },
  {
    id: 3,
    statDate: '2026-08-12',
    deptL1: '营销中心',
    deptL2: '业务二部',
    deptL3: '业务二部一组',
    deptL4: '业务二部一组一小组',
    salesName: '刘销售',
    salesId: 1002,
    deptId: 1211,
    className: '六星服务A班（升级）',
    totalResource: 45,
    currentResource: 28,
    stockResource: 17,
    metricsAll: conceptMetrics(45, [24, 16], {
      wechatCount: 33,
      accountCount: 12,
      todayFirstConcept: 5,
      totalFirstConcept: 28,
      todaySecondConcept: 3,
      totalSecondConcept: 18
    }),
    metricsCurrent: conceptMetrics(28, [16, 10], {
      wechatCount: 22,
      accountCount: 8,
      todayFirstConcept: 3,
      totalFirstConcept: 18,
      todaySecondConcept: 2,
      totalSecondConcept: 12
    }),
    metricsStock: conceptMetrics(17, [8, 6], {
      wechatCount: 11,
      accountCount: 4,
      todayFirstConcept: 2,
      totalFirstConcept: 10,
      todaySecondConcept: 1,
      totalSecondConcept: 6
    })
  }
]

export const salesSeed: SalesWorkItem[] = [
  {
    id: 1,
    statDate: '2026-08-13',
    deptL1: '营销中心',
    deptL2: '业务一部',
    deptL3: '业务一部六组',
    deptL4: '业务一部六组一小组',
    salesName: '张销售',
    salesId: 1001,
    deptId: 1111,
    className: '量化三星2班（新购）',
    totalResource: 80,
    currentResource: 50,
    stockResource: 30,
    metricsAll: salesMetrics(80, {
      todayQuoteCount: 10,
      roundQuoteCount: 36,
      todayOrderCount: 2,
      totalOrderCount: 8,
      todayPerformance: 19800,
      totalPerformance: 86000,
      intentCustomerCount: 15
    }),
    metricsCurrent: salesMetrics(50, {
      todayQuoteCount: 7,
      roundQuoteCount: 24,
      todayOrderCount: 2,
      totalOrderCount: 6,
      todayPerformance: 19800,
      totalPerformance: 62000,
      intentCustomerCount: 10
    }),
    metricsStock: salesMetrics(30, {
      todayQuoteCount: 3,
      roundQuoteCount: 12,
      todayOrderCount: 0,
      totalOrderCount: 2,
      todayPerformance: 0,
      totalPerformance: 24000,
      intentCustomerCount: 5
    })
  },
  {
    id: 2,
    statDate: '2026-08-13',
    deptL1: '营销中心',
    deptL2: '业务二部',
    deptL3: '业务二部一组',
    deptL4: '业务二部一组一小组',
    salesName: '刘销售',
    salesId: 1002,
    deptId: 1211,
    className: '六星服务A班（升级）',
    totalResource: 55,
    currentResource: 35,
    stockResource: 20,
    metricsAll: salesMetrics(55, {
      todayQuoteCount: 8,
      roundQuoteCount: 28,
      todayOrderCount: 1,
      totalOrderCount: 6,
      todayPerformance: 12800,
      totalPerformance: 72000,
      intentCustomerCount: 12
    }),
    metricsCurrent: salesMetrics(35, {
      todayQuoteCount: 5,
      roundQuoteCount: 18,
      todayOrderCount: 1,
      totalOrderCount: 4,
      todayPerformance: 12800,
      totalPerformance: 48000,
      intentCustomerCount: 8
    }),
    metricsStock: salesMetrics(20, {
      todayQuoteCount: 3,
      roundQuoteCount: 10,
      todayOrderCount: 0,
      totalOrderCount: 2,
      todayPerformance: 0,
      totalPerformance: 24000,
      intentCustomerCount: 4
    })
  },
  {
    id: 3,
    statDate: '2026-08-12',
    deptL1: '营销中心',
    deptL2: '业务一部',
    deptL3: '业务一部七组',
    deptL4: '业务一部七组一小组',
    salesName: '王丽丽',
    salesId: 1003,
    deptId: 1121,
    className: '八星实战追踪班（新购）',
    totalResource: 40,
    currentResource: 25,
    stockResource: 15,
    metricsAll: salesMetrics(40, {
      todayQuoteCount: 6,
      roundQuoteCount: 20,
      todayOrderCount: 1,
      totalOrderCount: 5,
      todayPerformance: 9800,
      totalPerformance: 51000,
      intentCustomerCount: 9
    }),
    metricsCurrent: salesMetrics(25, {
      todayQuoteCount: 4,
      roundQuoteCount: 12,
      todayOrderCount: 1,
      totalOrderCount: 3,
      todayPerformance: 9800,
      totalPerformance: 30000,
      intentCustomerCount: 6
    }),
    metricsStock: salesMetrics(15, {
      todayQuoteCount: 2,
      roundQuoteCount: 8,
      todayOrderCount: 0,
      totalOrderCount: 2,
      todayPerformance: 0,
      totalPerformance: 21000,
      intentCustomerCount: 3
    })
  }
]

