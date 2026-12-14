import type { SalesDimension } from '@/types/new-purchase-dimension-stats'
import type { UpgradeBoardFilter } from '@/types/upgrade-dashboard'

export interface UpgradeDimensionStatRow {
  id: string
  name: string
  centerName: string
  deptName: string
  groupName: string
  teamName: string
  classCount: number
  currentResource: number
  targetRate: number
  conceptAttendRate: number
  sellLessonOpenRate: number
  attendStreak7Rate: number
  upgradeDealCount: number
}

export interface UpgradeDimensionStatQuery extends UpgradeBoardFilter {
  dimension: SalesDimension
  page: number
  pageSize: number
}

export interface UpgradeDimensionStatResult {
  list: UpgradeDimensionStatRow[]
  total: number
  scopeText: string
}