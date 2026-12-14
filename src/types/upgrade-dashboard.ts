import type { UpgradeClassStatus, UpgradeRoundType } from '@/types/upgrade-wiki-metrics'

export type UpgradeClassRole = '主班' | '分流班'
export type UpgradeLessonStage = 'grass' | 'concept' | 'sell'

export interface UpgradeBoardFilter {
  roundTypes: UpgradeRoundType[]
  classNames: string[]
  sellRangeStart: string | null
  sellRangeEnd: string | null
  classStatus: UpgradeClassStatus | '全部'
  classRoles: UpgradeClassRole[]
  coreOnly: boolean
  centerId: string | null
  deptId: string | null
  groupId: string | null
  teamId: string | null
  staffId: string | null
}

export interface UpgradeClassOverviewRow {
  id: string
  roundType: UpgradeRoundType
  className: string
  classRole: UpgradeClassRole
  classStatus: UpgradeClassStatus
  totalResource: number
  currentResource: number
  stockResource: number
  forbidCount: number
  forbidRate: number
  conceptPeriod: string
  sellPeriod: string
}

export interface UpgradePerfCompleteRow {
  className: string
  targetAmount: number
  actualAmount: number
  targetRate: number
  currentSharePct: number
  stockSharePct: number
  completePayRate: number
  completeOpenRate: number
  completePayR: number
  completeOpenR: number
}

export interface UpgradeLessonCell {
  lessonKey: string
  lessonLabel: string
  attendRate: number
  finish80Rate: number
  onceConceptRate?: number
  twiceConceptRate?: number
  quoteRate?: number
  /** 售卖期 · 下单率（报价后） */
  orderRate?: number
  lessonOpenRate?: number
  dayOpenRate?: number
  naturalOpenRate?: number
  afterClassPayRate?: number
  weak?: boolean
}

export interface UpgradeConceptStreakRow {
  className: string
  dept: string
  staff: string
  resource: number
  attend3: number
  attend3Rate: number
  attend5: number
  attend5Rate: number
  attend7: number
  attend7Rate: number
  finish3: number
  finish3Rate: number
  finish5: number
  finish5Rate: number
  finish7: number
  finish7Rate: number
}

export interface UpgradeRankSlice {
  staffName: string
  metricValue: number
  productStar?: string
}

export interface UpgradeBoardPayload {
  insight: { label: string; value: string; sub?: string; alert?: boolean }[]
  weakHint: string
  classes: UpgradeClassOverviewRow[]
  perf: UpgradePerfCompleteRow[]
  grassLessons: UpgradeLessonCell[]
  conceptLessons: UpgradeLessonCell[]
  sellLessons: UpgradeLessonCell[]
  streak: UpgradeConceptStreakRow[]
  rankTotal: UpgradeRankSlice[]
  rankByStar: UpgradeRankSlice[]
  rankRenew: UpgradeRankSlice[]
  wikiRows: import('@/types/upgrade-wiki-metrics').UpgradeWikiMetricRow[]
}