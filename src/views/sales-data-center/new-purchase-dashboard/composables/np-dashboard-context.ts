import type { InjectionKey, Ref } from 'vue'
import type { PageStatFilter, SalesDimension } from '@/types/new-purchase-dimension-stats'
import type { NpWatchLessonRow } from '@/types/new-purchase-wiki-modules'

export interface NpDashboardContext {
  appliedFilter: Readonly<Ref<PageStatFilter>>
  salesDimension: Readonly<Ref<SalesDimension>>
  scopeEcho: Readonly<Ref<string>>
  openPeakMinute: (row: NpWatchLessonRow) => void
  openConvertDrill: (payload: { segment: string; stepLabel: string }) => void
  openCoreLockDetail: (date: string) => void
  exportLiveComments: (payload: { term: string; lesson: string }) => void
  openBehaviorStar: (customerId: string) => void
  openRankDaily: (staffName: string, metricLabel: string) => void
}

export const NP_DASHBOARD_CTX: InjectionKey<NpDashboardContext> = Symbol('np-dashboard-ctx')