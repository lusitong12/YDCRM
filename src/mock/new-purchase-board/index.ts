/**
 * 新购销售看板（进线）Mock — 模块级持久化固定数据
 */

import { RECEIVE_STATUS_LABEL, WECHAT_STATUS_LABEL } from '@/constants/new-purchase-board'
import type {
  NpbBoardData,
  NpbCoreMetrics,
  NpbCustomerRow,
  NpbDictItem,
  NpbInboundOverview,
  NpbPeriodOption,
  NpbQuery,
  NpbRankBoard,
  NpbRankItem,
  NpbRankPanel,
  NpbWecomInboundRow,
  RankDimension,
  ReceiveStatus
} from '@/types/new-purchase-board'

export { RECEIVE_STATUS_LABEL, WECHAT_STATUS_LABEL }

/** 期次选项（含进线中，按进线开始时间降序） */
const periodOptions: NpbPeriodOption[] = [
  {
    id: 'p1',
    name: '2026年第32期·量化新购',
    inboundStatus: 'ing',
    inboundStartTime: '2026-08-10 09:00:00',
    inboundEndTime: '2026-08-16 23:59:59'
  },
  {
    id: 'p2',
    name: '2026年第31期·三星实战',
    inboundStatus: 'ing',
    inboundStartTime: '2026-08-05 09:00:00',
    inboundEndTime: '2026-08-12 23:59:59'
  },
  {
    id: 'p3',
    name: '2026年第30期·六星进阶',
    inboundStatus: 'ended',
    inboundStartTime: '2026-07-20 09:00:00',
    inboundEndTime: '2026-07-28 23:59:59'
  },
  {
    id: 'p4',
    name: '2026年第33期·九星尊享',
    inboundStatus: 'pending',
    inboundStartTime: '2026-08-18 09:00:00',
    inboundEndTime: '2026-08-25 23:59:59'
  }
]

const deptOptions: NpbDictItem[] = [
  { id: 'd1', name: '营销中心-销售一组' },
  { id: 'd2', name: '营销中心-销售二组' },
  { id: 'd3', name: '营销中心-销售三组' }
]

const salesOptions: Array<NpbDictItem & { deptId: string; teamId: string }> = [
  { id: 's1', name: '张明', deptId: 'd1', teamId: 't1' },
  { id: 's2', name: '李芳', deptId: 'd1', teamId: 't1' },
  { id: 's3', name: '王强', deptId: 'd1', teamId: 't1' },
  { id: 's4', name: '赵丽', deptId: 'd2', teamId: 't2' },
  { id: 's5', name: '陈伟', deptId: 'd2', teamId: 't2' },
  { id: 's6', name: '刘洋', deptId: 'd2', teamId: 't2' },
  { id: 's7', name: '周杰', deptId: 'd3', teamId: 't3' },
  { id: 's8', name: '吴倩', deptId: 'd3', teamId: 't3' },
  { id: 's9', name: '郑浩', deptId: 'd3', teamId: 't3' },
  { id: 's10', name: '孙婷', deptId: 'd1', teamId: 't1' },
  { id: 's11', name: '马超', deptId: 'd2', teamId: 't2' },
  { id: 's12', name: '黄蕾', deptId: 'd3', teamId: 't3' }
]

const TEAM_NAME: Record<string, string> = {
  t1: '销售一组',
  t2: '销售二组',
  t3: '销售三组'
}

/** 员工接量与指标（按期次） */
interface EmpMetric {
  salesId: string
  periodId: string
  receiveStatus: ReceiveStatus
  actualCount: number
  targetCount: number
  deleteCount: number
  bubbleCount: number
  addCount: number
  notAddCount: number
  deleteRate: number
  bubbleRate: number
}

const empMetrics: EmpMetric[] = [
  { salesId: 's1', periodId: 'p1', receiveStatus: 'receiving', actualCount: 48, targetCount: 60, deleteCount: 3, bubbleCount: 28, addCount: 36, notAddCount: 9, deleteRate: 7.7, bubbleRate: 71.8 },
  { salesId: 's2', periodId: 'p1', receiveStatus: 'receiving', actualCount: 42, targetCount: 55, deleteCount: 5, bubbleCount: 22, addCount: 30, notAddCount: 7, deleteRate: 14.3, bubbleRate: 62.9 },
  { salesId: 's3', periodId: 'p1', receiveStatus: 'full', actualCount: 55, targetCount: 55, deleteCount: 2, bubbleCount: 35, addCount: 45, notAddCount: 8, deleteRate: 4.3, bubbleRate: 74.5 },
  { salesId: 's4', periodId: 'p1', receiveStatus: 'receiving', actualCount: 38, targetCount: 50, deleteCount: 6, bubbleCount: 18, addCount: 26, notAddCount: 6, deleteRate: 18.8, bubbleRate: 56.3 },
  { salesId: 's5', periodId: 'p1', receiveStatus: 'paused', actualCount: 30, targetCount: 50, deleteCount: 4, bubbleCount: 16, addCount: 22, notAddCount: 4, deleteRate: 15.4, bubbleRate: 61.5 },
  { salesId: 's6', periodId: 'p1', receiveStatus: 'receiving', actualCount: 45, targetCount: 50, deleteCount: 3, bubbleCount: 27, addCount: 34, notAddCount: 8, deleteRate: 8.1, bubbleRate: 73.0 },
  { salesId: 's7', periodId: 'p1', receiveStatus: 'receiving', actualCount: 40, targetCount: 50, deleteCount: 7, bubbleCount: 15, addCount: 28, notAddCount: 5, deleteRate: 20.0, bubbleRate: 42.9 },
  { salesId: 's8', periodId: 'p1', receiveStatus: 'receiving', actualCount: 36, targetCount: 45, deleteCount: 2, bubbleCount: 24, addCount: 29, notAddCount: 5, deleteRate: 6.5, bubbleRate: 77.4 },
  { salesId: 's9', periodId: 'p1', receiveStatus: 'not_started', actualCount: 0, targetCount: 45, deleteCount: 0, bubbleCount: 0, addCount: 0, notAddCount: 0, deleteRate: 0, bubbleRate: 0 },
  { salesId: 's10', periodId: 'p1', receiveStatus: 'receiving', actualCount: 33, targetCount: 45, deleteCount: 4, bubbleCount: 19, addCount: 24, notAddCount: 5, deleteRate: 14.3, bubbleRate: 67.9 },
  { salesId: 's11', periodId: 'p1', receiveStatus: 'receiving', actualCount: 41, targetCount: 50, deleteCount: 5, bubbleCount: 21, addCount: 30, notAddCount: 6, deleteRate: 14.3, bubbleRate: 60.0 },
  { salesId: 's12', periodId: 'p1', receiveStatus: 'receiving', actualCount: 28, targetCount: 40, deleteCount: 1, bubbleCount: 18, addCount: 22, notAddCount: 5, deleteRate: 4.3, bubbleRate: 78.3 },
  { salesId: 's1', periodId: 'p2', receiveStatus: 'full', actualCount: 50, targetCount: 50, deleteCount: 4, bubbleCount: 30, addCount: 38, notAddCount: 8, deleteRate: 9.5, bubbleRate: 71.4 },
  { salesId: 's2', periodId: 'p2', receiveStatus: 'receiving', actualCount: 35, targetCount: 50, deleteCount: 3, bubbleCount: 20, addCount: 26, notAddCount: 6, deleteRate: 10.3, bubbleRate: 69.0 },
  { salesId: 's4', periodId: 'p2', receiveStatus: 'receiving', actualCount: 40, targetCount: 50, deleteCount: 5, bubbleCount: 17, addCount: 28, notAddCount: 7, deleteRate: 15.2, bubbleRate: 51.5 },
  { salesId: 's7', periodId: 'p2', receiveStatus: 'receiving', actualCount: 32, targetCount: 45, deleteCount: 6, bubbleCount: 12, addCount: 22, notAddCount: 4, deleteRate: 21.4, bubbleRate: 42.9 },
  { salesId: 's1', periodId: 'p3', receiveStatus: 'full', actualCount: 52, targetCount: 50, deleteCount: 5, bubbleCount: 31, addCount: 40, notAddCount: 7, deleteRate: 11.1, bubbleRate: 68.9 },
  { salesId: 's4', periodId: 'p3', receiveStatus: 'full', actualCount: 48, targetCount: 50, deleteCount: 4, bubbleCount: 25, addCount: 36, notAddCount: 8, deleteRate: 10.0, bubbleRate: 62.5 }
]

/** 企微进线账号明细（按期次） */
const wecomRows: NpbWecomInboundRow[] = [
  { id: 'w1', periodId: 'p1', employeeId: 's1', employeeName: '张明', deptName: '营销中心-销售一组', wecomCorp: '源达教育', wecomAccount: 'zhangming_yd', receiveStatus: 'receiving', actualCount: 28, ratioText: '' },
  { id: 'w2', periodId: 'p1', employeeId: 's1', employeeName: '张明', deptName: '营销中心-销售一组', wecomCorp: '源达量化', wecomAccount: 'zm_quant', receiveStatus: 'receiving', actualCount: 20, ratioText: '' },
  { id: 'w3', periodId: 'p1', employeeId: 's2', employeeName: '李芳', deptName: '营销中心-销售一组', wecomCorp: '源达教育', wecomAccount: 'lifang_yd', receiveStatus: 'receiving', actualCount: 42, ratioText: '' },
  { id: 'w4', periodId: 'p1', employeeId: 's3', employeeName: '王强', deptName: '营销中心-销售一组', wecomCorp: '源达教育', wecomAccount: 'wangqiang_yd', receiveStatus: 'full', actualCount: 55, ratioText: '' },
  { id: 'w5', periodId: 'p1', employeeId: 's4', employeeName: '赵丽', deptName: '营销中心-销售二组', wecomCorp: '源达教育', wecomAccount: 'zhaoli_yd', receiveStatus: 'receiving', actualCount: 38, ratioText: '' },
  { id: 'w6', periodId: 'p1', employeeId: 's5', employeeName: '陈伟', deptName: '营销中心-销售二组', wecomCorp: '源达量化', wecomAccount: 'chenwei_q', receiveStatus: 'paused', actualCount: 30, ratioText: '' },
  { id: 'w7', periodId: 'p1', employeeId: 's6', employeeName: '刘洋', deptName: '营销中心-销售二组', wecomCorp: '源达教育', wecomAccount: 'liuyang_yd', receiveStatus: 'receiving', actualCount: 45, ratioText: '' },
  { id: 'w8', periodId: 'p1', employeeId: 's7', employeeName: '周杰', deptName: '营销中心-销售三组', wecomCorp: '源达教育', wecomAccount: 'zhoujie_yd', receiveStatus: 'receiving', actualCount: 40, ratioText: '' },
  { id: 'w9', periodId: 'p1', employeeId: 's8', employeeName: '吴倩', deptName: '营销中心-销售三组', wecomCorp: '源达教育', wecomAccount: 'wuqian_yd', receiveStatus: 'receiving', actualCount: 36, ratioText: '' },
  { id: 'w10', periodId: 'p1', employeeId: 's10', employeeName: '孙婷', deptName: '营销中心-销售一组', wecomCorp: '源达教育', wecomAccount: 'sunting_yd', receiveStatus: 'receiving', actualCount: 33, ratioText: '' },
  { id: 'w11', periodId: 'p1', employeeId: 's11', employeeName: '马超', deptName: '营销中心-销售二组', wecomCorp: '源达教育', wecomAccount: 'machao_yd', receiveStatus: 'receiving', actualCount: 41, ratioText: '' },
  { id: 'w12', periodId: 'p1', employeeId: 's12', employeeName: '黄蕾', deptName: '营销中心-销售三组', wecomCorp: '源达量化', wecomAccount: 'huanglei_q', receiveStatus: 'receiving', actualCount: 28, ratioText: '' },
  { id: 'w13', periodId: 'p2', employeeId: 's1', employeeName: '张明', deptName: '营销中心-销售一组', wecomCorp: '源达教育', wecomAccount: 'zhangming_yd', receiveStatus: 'full', actualCount: 30, ratioText: '' },
  { id: 'w14', periodId: 'p2', employeeId: 's1', employeeName: '张明', deptName: '营销中心-销售一组', wecomCorp: '源达量化', wecomAccount: 'zm_quant', receiveStatus: 'full', actualCount: 20, ratioText: '' },
  { id: 'w15', periodId: 'p2', employeeId: 's2', employeeName: '李芳', deptName: '营销中心-销售一组', wecomCorp: '源达教育', wecomAccount: 'lifang_yd', receiveStatus: 'receiving', actualCount: 35, ratioText: '' },
  { id: 'w16', periodId: 'p2', employeeId: 's4', employeeName: '赵丽', deptName: '营销中心-销售二组', wecomCorp: '源达教育', wecomAccount: 'zhaoli_yd', receiveStatus: 'receiving', actualCount: 40, ratioText: '' },
  { id: 'w17', periodId: 'p2', employeeId: 's7', employeeName: '周杰', deptName: '营销中心-销售三组', wecomCorp: '源达教育', wecomAccount: 'zhoujie_yd', receiveStatus: 'receiving', actualCount: 32, ratioText: '' }
]

/** 客户明细 */
const customers: NpbCustomerRow[] = [
  { id: 'c1', periodId: 'p1', customerName: '王建国', customerNickname: '建国量化', wechatAccount: 'wjguo_wx', wechatStatus: 'added', bubbled: true, inboundTime: '2026-08-12 10:22:11', addTime: '2026-08-12 10:35:00', deleteTime: '', statusUpdateTime: '2026-08-12 10:35:00', lastBubbleTime: '2026-08-12 14:20:00', salesId: 's1', salesName: '张明', deptId: 'd1' },
  { id: 'c2', periodId: 'p1', customerName: '李秀英', customerNickname: '秀英', wechatAccount: 'lxy_88', wechatStatus: 'added', bubbled: false, inboundTime: '2026-08-12 09:15:33', addTime: '2026-08-12 09:40:00', deleteTime: '', statusUpdateTime: '2026-08-12 09:40:00', lastBubbleTime: '', salesId: 's1', salesName: '张明', deptId: 'd1' },
  { id: 'c3', periodId: 'p1', customerName: '张伟', customerNickname: '老张', wechatAccount: 'zw_stock', wechatStatus: 'deleted', bubbled: true, inboundTime: '2026-08-11 16:08:00', addTime: '2026-08-11 16:20:00', deleteTime: '2026-08-12 08:10:00', statusUpdateTime: '2026-08-12 08:10:00', lastBubbleTime: '2026-08-11 20:05:00', salesId: 's2', salesName: '李芳', deptId: 'd1' },
  { id: 'c4', periodId: 'p1', customerName: '刘洋', customerNickname: '小刘', wechatAccount: 'ly_2026', wechatStatus: 'not_added', bubbled: false, inboundTime: '2026-08-12 11:01:44', addTime: '', deleteTime: '', statusUpdateTime: '2026-08-12 11:01:44', lastBubbleTime: '', salesId: 's2', salesName: '李芳', deptId: 'd1' },
  { id: 'c5', periodId: 'p1', customerName: '陈静', customerNickname: '静静理财', wechatAccount: 'cjing_wx', wechatStatus: 'added', bubbled: true, inboundTime: '2026-08-11 14:33:21', addTime: '2026-08-11 14:50:00', deleteTime: '', statusUpdateTime: '2026-08-11 14:50:00', lastBubbleTime: '2026-08-12 09:12:00', salesId: 's3', salesName: '王强', deptId: 'd1' },
  { id: 'c6', periodId: 'p1', customerName: '赵军', customerNickname: '军哥', wechatAccount: 'zjun88', wechatStatus: 'not_added', bubbled: false, inboundTime: '2026-08-12 08:45:00', addTime: '', deleteTime: '', statusUpdateTime: '2026-08-12 08:45:00', lastBubbleTime: '', salesId: 's4', salesName: '赵丽', deptId: 'd2' },
  { id: 'c7', periodId: 'p1', customerName: '孙梅', customerNickname: '梅梅', wechatAccount: 'sunmei', wechatStatus: 'deleted', bubbled: false, inboundTime: '2026-08-10 19:20:00', addTime: '2026-08-10 19:35:00', deleteTime: '2026-08-11 10:00:00', statusUpdateTime: '2026-08-11 10:00:00', lastBubbleTime: '', salesId: 's4', salesName: '赵丽', deptId: 'd2' },
  { id: 'c8', periodId: 'p1', customerName: '周涛', customerNickname: '涛涛', wechatAccount: 'zt_quant', wechatStatus: 'added', bubbled: true, inboundTime: '2026-08-12 13:10:55', addTime: '2026-08-12 13:22:00', deleteTime: '', statusUpdateTime: '2026-08-12 13:22:00', lastBubbleTime: '2026-08-12 15:01:00', salesId: 's6', salesName: '刘洋', deptId: 'd2' },
  { id: 'c9', periodId: 'p1', customerName: '吴芳', customerNickname: '芳芳', wechatAccount: 'wf_888', wechatStatus: 'added', bubbled: true, inboundTime: '2026-08-11 11:28:00', addTime: '2026-08-11 11:40:00', deleteTime: '', statusUpdateTime: '2026-08-11 11:40:00', lastBubbleTime: '2026-08-12 10:18:00', salesId: 's8', salesName: '吴倩', deptId: 'd3' },
  { id: 'c10', periodId: 'p1', customerName: '郑凯', customerNickname: '凯哥', wechatAccount: 'zkai_yd', wechatStatus: 'not_added', bubbled: false, inboundTime: '2026-08-12 15:30:00', addTime: '', deleteTime: '', statusUpdateTime: '2026-08-12 15:30:00', lastBubbleTime: '', salesId: 's7', salesName: '周杰', deptId: 'd3' },
  { id: 'c11', periodId: 'p1', customerName: '马丽', customerNickname: '小马', wechatAccount: 'mali_wx', wechatStatus: 'added', bubbled: false, inboundTime: '2026-08-11 09:05:12', addTime: '2026-08-11 09:18:00', deleteTime: '', statusUpdateTime: '2026-08-11 09:18:00', lastBubbleTime: '', salesId: 's10', salesName: '孙婷', deptId: 'd1' },
  { id: 'c12', periodId: 'p1', customerName: '黄强', customerNickname: '强子', wechatAccount: 'hq_stock', wechatStatus: 'deleted', bubbled: true, inboundTime: '2026-08-10 21:00:00', addTime: '2026-08-10 21:15:00', deleteTime: '2026-08-12 07:30:00', statusUpdateTime: '2026-08-12 07:30:00', lastBubbleTime: '2026-08-11 08:00:00', salesId: 's11', salesName: '马超', deptId: 'd2' },
  { id: 'c13', periodId: 'p1', customerName: '徐静', customerNickname: '静静', wechatAccount: 'xj_2026', wechatStatus: 'added', bubbled: true, inboundTime: '2026-08-12 07:55:00', addTime: '2026-08-12 08:10:00', deleteTime: '', statusUpdateTime: '2026-08-12 08:10:00', lastBubbleTime: '2026-08-12 12:40:00', salesId: 's12', salesName: '黄蕾', deptId: 'd3' },
  { id: 'c14', periodId: 'p1', customerName: '何鹏', customerNickname: '鹏飞', wechatAccount: 'hpeng', wechatStatus: 'not_added', bubbled: false, inboundTime: '2026-08-12 16:12:00', addTime: '', deleteTime: '', statusUpdateTime: '2026-08-12 16:12:00', lastBubbleTime: '', salesId: 's5', salesName: '陈伟', deptId: 'd2' },
  { id: 'c15', periodId: 'p1', customerName: '罗敏', customerNickname: '敏敏', wechatAccount: 'luomin', wechatStatus: 'added', bubbled: true, inboundTime: '2026-08-11 17:40:00', addTime: '2026-08-11 17:55:00', deleteTime: '', statusUpdateTime: '2026-08-11 17:55:00', lastBubbleTime: '2026-08-12 11:05:00', salesId: 's3', salesName: '王强', deptId: 'd1' },
  { id: 'c16', periodId: 'p2', customerName: '沈浩', customerNickname: '浩哥', wechatAccount: 'shenhao', wechatStatus: 'added', bubbled: true, inboundTime: '2026-08-08 10:00:00', addTime: '2026-08-08 10:20:00', deleteTime: '', statusUpdateTime: '2026-08-08 10:20:00', lastBubbleTime: '2026-08-09 09:00:00', salesId: 's1', salesName: '张明', deptId: 'd1' },
  { id: 'c17', periodId: 'p2', customerName: '曹丽', customerNickname: '小曹', wechatAccount: 'caoli', wechatStatus: 'not_added', bubbled: false, inboundTime: '2026-08-09 11:30:00', addTime: '', deleteTime: '', statusUpdateTime: '2026-08-09 11:30:00', lastBubbleTime: '', salesId: 's2', salesName: '李芳', deptId: 'd1' },
  { id: 'c18', periodId: 'p2', customerName: '邓超', customerNickname: '超哥', wechatAccount: 'dengchao', wechatStatus: 'deleted', bubbled: true, inboundTime: '2026-08-07 15:00:00', addTime: '2026-08-07 15:20:00', deleteTime: '2026-08-10 08:00:00', statusUpdateTime: '2026-08-10 08:00:00', lastBubbleTime: '2026-08-08 12:00:00', salesId: 's4', salesName: '赵丽', deptId: 'd2' },
  { id: 'c19', periodId: 'p2', customerName: '冯雪', customerNickname: '雪儿', wechatAccount: 'fengxue', wechatStatus: 'added', bubbled: false, inboundTime: '2026-08-08 16:40:00', addTime: '2026-08-08 16:55:00', deleteTime: '', statusUpdateTime: '2026-08-08 16:55:00', lastBubbleTime: '', salesId: 's7', salesName: '周杰', deptId: 'd3' }
]

function round1(n: number) {
  return Math.round(n * 10) / 10
}

function filterEmpMetrics(query: NpbQuery): EmpMetric[] {
  const periodId = query.periodId || getDefaultPeriodId()
  return empMetrics.filter((m) => {
    if (m.periodId !== periodId) return false
    const sales = salesOptions.find((s) => s.id === m.salesId)
    if (!sales) return false
    if (query.deptId && sales.deptId !== query.deptId) return false
    if (query.salesId && m.salesId !== query.salesId) return false
    if (query.receiveStatus && m.receiveStatus !== query.receiveStatus) return false
    return true
  })
}

/** 获取期次列表 */
export function fetchNpbPeriodOptionsMock(): NpbPeriodOption[] {
  return [...periodOptions]
}

/** 默认期次：进线中且进线开始时间降序第一条 */
export function getDefaultPeriodId(): string {
  const list = periodOptions
    .filter((p) => p.inboundStatus === 'ing')
    .sort((a, b) => (a.inboundStartTime < b.inboundStartTime ? 1 : -1))
  return list[0]?.id || periodOptions[0]?.id || ''
}

/** 部门选项 */
export function fetchNpbDeptOptionsMock(): NpbDictItem[] {
  return [...deptOptions]
}

/** 销售选项（可按部门过滤） */
export function fetchNpbSalesOptionsMock(deptId?: string): NpbDictItem[] {
  return salesOptions
    .filter((s) => !deptId || s.deptId === deptId)
    .map(({ id, name }) => ({ id, name }))
}

function buildOverview(query: NpbQuery, metrics: EmpMetric[]): NpbInboundOverview {
  const period = periodOptions.find((p) => p.id === (query.periodId || getDefaultPeriodId()))
  const actualCount = metrics.reduce((sum, m) => sum + m.actualCount, 0)
  const targetCount = metrics.reduce((sum, m) => sum + m.targetCount, 0)
  const progressPercent = targetCount > 0 ? round1((actualCount / targetCount) * 100) : 0
  const showReceiveStatus = Boolean(query.salesId)
  let receiveStatus: ReceiveStatus | '' = ''
  if (showReceiveStatus && metrics.length) {
    receiveStatus = metrics[0].receiveStatus
  }
  return {
    receiveStatus,
    showReceiveStatus,
    inboundTimeRange: period
      ? `${period.inboundStartTime} ~ ${period.inboundEndTime}`
      : '-',
    inboundStatus: period?.inboundStatus || '',
    inboundStartTime: period?.inboundStartTime || '',
    inboundEndTime: period?.inboundEndTime || '',
    actualCount,
    targetCount,
    progressPercent
  }
}

function buildWecomRows(query: NpbQuery, metrics: EmpMetric[]): NpbWecomInboundRow[] {
  const periodId = query.periodId || getDefaultPeriodId()
  const salesIds = new Set(metrics.map((m) => m.salesId))
  const totalActual = metrics.reduce((sum, m) => sum + m.actualCount, 0)
  const rows = wecomRows
    .filter((r) => r.periodId === periodId && salesIds.has(r.employeeId))
    .filter((r) => !query.receiveStatus || r.receiveStatus === query.receiveStatus)
    .map((r) => ({
      ...r,
      ratioText: totalActual > 0 ? `${round1((r.actualCount / totalActual) * 100)}%` : '0.0%'
    }))
  rows.sort((a, b) => {
    if (a.employeeId !== b.employeeId) return a.employeeId < b.employeeId ? -1 : 1
    return a.wecomAccount < b.wecomAccount ? 1 : -1
  })
  return rows
}

function buildCoreMetrics(metrics: EmpMetric[]): NpbCoreMetrics {
  const actualCount = metrics.reduce((sum, m) => sum + m.actualCount, 0)
  const deleteCount = metrics.reduce((sum, m) => sum + m.deleteCount, 0)
  const bubbleCount = metrics.reduce((sum, m) => sum + m.bubbleCount, 0)
  const addCount = metrics.reduce((sum, m) => sum + m.addCount, 0)
  const notAddCount = metrics.reduce((sum, m) => sum + m.notAddCount, 0)
  const denom = actualCount - notAddCount
  return {
    deleteCount,
    deleteRate: denom > 0 ? round1((deleteCount / denom) * 100) : 0,
    bubbleCount,
    bubbleRate: denom > 0 ? round1((bubbleCount / denom) * 100) : 0,
    addCount,
    addRate: actualCount > 0 ? round1((addCount / actualCount) * 100) : 0,
    notAddCount
  }
}

function buildRankItems(
  rows: Array<{ id: string; name: string; value: number }>,
  avg: number,
  ascending: boolean,
  highlightId: string
): NpbRankItem[] {
  const sorted = [...rows].sort((a, b) => (ascending ? a.value - b.value : b.value - a.value))
  return sorted.slice(0, 10).map((item, index) => ({
    rank: index + 1,
    id: item.id,
    name: item.name,
    value: item.value,
    avg,
    diff: round1(avg - item.value),
    highlighted: Boolean(highlightId) && item.id === highlightId
  }))
}

function buildEmployeeRank(metrics: EmpMetric[], query: NpbQuery): NpbRankBoard {
  const withRate = metrics.filter((m) => m.actualCount > 0)
  const deleteAvg =
    withRate.length > 0
      ? round1(withRate.reduce((s, m) => s + m.deleteRate, 0) / withRate.length)
      : 0
  const bubbleAvg =
    withRate.length > 0
      ? round1(withRate.reduce((s, m) => s + m.bubbleRate, 0) / withRate.length)
      : 0
  const rows = withRate.map((m) => {
    const sales = salesOptions.find((s) => s.id === m.salesId)!
    return { id: m.salesId, name: sales.name, deleteRate: m.deleteRate, bubbleRate: m.bubbleRate }
  })
  const highlightId = query.salesId || ''
  const deleteList = buildRankItems(
    rows.map((r) => ({ id: r.id, name: r.name, value: r.deleteRate })),
    deleteAvg,
    true,
    highlightId
  )
  const bubbleList = buildRankItems(
    rows.map((r) => ({ id: r.id, name: r.name, value: r.bubbleRate })),
    bubbleAvg,
    false,
    highlightId
  )
  let currentRankDelete: number | null = null
  let currentRankBubble: number | null = null
  let currentName = ''
  if (highlightId) {
    const sortedDel = [...rows].sort((a, b) => a.deleteRate - b.deleteRate)
    const sortedBub = [...rows].sort((a, b) => b.bubbleRate - a.bubbleRate)
    currentRankDelete = sortedDel.findIndex((r) => r.id === highlightId) + 1 || null
    currentRankBubble = sortedBub.findIndex((r) => r.id === highlightId) + 1 || null
    currentName = salesOptions.find((s) => s.id === highlightId)?.name || ''
  }
  const deletePanel: NpbRankPanel = {
    avg: deleteAvg,
    totalCount: withRate.length,
    unitLabel: '员工',
    currentName,
    currentRank: currentRankDelete,
    avgTip: '员工均值为期次内所有员工的删微率之和/员工总数*100%；员工总数为期次中销售总人数。',
    list: deleteList
  }
  const bubblePanel: NpbRankPanel = {
    avg: bubbleAvg,
    totalCount: withRate.length,
    unitLabel: '员工',
    currentName,
    currentRank: currentRankBubble,
    avgTip: '员工均值=期次内所有员工的冒泡率之和/员工总数*100%；员工总数为期次中销售总人数。',
    list: bubbleList
  }
  return { deleteRate: deletePanel, bubbleRate: bubblePanel }
}

function buildTeamRank(metrics: EmpMetric[], query: NpbQuery): NpbRankBoard {
  const withRate = metrics.filter((m) => m.actualCount > 0)
  const teamMap = new Map<string, { ratesDel: number[]; ratesBub: number[] }>()
  withRate.forEach((m) => {
    const sales = salesOptions.find((s) => s.id === m.salesId)
    if (!sales) return
    const bucket = teamMap.get(sales.teamId) || { ratesDel: [], ratesBub: [] }
    bucket.ratesDel.push(m.deleteRate)
    bucket.ratesBub.push(m.bubbleRate)
    teamMap.set(sales.teamId, bucket)
  })
  const teams = Array.from(teamMap.entries()).map(([teamId, bucket]) => {
    const deleteRate = round1(bucket.ratesDel.reduce((a, b) => a + b, 0) / bucket.ratesDel.length)
    const bubbleRate = round1(bucket.ratesBub.reduce((a, b) => a + b, 0) / bucket.ratesBub.length)
    return { id: teamId, name: TEAM_NAME[teamId] || teamId, deleteRate, bubbleRate }
  })
  const deleteAvg =
    teams.length > 0 ? round1(teams.reduce((s, t) => s + t.deleteRate, 0) / teams.length) : 0
  const bubbleAvg =
    teams.length > 0 ? round1(teams.reduce((s, t) => s + t.bubbleRate, 0) / teams.length) : 0
  let highlightId = ''
  if (query.salesId) {
    highlightId = salesOptions.find((s) => s.id === query.salesId)?.teamId || ''
  }
  const deleteList = buildRankItems(
    teams.map((t) => ({ id: t.id, name: t.name, value: t.deleteRate })),
    deleteAvg,
    true,
    highlightId
  )
  const bubbleList = buildRankItems(
    teams.map((t) => ({ id: t.id, name: t.name, value: t.bubbleRate })),
    bubbleAvg,
    false,
    highlightId
  )
  let currentName = ''
  let currentRankDelete: number | null = null
  let currentRankBubble: number | null = null
  if (highlightId) {
    currentName = TEAM_NAME[highlightId] || ''
    const sortedDel = [...teams].sort((a, b) => a.deleteRate - b.deleteRate)
    const sortedBub = [...teams].sort((a, b) => b.bubbleRate - a.bubbleRate)
    currentRankDelete = sortedDel.findIndex((t) => t.id === highlightId) + 1 || null
    currentRankBubble = sortedBub.findIndex((t) => t.id === highlightId) + 1 || null
  }
  return {
    deleteRate: {
      avg: deleteAvg,
      totalCount: teams.length,
      unitLabel: '小组',
      currentName,
      currentRank: currentRankDelete,
      avgTip:
        '小组均值=期次内所有小组删微率之和/小组数*100%，小组删微率=小组内员工删微率之和/小组员工总数*100%；小组员工总数为期次中该小组的销售总人数。',
      list: deleteList
    },
    bubbleRate: {
      avg: bubbleAvg,
      totalCount: teams.length,
      unitLabel: '小组',
      currentName,
      currentRank: currentRankBubble,
      avgTip:
        '小组均值=期次内所有小组冒泡率之和/小组数*100%，小组冒泡率=小组内员工冒泡率之和/小组员工总数*100%；小组员工总数为期次中该小组的销售总人数。',
      list: bubbleList
    }
  }
}

function buildCustomers(query: NpbQuery, metrics: EmpMetric[]): NpbCustomerRow[] {
  const periodId = query.periodId || getDefaultPeriodId()
  const salesIds = new Set(metrics.map((m) => m.salesId))
  return customers
    .filter((c) => c.periodId === periodId && salesIds.has(c.salesId))
    .sort((a, b) => (a.inboundTime < b.inboundTime ? 1 : -1))
    .map((c) => ({ ...c }))
}

/**
 * 查询看板整包数据
 * @param query 筛选条件
 * @param dimension 排行榜维度
 */
export function fetchNpbBoardMock(query: NpbQuery, dimension: RankDimension = 'employee'): NpbBoardData {
  const metrics = filterEmpMetrics(query)
  return {
    overview: buildOverview(query, metrics),
    wecomRows: buildWecomRows(query, metrics),
    metrics: buildCoreMetrics(metrics),
    ranks: dimension === 'employee' ? buildEmployeeRank(metrics, query) : buildTeamRank(metrics, query),
    customers: buildCustomers(query, metrics)
  }
}
