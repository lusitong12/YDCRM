import type { SopReportDashboardData } from '@/types/intelligent-sop'

/** 双层报表原型 Mock */
export function buildReportDashboardMock(): SopReportDashboardData {
  return {
    templateExecSummary: {
      periodLabel: '近 7 日 · 升级经理组',
      draftGenSuccessRate: 97.6,
      remindReachRate: 99.1,
      reviewMinutesMedian: 3.2,
      sendSuccessRate: 96.4,
      skipRate: 4.8
    },
    templateExecRows: [
      {
        id: 'tex-1',
        statDate: '2026-12-03',
        groupName: '升级一组',
        templateName: '升级售卖·行情跟进',
        draftsExpected: 7,
        draftsGenerated: 7,
        remindsTarget: 7,
        remindsDelivered: 7,
        reviewMinutesMedian: 2.8,
        sendsAttempted: 6,
        sendsSucceeded: 6,
        skippedCount: 1
      },
      {
        id: 'tex-2',
        statDate: '2026-12-03',
        groupName: '升级二组',
        templateName: '理念班·课前催到课',
        draftsExpected: 5,
        draftsGenerated: 4,
        remindsTarget: 4,
        remindsDelivered: 4,
        reviewMinutesMedian: 4.5,
        sendsAttempted: 4,
        sendsSucceeded: 4,
        skippedCount: 0
      },
      {
        id: 'tex-3',
        statDate: '2026-12-02',
        groupName: '升级一组',
        templateName: '量化训练营·日日装配',
        draftsExpected: 7,
        draftsGenerated: 7,
        remindsTarget: 7,
        remindsDelivered: 6,
        reviewMinutesMedian: 3.0,
        sendsAttempted: 5,
        sendsSucceeded: 5,
        skippedCount: 2
      }
    ],
    skipReasons: [
      { reason: '经理标记今日不发', count: 8, ratio: 42 },
      { reason: '当日变量缺失', count: 5, ratio: 26 },
      { reason: '客群为空', count: 4, ratio: 21 },
      { reason: '节假日模板停用', count: 2, ratio: 11 }
    ],
    assemblySummary: {
      periodLabel: '近 7 日 · 当日装配草稿',
      firstPassRate: 62.5,
      avgRevisionCount: 0.48,
      draftsTotal: 48
    },
    revisionTypes: [
      { type: '换策略标签/片段', count: 14, ratio: 41 },
      { type: '改措辞/调性', count: 11, ratio: 32 },
      { type: '换图片', count: 6, ratio: 18 },
      { type: '调整客群', count: 3, ratio: 9 }
    ],
    fragmentEffects: [
      {
        fragmentId: 'm-text-1',
        fragmentName: '售卖期沪深300行情跟进话术',
        strategyTheme: '售卖期-行情',
        usageCount: 22,
        firstPassRate: 58
      },
      {
        fragmentId: 'm-text-2',
        fragmentName: '理念班课前催到课',
        strategyTheme: '理念导入',
        usageCount: 15,
        firstPassRate: 71
      },
      {
        fragmentId: 'frag-idle-1',
        fragmentName: '静止期·持仓安抚短文',
        strategyTheme: '静止期-持仓安抚',
        usageCount: 9,
        firstPassRate: 44
      },
      {
        fragmentId: 'm-img-1',
        fragmentName: '12月行情直播海报',
        strategyTheme: '直播海报',
        usageCount: 18,
        firstPassRate: 83
      }
    ],
    phaseAssembly: [
      { phase: 'concept', phaseLabel: '理念期', draftCount: 18, firstPassRate: 68, avgReviewMinutes: 3.8 },
      { phase: 'sales', phaseLabel: '售卖期', draftCount: 22, firstPassRate: 59, avgReviewMinutes: 2.9 },
      { phase: 'idle', phaseLabel: '静止期', draftCount: 8, firstPassRate: 50, avgReviewMinutes: 4.2 }
    ]
  }
}