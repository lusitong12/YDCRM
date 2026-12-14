/** 升级看板 · Wiki 16160945 部门四级指标 */

export type UpgradeRoundType = '三升六' | '六升八' | '八升十'
export type UpgradeClassStatus = '理念期' | '售卖期' | '已完班'

export interface UpgradeWikiMetricRow {
  id: string
  roundType: UpgradeRoundType
  className: string
  classStatus: UpgradeClassStatus
  dept: string
  group: string
  team: string
  staff: string
  currentResource: number
  stockResource: number
  targetAmount: number
  actualAmount: number
  targetRate: number
  concept1AttendRate: number
  concept1Finish80Rate: number
  concept1OnceRate: number
  concept1TwiceRate: number
  sell1AttendRate: number
  sell1QuoteRate: number
  sell1LessonOpenRate: number
  sell1DayOpenRate: number
  sell1NaturalOpenRate: number
  sell1AfterClassPayRate: number
}

export const UPGRADE_CORE_METRIC_KEYS = [
  'targetRate',
  'concept1AttendRate',
  'concept1Finish80Rate',
  'sell1AttendRate',
  'sell1LessonOpenRate',
  'sell1DayOpenRate',
  'sell1NaturalOpenRate'
] as const