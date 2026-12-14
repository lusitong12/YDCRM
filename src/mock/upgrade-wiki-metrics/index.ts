import type { UpgradeWikiMetricRow } from '@/types/upgrade-wiki-metrics'

const rows: UpgradeWikiMetricRow[] = [
  {
    id: '1',
    roundType: '三升六',
    className: '量化六13班',
    classStatus: '售卖期',
    dept: '销售一部',
    group: '一部一组',
    team: '一组一小组',
    staff: '张三',
    currentResource: 420,
    stockResource: 86,
    targetAmount: 800000,
    actualAmount: 656000,
    targetRate: 82,
    concept1AttendRate: 68.4,
    concept1Finish80Rate: 52.1,
    concept1OnceRate: 41.2,
    concept1TwiceRate: 28.6,
    sell1AttendRate: 61.5,
    sell1QuoteRate: 34.8,
    sell1LessonOpenRate: 16.2,
    sell1DayOpenRate: 14.1,
    sell1NaturalOpenRate: 12.8,
    sell1AfterClassPayRate: 22.4
  },
  {
    id: '2',
    roundType: '六升八',
    className: '量化六12/1班',
    classStatus: '理念期',
    dept: '销售一部',
    group: '一部二组',
    team: '二组一小组',
    staff: '李四',
    currentResource: 380,
    stockResource: 72,
    targetAmount: 1200000,
    actualAmount: 912000,
    targetRate: 76,
    concept1AttendRate: 71.2,
    concept1Finish80Rate: 55.8,
    concept1OnceRate: 44.5,
    concept1TwiceRate: 31.2,
    sell1AttendRate: 0,
    sell1QuoteRate: 0,
    sell1LessonOpenRate: 0,
    sell1DayOpenRate: 0,
    sell1NaturalOpenRate: 0,
    sell1AfterClassPayRate: 0
  }
]

export function getUpgradeWikiMetricsMock(params: {
  coreOnly?: boolean
  roundType?: string
  classStatus?: string
}): UpgradeWikiMetricRow[] {
  let list = [...rows]
  if (params.roundType && params.roundType !== '全部') {
    list = list.filter((r) => r.roundType === params.roundType)
  }
  if (params.classStatus && params.classStatus !== '全部') {
    list = list.filter((r) => r.classStatus === params.classStatus)
  }
  return list
}