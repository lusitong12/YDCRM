/**
 * 企微同步日志 / 备注描述 / 收藏策略 Mock 种子
 */

import type { FavoriteStrategy, WecomSyncLog } from '@/types/sop-task'

export const wecomSyncDb: { logs: WecomSyncLog[] } = {
  logs: [
    {
      id: 1,
      customerId: 1001,
      action: '同步备注',
      wecomPath: '客户备注',
      beforeValue: '体验课意向',
      afterValue: '体验课-高意向',
      expectedValue: '体验课-高意向',
      truncated: false,
      serviceDept: '营销中心-销售一部',
      serviceSales: '张三',
      updateTime: '2026-08-10 09:00:00'
    },
    {
      id: 2,
      customerId: 1001,
      action: '同步描述',
      wecomPath: '客户描述',
      beforeValue: '',
      afterValue: '已约第一节课',
      expectedValue: '已约第一节课',
      truncated: false,
      serviceDept: '营销中心-销售一部',
      serviceSales: '张三',
      updateTime: '2026-08-09 16:30:00'
    },
    {
      id: 3,
      customerId: 1002,
      action: '同步标签',
      wecomPath: '企业标签',
      beforeValue: '新客户',
      afterValue: '跟进中',
      expectedValue: '跟进中',
      truncated: false,
      serviceDept: '营销中心-销售一部',
      serviceSales: '张三',
      updateTime: '2026-08-08 11:00:00'
    },
    {
      id: 4,
      customerId: 1001,
      action: '同步描述',
      wecomPath: '客户描述',
      beforeValue: '已约第一节课',
      afterValue: '已约第一节课；关注量化策略收益',
      expectedValue: '已约第一节课；关注量化策略收益',
      truncated: false,
      serviceDept: '营销中心-销售一部',
      serviceSales: '张三',
      updateTime: '2026-08-11 10:20:00'
    },
    {
      id: 5,
      customerId: 1,
      action: '同步描述',
      wecomPath: '客户描述',
      beforeValue: '',
      afterValue: '已约第一节课',
      expectedValue: '已约第一节课',
      truncated: false,
      serviceDept: '营销服务中心-销售服务部',
      serviceSales: '张销售',
      updateTime: '2026-08-08 15:00:00'
    },
    {
      id: 6,
      customerId: 1,
      action: '同步描述',
      wecomPath: '客户描述',
      beforeValue: '已约第一节课',
      afterValue: '已约第一节课；今日冒泡活跃',
      expectedValue: '已约第一节课；今日冒泡活跃',
      truncated: true,
      serviceDept: '营销服务中心-销售服务部',
      serviceSales: '张销售',
      updateTime: '2026-08-11 11:10:00'
    },
    {
      id: 7,
      customerId: 4,
      action: '同步描述',
      wecomPath: '客户描述',
      beforeValue: '',
      afterValue: '关注策略收益',
      expectedValue: '关注策略收益',
      truncated: false,
      serviceDept: '客服中心-客服一组',
      serviceSales: '王客服',
      updateTime: '2026-08-05 09:30:00'
    },
    {
      id: 8,
      customerId: 4,
      action: '同步描述',
      wecomPath: '客户描述',
      beforeValue: '关注策略收益',
      afterValue: '关注策略收益；回流跟进中',
      expectedValue: '关注策略收益；回流跟进中',
      truncated: false,
      serviceDept: '客服中心-客服一组',
      serviceSales: '王客服',
      updateTime: '2026-08-10 14:00:00'
    },
    {
      id: 9,
      customerId: 1001,
      action: '同步标签',
      wecomPath: '企业标签',
      beforeValue: '体验课',
      afterValue: '体验课,高意向',
      expectedValue: '体验课,高意向,今日冒泡',
      truncated: true,
      serviceDept: '营销中心-销售一部',
      serviceSales: '张三',
      updateTime: '2026-08-11 18:00:00'
    }
  ]
}

export const favoriteStrategyDb: { list: FavoriteStrategy[] } = {
  list: [
    {
      id: 1,
      customerId: 1001,
      strategyName: '高精尖因子策略',
      favoriteTime: '2026-07-01 10:00:00',
      return30d: 0.0823,
      return60d: 0.156
    },
    {
      id: 2,
      customerId: 1001,
      strategyName: '稳健红利策略',
      favoriteTime: '2026-07-15 14:00:00',
      return30d: 0.0312,
      return60d: 0.0688
    },
    {
      id: 3,
      customerId: 1002,
      strategyName: '动量轮动策略',
      favoriteTime: '2026-08-01 09:00:00',
      return30d: -0.021,
      return60d: 0.044
    }
  ]
}

/** 企微备注/描述缓存（按客户） */
export const wecomProfileDb: Record<
  number,
  { remark: string; description: string; isFriend: boolean }
> = {
  1: { remark: '体验课-高意向', description: '已约第一节课；今日冒泡活跃', isFriend: true },
  2: { remark: '', description: '', isFriend: false },
  3: { remark: '', description: '', isFriend: false },
  4: { remark: '回流跟进', description: '关注策略收益；回流跟进中', isFriend: true },
  1001: { remark: '体验课-高意向', description: '已约第一节课；关注量化策略收益', isFriend: true },
  1002: { remark: '跟进中', description: '对价格有异议', isFriend: true },
  1003: { remark: '', description: '', isFriend: false }
}
