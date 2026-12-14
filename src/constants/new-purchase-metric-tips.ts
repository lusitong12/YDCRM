/** 新购销售看板 · 指标定义（表头 ? 悬浮说明，对齐需求表） */

import type { ResourceMetricSlice } from '@/types/new-purchase-dimension-stats'
import { STAT_CALIBER_DESC, STAT_CALIBER_LABEL } from '@/constants/new-purchase-dimension-stats'

export type ResourceGroupKey = 'total' | 'fresh' | 'stock' | 'repeat' | 'freshRepeat'

/** 表头列组 ? 文案（含完班区块专用组名） */
export type ResourceGroupTipKey = ResourceGroupKey | 'freshTerm' | 'repeatTerm'

const ROUND_NOTE = '四舍五入，保留一位小数。'
const ORDER_DEDUP = '按开通时间在统计范围内的客户数去重（同客户多单计 1）。'

/** 列组说明（组头 ?） */
export const RESOURCE_GROUP_TIPS: Record<ResourceGroupTipKey, string> = {
  total:
    '综合数据：按所选统计月份汇总的整体业绩（按月份统计列组）。\n' +
    '业务价值：全局视角，把控当月整体转化。',
  fresh:
    '新资源：按月份统计为当月新进线及转化；按期次统计含完班数据与当月效果。\n' +
    '业务价值：衡量增量，评估前端获客能力。',
  freshTerm:
    '新资源·完班：所选期次（批次）内新进线及转化（右侧完班区块，随「选择期次」变化）。\n' +
    '业务价值：评估单期次批次转化。',
  stock:
    '库存资源：上月新进线且上月未开发、非本月重复进线且统计时仍为企微好友的存量资源，在本月内的开发与业绩。\n' +
    '业务价值：盘活存量，评估库存转化。',
  repeat:
    '重复进线：按月份为当月重复进线；按期次含完班与当月效果。\n' +
    '业务价值：评估重复触达与二次转化。',
  repeatTerm:
    '重复进线·完班：所选期次内重复进线资源及转化（完班区块）。\n' +
    '业务价值：评估单期次重复触达转化。',
  freshRepeat:
    '新资源+重复进线：两档进线资源合并口径；按月份为当月合并，按期次为当月效果合并。\n' +
    '业务价值：评估前端获客与重复触达的整体转化。'
}

/** 单层列组（综合/库存/合并）二级表头：仅周期口径 */
export const PERIOD_ONLY_SCOPE_TIP =
  '周期数据：以所选统计月份/时间周期为范围；本列组不受「选择期次」影响。'

/** 列表「期次名称」列：避免误以为全表都绑定期次 */
export const TERM_NAME_COLUMN_TIP =
  '标识该行完班区块所属期次；仅右侧「完班数据」列组随「选择期次」变化，左侧周期区块不受此列约束。'

export const TRACKING_GROUP_TIPS: Record<ResourceGroupKey, string> = {
  ...RESOURCE_GROUP_TIPS,
  stock: RESOURCE_GROUP_TIPS.stock
}

/** 完班 / 周期 二级表头 ? */
export const DUAL_SCOPE_HEADER_TIPS = {
  termComplete:
    '完班数据：以所选期次（批次/完班）为统计范围；切换「选择期次」仅影响本列组下此块。',
  period:
    '周期数据：以所选统计月份/时间周期为统计范围；不受期次切换影响。',
  periodTermMode:
    '本月数据：以所选统计月份为范围的新进线及开通时间在月内的订单转化；与完班数据并列展示。'
} as const

type PerfFieldKey =
  | 'inbound'
  | 'developCount'
  | 'revenue'
  | 'developRate'
  | 'avgOrder'
  | 'rValue'
  | 'roi'
  | 'deleteResource'
  | 'deleteRate'

/** 业绩指标 · 单层列组字段气泡 */
export const PERF_FIELD_TIPS: Record<ResourceGroupKey, Record<PerfFieldKey, string>> = {
  total: {
    inbound: '新资源：本月分配给该员工（部门）的班次新资源客户数。',
    developCount: `开发量：本月内所有资源开通时间在本月的客户数（${ORDER_DEDUP}）`,
    developRate: `开发率 = 开发量 ÷ 新资源数 × 100%。${ROUND_NOTE}`,
    revenue: `业绩总和：本月内所有资源开通时间在本月内的订单业绩总金额。`,
    avgOrder: `客单价 = 业绩总和 ÷ 开发量。${ROUND_NOTE}`,
    rValue: `R值 = 业绩总和 ÷ 新资源数。${ROUND_NOTE}`,
    roi: '—',
    deleteResource: '—',
    deleteRate: '—'
  },
  fresh: {
    inbound: '新资源：本月内进线的新资源客户总数。',
    developCount: `开发量：本月内新资源开通时间在本月内的客户数（${ORDER_DEDUP}）`,
    developRate: `开发率 = 开发量 ÷ 新资源数 × 100%。${ROUND_NOTE}`,
    revenue: `业绩总和：本月内新资源开通时间在本月内的订单业绩总金额。`,
    avgOrder: `客单价 = 业绩总和 ÷ 开发量。${ROUND_NOTE}`,
    rValue: `R值 = 业绩总和 ÷ 新资源数。${ROUND_NOTE}`,
    roi: '—',
    deleteResource: '—',
    deleteRate:
      '删除率 = 本月内新资源中已删除归属业务企微客户数 ÷ 新资源数 × 100%。' +
      `加微按统计时点状态，删后又加回不计删微。${ROUND_NOTE}`
  },
  stock: {
    inbound:
      '上月有效库存资源数：上月新进线且上月未开发、非本月重复进线且与归属业务员为加微状态的资源数（月初定数，期间删微不减）。',
    developCount:
      `开发量：库存资源（非本月新资源/重复进线）开通时间在本月内的客户数（${ORDER_DEDUP}）`,
    developRate: `开发率 = 开发量 ÷ 上月有效库存资源数 × 100%。${ROUND_NOTE}`,
    revenue: `业绩总和：库存资源开通时间在本月内的订单业绩总金额。`,
    avgOrder: `客单价 = 业绩总和 ÷ 开发量。${ROUND_NOTE}`,
    rValue: `R值 = 业绩总和 ÷ 上月有效库存资源数。${ROUND_NOTE}`,
    roi: '—',
    deleteResource: '—',
    deleteRate:
      '删除率 =（上月新资源上月已删 + 上月新资源本月已删 − 上月已开发 − 本月重复进线）' +
      '÷（上月新资源数 − 上月已开发 − 本月重复进线）× 100%。分母为 0 时显示「—」。'
  },
  repeat: {
    inbound: '重复进线：本月期间与业务员为企微好友且带重复进线标签的客户数。',
    developCount: `开发量：本月内重复进线资源开通时间在本月内的客户数（${ORDER_DEDUP}）`,
    developRate: `开发率 = 开发量 ÷ 重复进线数 × 100%。${ROUND_NOTE}`,
    revenue: `业绩总和：本月内重复进线资源开通时间在本月内的订单业绩总金额。`,
    avgOrder: `客单价 = 业绩总和 ÷ 开发量。${ROUND_NOTE}`,
    rValue: `R 值 = 业绩总和 ÷ 重复进线数。${ROUND_NOTE}`,
    roi: '—',
    deleteResource: '—',
    deleteRate: '—'
  },
  freshRepeat: {
    inbound: '资源数：本月分配给该员工（部门）的新资源+重复进线客户数。',
    developCount: `开发量：本月内新资源+重复进线开通时间在本月内的客户数（${ORDER_DEDUP}）`,
    developRate: `开发率 = 开发量 ÷ 资源数 × 100%。${ROUND_NOTE}`,
    revenue: `业绩总和：本月内新资源+重复进线开通时间在本月内的订单业绩总金额。`,
    avgOrder: `客单价 = 业绩总和 ÷ 开发量。${ROUND_NOTE}`,
    rValue: `R 值 = 业绩总和 ÷ 资源数。${ROUND_NOTE}`,
    roi: '—',
    deleteResource: '—',
    deleteRate: '—'
  }
}

type DualScopeKey = 'termComplete' | 'period'

/** 新资源 · 完班/周期 字段气泡（在通用新资源口径上标注范围） */
const FRESH_DUAL_TIPS: Record<DualScopeKey, Record<PerfFieldKey, string>> = {
  termComplete: {
    inbound: '新资源：本期次进线的新资源客户总数。',
    developCount: `开发量：本期次新资源开通时间在本期次内的客户数（${ORDER_DEDUP}）`,
    developRate: `开发率 = 开发量 ÷ 新资源数 × 100%。${ROUND_NOTE}`,
    revenue: `业绩总和：本期次新资源开通时间在本期次内的订单业绩总金额。`,
    avgOrder: `客单价 = 业绩总和 ÷ 开发量。${ROUND_NOTE}`,
    rValue: `R值 = 业绩总和 ÷ 新资源数。${ROUND_NOTE}`,
    roi: '—',
    deleteResource: '—',
    deleteRate:
      '删除率 = 本期次内已删除归属业务企微客户数 ÷（新资源数 − 开发量）× 100%。' +
      `${ROUND_NOTE}`
  },
  period: {
    inbound: '新资源：本期次分配给该员工（部门）的新资源客户数。',
    developCount: `开发量：本期次新资源开通时间在本月内的客户数（${ORDER_DEDUP}）`,
    developRate: `开发率 = 开发量 ÷ 新资源数 × 100%。${ROUND_NOTE}`,
    revenue: `业绩总和：本期次新资源开通时间在本月内的订单业绩总金额。`,
    avgOrder: `客单价 = 业绩总和 ÷ 开发量。${ROUND_NOTE}`,
    rValue: `R值 = 业绩总和 ÷ 新资源数。${ROUND_NOTE}`,
    roi: '—',
    deleteResource: '—',
    deleteRate:
      '删除率 = 本月内新资源中已删除归属业务企微客户数 ÷ 新资源数 × 100%。' +
      `加微按统计时点状态。${ROUND_NOTE}`
  }
}

const REPEAT_DUAL_TIPS: Record<DualScopeKey, Record<PerfFieldKey, string>> = {
  termComplete: {
    inbound: '重复进线：本期次内重复进线且加企微好友的客户总数。',
    developCount: `开发量：本期次重复进线资源开通时间在本期次内的客户数（${ORDER_DEDUP}）`,
    developRate: `开发率 = 开发量 ÷ 重复进线数 × 100%。${ROUND_NOTE}`,
    revenue: `业绩总和：本期次内重复进线资源开通时间在本期次内的订单业绩总金额。`,
    avgOrder: `客单价 = 业绩总和 ÷ 开发量。${ROUND_NOTE}`,
    rValue: `R 值 = 业绩总和 ÷ 重复进线数。${ROUND_NOTE}`,
    roi: '—',
    deleteResource: '—',
    deleteRate: '—'
  },
  period: {
    inbound: '重复进线：本期次内重复进线且加企微好友的客户总数。',
    developCount: `开发量：本期次重复进线资源开通时间在本月内的客户数（${ORDER_DEDUP}）`,
    developRate: `开发率 = 开发量 ÷ 重复进线数 × 100%。${ROUND_NOTE}`,
    revenue: `业绩总和：本期次内重复进线资源开通时间在本月内的订单业绩总金额。`,
    avgOrder: `客单价 = 业绩总和 ÷ 开发量。${ROUND_NOTE}`,
    rValue: `R 值 = 业绩总和 ÷ 重复进线数。${ROUND_NOTE}`,
    roi: '—',
    deleteResource: '—',
    deleteRate: '—'
  }
}

export function perfFieldTip(group: ResourceGroupKey, field: PerfFieldKey): string {
  return PERF_FIELD_TIPS[group][field]
}

export function perfDualFieldTip(
  group: 'fresh' | 'repeat',
  scope: DualScopeKey,
  field: PerfFieldKey
): string {
  const map = group === 'fresh' ? FRESH_DUAL_TIPS : REPEAT_DUAL_TIPS
  return map[scope][field]
}

/** 表头列名（与需求表「字段名称」一致） */
export function perfInboundColumnLabel(
  group: 'total' | 'fresh' | 'stock' | 'repeat' | 'freshRepeat'
): string {
  if (group === 'freshRepeat') return '资源数'
  if (group === 'total' || group === 'fresh') return '新资源'
  if (group === 'stock') return '上月有效库存资源数'
  return '重复进线'
}

export const WIKI_REFUND_R_TIPS = {
  group: '综合数据 · 退款与 R（Wiki 52659487 班次/周期口径摘要）',
  refundCount: '退款单数：统计周期内全额退款订单笔数。',
  refundAmount: '退款金额：统计周期内发生退款的业绩扣减金额。',
  refundRate: '退款率 = 退款金额 ÷ 业绩总和 × 100%。',
  targetR: '目标 R：各渠道进线量 × 成本 × ROI 目标加权 ÷ 总进线量。',
  cycleR: '周期综合 R：周期内综合业绩 ÷ 班次进线量（与 R值 并列核对）。'
} as const

export const PROCESS_SUMMARY_TIPS = {
  group: '对齐 Wiki：业务拨打 + 团队人均拨打 + 看课行为摘要；与下方过程 Tab 同源。',
  dialCount: '业务拨打量（句子+CRM 外呼去重，参见 Wiki 52663401）。',
  dialPerCap: '团队人均拨打（参见 Wiki 57868302）。',
  bubbleRate: '冒泡率 = 冒泡量 ÷ 进线量，与跟踪指标·综合一致。',
  deleteRate: '删微率 = 删微量 ÷ 进线量，与跟踪指标·综合一致。',
  keyAttendRate: '售卖期关键直播节次到课率（如第 3 节），参见 Wiki 52661485。'
} as const

export const TRACKING_FIELD_TIPS: Record<
  ResourceGroupKey,
  Record<'inbound' | 'bubbleCount' | 'bubbleRate' | 'deleteCount' | 'deleteRate', string>
> = {
  total: {
    inbound: '进线量：与业绩表资源划分一致的过程口径。',
    bubbleCount: '冒泡量：统计周期内产生冒泡行为的客户数。',
    bubbleRate: '冒泡率 = 冒泡量 ÷ 进线量 × 100%。',
    deleteCount: '删微量：周期内删除企微好友的客户数。',
    deleteRate: '删微率 = 删微量 ÷ 进线量 × 100%。'
  },
  fresh: {
    inbound: '新资源进线量（与业绩表·新资源一致）。',
    bubbleCount: '新资源冒泡量。',
    bubbleRate: '冒泡率 = 冒泡量 ÷ 新资源进线量。',
    deleteCount: '新资源删微量。',
    deleteRate: '删微率 = 删微量 ÷ 新资源进线量。'
  },
  stock: {
    inbound: '上期库存资源进线量（与业绩表·库存资源一致）。',
    bubbleCount: '库存资源冒泡量。',
    bubbleRate: '冒泡率 = 冒泡量 ÷ 库存进线量。',
    deleteCount: '库存资源删微量。',
    deleteRate: '删微率 = 删微量 ÷ 库存进线量。'
  },
  repeat: {
    inbound: '重复进线进线量。',
    bubbleCount: '重复进线冒泡量。',
    bubbleRate: '冒泡率 = 冒泡量 ÷ 重复进线进线量。',
    deleteCount: '重复进线删微量。',
    deleteRate: '删微率 = 删微量 ÷ 重复进线进线量。'
  },
  freshRepeat: {
    inbound: '新资源 + 重复进线合计进线量。',
    bubbleCount: '合计冒泡量。',
    bubbleRate: '冒泡率 = 冒泡量 ÷ 合计进线量。',
    deleteCount: '合计删微量。',
    deleteRate: '删微率 = 删微量 ÷ 合计进线量。'
  }
}

export function trackingFieldTip(
  group: ResourceGroupKey,
  field: keyof (typeof TRACKING_FIELD_TIPS)['total']
): string {
  return TRACKING_FIELD_TIPS[group][field]
}

export const SLICE_METRIC_TIPS = PERF_FIELD_TIPS.fresh
export const TRACKING_SLICE_TIPS = TRACKING_FIELD_TIPS.total

export const STAT_QUERY_SCOPE_TIPS =
  '查期次：按培训期次/完班查询，完班数据随期次变化。\n' +
  '查月份：按统计月份/周期查询，周期数据随月份变化。'

export const STAT_CALIBER_TIPS = [
  `${STAT_CALIBER_LABEL.term_complete}：${STAT_CALIBER_DESC.term_complete}`,
  `${STAT_CALIBER_LABEL.current_month}：${STAT_CALIBER_DESC.current_month}`,
  `${STAT_CALIBER_LABEL.overall}：${STAT_CALIBER_DESC.overall}`
].join('\n')

export const DATA_ATTRIBUTION_TIP =
  '资源归属：开课前下分归属的销售。\n业绩归属：谁开发算谁。'

export const CHANNEL_DIMENSION_TIP =
  '勾选后在列表增加「渠道名称」列，按三级渠道统计，展示为「一级-二级-三级」；有按钮权限即可使用。'

export const TERM_DIMENSION_TIP =
  '勾选后在列表增加「期次名称」列；完班数据随所选期次变化，可与「选择期次」联动。'

export function sliceRevenue(slice: ResourceMetricSlice): number {
  return slice.revenue ?? slice.developCount * slice.avgOrder
}
