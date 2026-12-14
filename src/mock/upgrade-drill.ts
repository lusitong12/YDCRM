export type UpgradeLessonStage = 'grass' | 'concept' | 'sell'

export interface UpgradeWatchDrillRow {
  customerId: string
  customerName: string
  staff: string
  attendMinutes: number
  finish80: boolean
  peakMinute: string
  commentCount: number
  onceConcept?: string
  twiceConcept?: string
}

export interface UpgradeCustomerDrillRow {
  customerId: string
  customerName: string
  phoneMask: string
  lessonLabel: string
  attendStatus: string
  quoteStatus?: string
  orderStatus?: string
  payStatus?: string
  openStatus?: string
  onceConcept?: string
  twiceConcept?: string
}

export interface UpgradeStreakDrillRow {
  customerId: string
  customerName: string
  streakType: string
  streakLessons: number
  resourceType: string
}

/** 看课行为 16166490 · Mock */
export function listUpgradeWatchDrillMock(
  _className: string,
  _lessonLabel: string,
  stage: UpgradeLessonStage
): UpgradeWatchDrillRow[] {
  return Array.from({ length: 8 }, (_, i) => {
    const row: UpgradeWatchDrillRow = {
      customerId: `u-${i + 1}`,
      customerName: `客户${String.fromCharCode(65 + i)}`,
      staff: i % 2 ? '张三' : '李四',
      attendMinutes: 42 + i * 7,
      finish80: i % 3 !== 0,
      peakMinute: `${19 + (i % 2)}:${10 + i * 3}`,
      commentCount: i % 4
    }
    if (stage === 'concept') {
      row.onceConcept = i % 4 === 0 ? '未完成' : '已完成'
      row.twiceConcept = i % 5 === 0 ? '未完成' : '已完成'
    }
    return row
  })
}

/** 听课客户 16176419 · Mock */
export function listUpgradeCustomerDrillMock(
  _className: string,
  lessonLabel: string,
  stage: UpgradeLessonStage
): UpgradeCustomerDrillRow[] {
  return Array.from({ length: 10 }, (_, i) => {
    const row: UpgradeCustomerDrillRow = {
      customerId: `c-${i + 1}`,
      customerName: `学员${i + 1}`,
      phoneMask: `138****${1000 + i}`,
      lessonLabel,
      attendStatus: i % 5 === 0 ? '未到课' : '已到课'
    }
    if (stage === 'concept') {
      row.onceConcept = i % 4 === 0 ? '未认同' : '一次认同'
      row.twiceConcept = i % 5 === 0 ? '未认同' : '二次认同'
    }
    if (stage === 'sell') {
      row.quoteStatus = i % 6 === 0 ? '未报价' : '已报价'
      row.orderStatus = i % 7 === 0 ? '未下单' : '已下单'
      row.payStatus = i % 8 === 0 ? '未支付' : '已支付'
      row.openStatus = i % 9 === 0 ? '未开通' : '已开通'
    }
    return row
  })
}

/** 连续明细 62820556 · Mock */
export function listUpgradeStreakDrillMock(streakLabel: string, resourceType: string): UpgradeStreakDrillRow[] {
  return Array.from({ length: 12 }, (_, i) => ({
    customerId: `s-${i + 1}`,
    customerName: `粘性客户${i + 1}`,
    streakType: streakLabel,
    streakLessons: Number(streakLabel.match(/\d+/)?.[0] ?? 3),
    resourceType
  }))
}

export interface UpgradeRankDailyRow {
  date: string
  orderCount: number
  amount: number
  productStar: string
}

export function listUpgradeRankDailyMock(_staffName: string): UpgradeRankDailyRow[] {
  return Array.from({ length: 7 }, (_, i) => ({
    date: `2025-09-0${i + 1}`,
    orderCount: 2 + (i % 3),
    amount: 12800 + i * 2400,
    productStar: i % 2 ? '六星' : '八星'
  }))
}