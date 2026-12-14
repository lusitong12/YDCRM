/**
 * 预测等级 AB 监控 + 模型日志 Mock
 */

import type {
  AbMonitorDetail,
  BetterSide,
  ModelLogItem,
  ModelLogQuery,
  PredictLevel
} from '@/types/predict-level'
import { PREDICT_LEVELS } from '@/types/predict-level'
import { classOptions, deptOptions, paginate, salesPool, state } from './shared'

const modelLogs: ModelLogItem[] = [
  {
    id: 1,
    customerName: '周小明',
    nickname: '小明同学',
    classId: 1,
    className: '量化三星2班（升级）',
    salesId: 1,
    salesName: '张伟',
    deptId: 101,
    deptName: '销售一部',
    predictLevel: 'S',
    customerAnalysis: '互动积极，多次追问课程细节，转化意愿高',
    updateTime: '2026-08-12 08:15:00'
  },
  {
    id: 2,
    customerName: '韩梅',
    nickname: '梅子',
    classId: 1,
    className: '量化三星2班（升级）',
    salesId: 3,
    salesName: '王强',
    deptId: 102,
    deptName: '销售二部',
    predictLevel: 'A',
    customerAnalysis: '关注客单价与赠课，意向明确',
    updateTime: '2026-08-12 09:02:00'
  },
  {
    id: 3,
    customerName: '孙浩',
    nickname: '浩哥',
    classId: 2,
    className: '六星服务A班（升级）',
    salesId: 2,
    salesName: '李娜',
    deptId: 101,
    deptName: '销售一部',
    predictLevel: 'B',
    customerAnalysis: '观望中，需持续跟进案例',
    updateTime: '2026-08-11 16:40:00'
  },
  {
    id: 4,
    customerName: '钱芳',
    nickname: '芳芳',
    classId: 3,
    className: '新购体验5班',
    salesId: 5,
    salesName: '陈晨',
    deptId: 103,
    deptName: '销售三部',
    predictLevel: 'C',
    customerAnalysis: '回复偏慢，兴趣一般',
    updateTime: '2026-08-11 11:20:00'
  },
  {
    id: 5,
    customerName: '吴磊',
    nickname: '磊子',
    classId: 1,
    className: '量化三星2班（升级）',
    salesId: 1,
    salesName: '张伟',
    deptId: 101,
    deptName: '销售一部',
    predictLevel: 'D',
    customerAnalysis: '几乎无互动，暂不建议强推',
    updateTime: '2026-08-10 20:05:00'
  },
  {
    id: 6,
    customerName: '郑悦',
    nickname: '悦悦',
    classId: 2,
    className: '六星服务A班（升级）',
    salesId: 6,
    salesName: '刘洋',
    deptId: 103,
    deptName: '销售三部',
    predictLevel: 'A',
    customerAnalysis: '试听后反馈积极，接近成交',
    updateTime: '2026-08-10 14:33:00'
  },
  {
    id: 7,
    customerName: '冯涛',
    nickname: '涛哥',
    classId: 4,
    className: '量化四星1班',
    salesId: 4,
    salesName: '赵敏',
    deptId: 102,
    deptName: '销售二部',
    predictLevel: 'B',
    customerAnalysis: '对价格敏感，需方案包装',
    updateTime: '2026-08-09 19:10:00'
  },
  {
    id: 8,
    customerName: '曹雪',
    nickname: '小雪',
    classId: 1,
    className: '量化三星2班（升级）',
    salesId: 3,
    salesName: '王强',
    deptId: 102,
    deptName: '销售二部',
    predictLevel: 'S',
    customerAnalysis: '老学员推荐，信任度高',
    updateTime: '2026-08-09 10:45:00'
  }
]

function betterSide(exp: number, ctrl: number): BetterSide {
  if (Math.abs(exp - ctrl) < 0.0001) return 'same'
  return exp > ctrl ? 'experiment' : 'control'
}

/** AB 可选期次（有白名单的） */
export function getAbClassOptionsMock() {
  return state.whitelistList.map((i) => ({ id: i.classId, name: i.className }))
}

/** AB 监控详情 */
export function getAbMonitorDetailMock(classId: number): AbMonitorDetail {
  const item = state.whitelistList.find((i) => i.classId === Number(classId))
  if (!item) throw new Error('期次不存在或暂无白名单')

  const experimentConvertRate = 0.186
  const controlConvertRate = 0.142
  const overview = {
    classId: item.classId,
    className: item.className,
    experimentCustomerCount: item.experimentCustomerCount,
    experimentSalesCount: item.experimentSalesCount,
    controlCustomerCount: item.controlCustomerCount,
    controlSalesCount: item.controlSalesCount,
    experimentConvertRate,
    controlConvertRate,
    convertRateDiff: Number((experimentConvertRate - controlConvertRate).toFixed(4))
  }

  const seed: Record<PredictLevel, [number, number]> = {
    S: [18, 12],
    A: [32, 28],
    B: [45, 50],
    C: [26, 30],
    D: [14, 22]
  }
  const levelDist = PREDICT_LEVELS.map((level) => ({
    level,
    experimentCount: seed[level][0],
    controlCount: seed[level][1]
  }))

  const metricSeed: Record<
    PredictLevel,
    {
      eRate: number
      cRate: number
      eAmt: number
      cAmt: number
      eDays: number
      cDays: number
    }
  > = {
    S: { eRate: 0.42, cRate: 0.35, eAmt: 12800, cAmt: 11200, eDays: 3.2, cDays: 4.1 },
    A: { eRate: 0.31, cRate: 0.27, eAmt: 9800, cAmt: 9200, eDays: 4.5, cDays: 5.0 },
    B: { eRate: 0.18, cRate: 0.19, eAmt: 7600, cAmt: 7800, eDays: 6.2, cDays: 5.8 },
    C: { eRate: 0.09, cRate: 0.11, eAmt: 5200, cAmt: 5400, eDays: 8.1, cDays: 7.6 },
    D: { eRate: 0.03, cRate: 0.04, eAmt: 3100, cAmt: 3000, eDays: 10.5, cDays: 9.8 }
  }

  const metrics = PREDICT_LEVELS.map((level) => {
    const m = metricSeed[level]
    return {
      level,
      experimentConvertRate: m.eRate,
      controlConvertRate: m.cRate,
      experimentAvgOrderAmount: m.eAmt,
      controlAvgOrderAmount: m.cAmt,
      experimentAvgCycleDays: m.eDays,
      controlAvgCycleDays: m.cDays,
      betterSide: betterSide(m.eRate, m.cRate)
    }
  })

  return { overview, levelDist, metrics }
}

/** 模型日志列表 */
export function getModelLogListMock(params: ModelLogQuery) {
  let rows = [...modelLogs].sort((a, b) => (a.updateTime < b.updateTime ? 1 : -1))
  const keyword = params.customer?.trim()
  if (keyword) {
    rows = rows.filter((i) => i.customerName.includes(keyword) || i.nickname.includes(keyword))
  }
  if (params.predictLevel) {
    rows = rows.filter((i) => i.predictLevel === params.predictLevel)
  }
  if (params.classId) {
    rows = rows.filter((i) => i.classId === Number(params.classId))
  }
  if (params.deptId) {
    rows = rows.filter((i) => i.deptId === Number(params.deptId))
  }
  if (params.salesId) {
    rows = rows.filter((i) => i.salesId === Number(params.salesId))
  }
  if (params.updateTimeStart) {
    rows = rows.filter((i) => i.updateTime >= `${params.updateTimeStart} 00:00:00`)
  }
  if (params.updateTimeEnd) {
    rows = rows.filter((i) => i.updateTime <= `${params.updateTimeEnd} 23:59:59`)
  }
  return paginate(rows, params.page, params.pageSize)
}

/** 模型日志筛选项 */
export function getModelLogFilterOptionsMock() {
  return {
    classes: classOptions,
    depts: deptOptions,
    sales: salesPool.map((s) => ({
      id: s.salesId,
      name: s.salesName,
      deptId: s.deptId
    }))
  }
}
