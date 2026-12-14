/**
 * 仪表盘开户统计：周期内开户数、开通自动化交易客户
 */

import {
  ACCOUNT_OPEN_STAT_TODAY,
  summarizeAccountOpenFollowMock
} from '@/mock/business-stats/account-open-follow'
import type {
  AccountOpenDashboardBlock,
  DashboardKpiItem,
  DashboardPeriod
} from '@/types/sales-dashboard'

function kpi(
  key: string,
  label: string,
  value: number | string,
  link: string,
  extra?: Pick<DashboardKpiItem, 'sub' | 'tip'>
): DashboardKpiItem {
  return { key, label, value: String(value), link, ...extra }
}

function followLink(dateStart: string, dateEnd: string) {
  const qs = new URLSearchParams({ dateStart, dateEnd }).toString()
  return `/business-stats/account-open-follow?${qs}`
}

function shiftDate(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00`)
  d.setDate(d.getDate() + days)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function periodRange(period: DashboardPeriod) {
  const end = ACCOUNT_OPEN_STAT_TODAY
  if (period === 'today') {
    return { start: end, end, label: '今日' }
  }
  const start = shiftDate(end, period === '14d' ? -13 : -6)
  return { start, end, label: period === '14d' ? '近 14 天' : '近 7 天' }
}

/** 组装仪表盘开户统计（仅周期开户数、开通自动化交易） */
export function buildAccountOpenDashboard(period: DashboardPeriod): AccountOpenDashboardBlock {
  const { start, end, label } = periodRange(period)
  const s = summarizeAccountOpenFollowMock({ dateStart: start, dateEnd: end })
  const link = followLink(start, end)
  const ptShare = s.periodOpenTotal
    ? `${Math.round((s.periodOpenPt / s.periodOpenTotal) * 1000) / 10}%`
    : '0%'
  return {
    reportLink: link,
    periodLabel: label,
    items: [
      kpi('periodOpen', '周期开户数', s.periodOpenTotal, link, {
        sub: `${label} · 普通 ${s.periodOpenNormal} · 自动化 ${s.periodOpenPt}`,
        tip: '统计周期内新开户合计，口径同开户跟进报表；点击查看明细'
      }),
      kpi('periodPt', '开通自动化交易', s.periodOpenPt, link, {
        sub: `${label} · 占开户 ${ptShare}`,
        tip: '统计周期内开通自动化交易的客户数；点击查看明细'
      })
    ]
  }
}
