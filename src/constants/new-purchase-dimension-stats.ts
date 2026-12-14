/** 新购销售看板 · 业绩指标文案（业务评审对齐） */

import type { StatCaliber, StatQueryScope } from '@/types/new-purchase-dimension-stats'

export const STAT_QUERY_SCOPE_LABEL: Record<StatQueryScope, string> = {
  by_term: '按期次统计',
  by_date_range: '按月份统计'
}

export const STAT_QUERY_SCOPE_TIP: Record<StatQueryScope, string> = {
  by_date_range:
    '按自然月查看五列组（综合、新资源、库存、重复进线、合并）；可勾选区分渠道。',
  by_term:
    '按培训期次查看新资源/重复进线（完班数据+本月数据）及合并列；可筛月份、期次、课程状态，可勾选区分渠道。列表含期次名称。'
}

export const STAT_CALIBER_LABEL: Record<StatCaliber, string> = {
  term_complete: '完班（批次内）',
  current_month: '上期库存（自然月）',
  overall: '周期统计'
}

/** 业绩口径说明（筛选下拉与说明条） */
export const STAT_CALIBER_DESC: Record<StatCaliber, string> = {
  term_complete:
    '以培训批次（期次/完班）为界：该批次内进线的新资源及对应开发、业绩、删除率等；默认含最近完班批次。',
  current_month:
    '上期库存按自然月整月计算（上月新进线 − 已开发 − 已删除），非任意起止日；本周期库存资源的开发与业绩。',
  overall: '以所选统计周期为界：周期内新进线及周期内开发/业绩（不限于单一批次）。'
}

/** @deprecated 指标定义已迁至表头 ? 提示，见 new-purchase-metric-tips.ts */
export const RESOURCE_DEFINITION_ALERT = '各指标名称旁 ? 可查看定义；切换业绩口径后查询生效。'
