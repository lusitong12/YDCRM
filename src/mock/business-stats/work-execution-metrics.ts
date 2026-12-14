/** 工作执行统计指标计算（Mock 共用） */

import type { ConceptWorkMetrics, SalesWorkMetrics } from '@/types/business-stats'

export function rate(num: number, den: number): string {
  if (!den) return '0.00%'
  return `${((num / den) * 100).toFixed(2)}%`
}

export function conceptMetrics(
  base: number,
  views: number[],
  partial: {
    wechatCount: number
    accountCount: number
    todayFirstConcept: number
    totalFirstConcept: number
    todaySecondConcept: number
    totalSecondConcept: number
  }
): ConceptWorkMetrics {
  return {
    wechatCount: partial.wechatCount,
    wechatRate: rate(partial.wechatCount, base),
    accountCount: partial.accountCount,
    accountRate: rate(partial.accountCount, base),
    todayFirstConcept: partial.todayFirstConcept,
    totalFirstConcept: partial.totalFirstConcept,
    firstConceptRate: rate(partial.totalFirstConcept, base),
    todaySecondConcept: partial.todaySecondConcept,
    totalSecondConcept: partial.totalSecondConcept,
    secondConceptRate: rate(partial.totalSecondConcept, base),
    viewConceptCounts: views,
    viewConceptRates: views.map((v) => rate(v, base))
  }
}

export function salesMetrics(
  base: number,
  partial: Omit<SalesWorkMetrics, 'totalQuoteRate' | 'totalOrderRate' | 'quoteConvertRate'>
): SalesWorkMetrics {
  return {
    ...partial,
    totalQuoteRate: rate(partial.roundQuoteCount, base),
    totalOrderRate: rate(partial.totalOrderCount, base),
    quoteConvertRate: rate(partial.totalOrderCount, partial.roundQuoteCount)
  }
}
