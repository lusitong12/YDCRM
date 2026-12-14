/** 新购看板 · Wiki 对齐扩展模块（Mock / 接口共用类型） */

import type { FunnelStep } from '@/types/sales-dashboard'

export interface NpDialRow {
  dialDate: string
  dept: string
  staff: string
  clueCount: number
  dialCount: number
  connectCount: number
  talkMinutes: number
  connectRate: number
  newClueAssigned: number
  newClueDialed: number
  newClueCoverage: number
}

export interface NpDialTrendPoint {
  date: string
  connectRate: number
  dialCount: number
}

export type NpWatchSlot = '汇总' | '16点直播' | '16点录播' | '19点伪直' | '19点录播'

export interface NpWatchLessonRow {
  /** 开课日期 YYYY-MM-DD，支持列表日期范围筛选 */
  courseDate: string
  term: string
  lesson: string
  slot: NpWatchSlot
  inbound: number
  attend: number
  attendRate: number
  finish80Rate: number
  activeRate: number
  liveOrderRate: number
  /** 峰值人数；16点直播可下钻分钟趋势 */
  peakCount?: number
  peakMinute?: number
}

export type NpConvertSegment = 'lesson' | 'live16' | 'live19' | 'offline'

export interface NpConvertTableRow {
  dept: string
  staff: string
  inbound: number
  browse: number
  browseRate: number
  order: number
  orderRate: number
  pay: number
  payRate: number
  open: number
  openRate: number
}

export interface NpConvertSegmentBlock {
  segment: NpConvertSegment
  label: string
  guidance: string
  funnel: FunnelStep[]
  rows: NpConvertTableRow[]
}

export interface NpCoreLockDayRow {
  date: string
  qrcodeView: number
  codeSave: number
  miniapp: number
  addWecom: number
}

export interface NpMonthlyRepeatDevRow {
  month: string
  term: string
  totalResource: number
  compositePayRate: number
  newResPayRate: number
  repeatResPayRate: number
  otherPayRate: number
}

export interface NpDevRateTierRow {
  tier: string
  headcount: number
  sharePct: number
}

export interface NpDevRateStaffRow {
  dept: string
  staff: string
  devRate: number
  tier: string
  resourceCount: number
  payCount: number
}

export interface NpWikiModulesData {
  dialStats: NpDialRow[]
  dialTrend: NpDialTrendPoint[]
  watchLessons: NpWatchLessonRow[]
  convertBlocks: NpConvertSegmentBlock[]
  coreLockDaily: NpCoreLockDayRow[]
  monthlyRepeatDev: NpMonthlyRepeatDevRow[]
  devRateTiers: NpDevRateTierRow[]
  devRateStaff: NpDevRateStaffRow[]
}