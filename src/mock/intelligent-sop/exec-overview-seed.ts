import type {
  SopExecContentPiece,
  SopExecOverviewData,
  SopExecTaskFact,
  SopExecTermMeta
} from '@/types/intelligent-sop'

const TODAY = '2026-12-08'
const YESTERDAY = '2026-12-07'

/** 员工 → 部门（团队对比） */
const STAFF_DEPT: Record<string, string> = {
  周宁: '销售一部·升级一组',
  林夏: '销售一部·升级二组',
  赵启: '销售二部·训练营组',
  陈禾: '销售一部·升级二组'
}

const TERMS: SopExecTermMeta[] = [
  { termName: '社群261116-1期', phase: '理念期', staffName: '周宁', totalTasks: 12 },
  { termName: '社群261208-2期', phase: '售卖期', staffName: '林夏', totalTasks: 10 },
  { termName: '量化训练营32期', phase: '理念期', staffName: '赵启', totalTasks: 9 },
  { termName: '售卖1208-3期', phase: '售卖期', staffName: '陈禾', totalTasks: 6 }
]

function deptOf(staffName: string) {
  return STAFF_DEPT[staffName] || '未分配部门'
}

function pieces(text: string): SopExecContentPiece[] {
  return [
    { order: 1, kind: 'text', name: '文本话术', body: text },
    { order: 2, kind: 'image', name: '课程海报', body: '' },
    { order: 3, kind: 'video', name: '理念课回放', body: '' },
    { order: 4, kind: 'file', name: '产品说明.pdf', body: '' }
  ]
}

function sent(
  partial: Pick<SopExecTaskFact, 'id' | 'serviceDate' | 'termName' | 'phase' | 'staffName'> &
    Partial<SopExecTaskFact>
): SopExecTaskFact {
  return {
    plannedSendAt: '09:00',
    reviewedAt: '08:40',
    disposition: 'on_time',
    skipReason: '',
    shouldCount: 0,
    successCount: 0,
    failCount: 0,
    modified: false,
    reviewMinutes: 6,
    contents: pieces('按昨日收盘要点跟进，不新增收益承诺。'),
    promptNote: '',
    ...partial,
    deptName: partial.deptName || deptOf(partial.staffName)
  }
}

function idle(
  partial: Pick<
    SopExecTaskFact,
    'id' | 'serviceDate' | 'termName' | 'phase' | 'staffName' | 'disposition'
  > &
    Partial<SopExecTaskFact>
): SopExecTaskFact {
  return {
    plannedSendAt: '09:00',
    reviewedAt: '—',
    skipReason: '',
    shouldCount: 0,
    successCount: 0,
    failCount: 0,
    modified: false,
    reviewMinutes: -1,
    contents: [],
    promptNote: '',
    ...partial,
    deptName: partial.deptName || deptOf(partial.staffName)
  }
}

const TASKS: SopExecTaskFact[] = [
  sent({
    id: 'ex-a1',
    serviceDate: TODAY,
    termName: '社群261116-1期',
    phase: '理念期',
    staffName: '周宁',
    plannedSendAt: '08:30',
    reviewedAt: '08:12',
    shouldCount: 40,
    successCount: 36,
    failCount: 4,
    reviewMinutes: 8
  }),
  sent({
    id: 'ex-a2',
    serviceDate: TODAY,
    termName: '社群261116-1期',
    phase: '理念期',
    staffName: '周宁',
    plannedSendAt: '12:00',
    reviewedAt: '13:05',
    disposition: 'overdue_sent',
    shouldCount: 40,
    successCount: 30,
    failCount: 8,
    modified: true,
    reviewMinutes: 55,
    contents: pieces('把开场改成先问持仓，再给今日看点。'),
    promptNote: '开场先问持仓，少用催促句'
  }),
  idle({
    id: 'ex-a3',
    serviceDate: TODAY,
    termName: '社群261116-1期',
    phase: '理念期',
    staffName: '周宁',
    disposition: 'overdue_unsent',
    plannedSendAt: '15:00'
  }),
  idle({
    id: 'ex-a4',
    serviceDate: TODAY,
    termName: '社群261116-1期',
    phase: '理念期',
    staffName: '周宁',
    disposition: 'pending',
    plannedSendAt: '21:30'
  }),
  idle({
    id: 'ex-a5',
    serviceDate: TODAY,
    termName: '社群261116-1期',
    phase: '理念期',
    staffName: '周宁',
    disposition: 'cancelled',
    skipReason: 'manager_skip',
    plannedSendAt: '18:00',
    reviewedAt: '17:40'
  }),
  sent({
    id: 'ex-a6',
    serviceDate: YESTERDAY,
    termName: '社群261116-1期',
    phase: '理念期',
    staffName: '周宁',
    shouldCount: 40,
    successCount: 36,
    failCount: 2,
    reviewMinutes: 12
  }),
  idle({
    id: 'ex-a7',
    serviceDate: YESTERDAY,
    termName: '社群261116-1期',
    phase: '理念期',
    staffName: '周宁',
    disposition: 'overdue_unsent',
    plannedSendAt: '16:00'
  }),
  idle({
    id: 'ex-a8',
    serviceDate: YESTERDAY,
    termName: '社群261116-1期',
    phase: '理念期',
    staffName: '周宁',
    disposition: 'skipped',
    skipReason: 'empty_audience',
    plannedSendAt: '11:00'
  }),
  sent({
    id: 'ex-b1',
    serviceDate: TODAY,
    termName: '社群261208-2期',
    phase: '售卖期',
    staffName: '林夏',
    shouldCount: 30,
    successCount: 30,
    failCount: 0,
    reviewMinutes: 6,
    contents: pieces('售卖期行情跟进，保留风险提示。')
  }),
  sent({
    id: 'ex-b2',
    serviceDate: TODAY,
    termName: '社群261208-2期',
    phase: '售卖期',
    staffName: '林夏',
    plannedSendAt: '11:00',
    reviewedAt: '10:42',
    shouldCount: 30,
    successCount: 28,
    failCount: 1,
    reviewMinutes: 5
  }),
  sent({
    id: 'ex-b3',
    serviceDate: TODAY,
    termName: '社群261208-2期',
    phase: '售卖期',
    staffName: '林夏',
    plannedSendAt: '14:00',
    reviewedAt: '13:40',
    shouldCount: 15,
    successCount: 15,
    failCount: 0,
    modified: true,
    reviewMinutes: 7,
    promptNote: '海报换成今日直播场次'
  }),
  idle({
    id: 'ex-b4',
    serviceDate: TODAY,
    termName: '社群261208-2期',
    phase: '售卖期',
    staffName: '林夏',
    disposition: 'pending',
    plannedSendAt: '21:00'
  }),
  sent({
    id: 'ex-b5',
    serviceDate: YESTERDAY,
    termName: '社群261208-2期',
    phase: '售卖期',
    staffName: '林夏',
    shouldCount: 20,
    successCount: 20,
    failCount: 0,
    reviewMinutes: 4
  }),
  sent({
    id: 'ex-b6',
    serviceDate: YESTERDAY,
    termName: '社群261208-2期',
    phase: '售卖期',
    staffName: '林夏',
    plannedSendAt: '11:00',
    shouldCount: 20,
    successCount: 18,
    failCount: 2,
    reviewMinutes: 4
  }),
  sent({
    id: 'ex-b7',
    serviceDate: YESTERDAY,
    termName: '社群261208-2期',
    phase: '售卖期',
    staffName: '林夏',
    plannedSendAt: '15:00',
    shouldCount: 20,
    successCount: 20,
    failCount: 0,
    reviewMinutes: 5
  }),
  sent({
    id: 'ex-b8',
    serviceDate: YESTERDAY,
    termName: '社群261208-2期',
    phase: '售卖期',
    staffName: '林夏',
    plannedSendAt: '18:00',
    reviewedAt: '18:28',
    disposition: 'overdue_sent',
    shouldCount: 20,
    successCount: 16,
    failCount: 4,
    reviewMinutes: 28
  }),
  sent({
    id: 'ex-c1',
    serviceDate: TODAY,
    termName: '量化训练营32期',
    phase: '理念期',
    staffName: '赵启',
    shouldCount: 12,
    successCount: 12,
    failCount: 0,
    reviewMinutes: 9
  }),
  sent({
    id: 'ex-c2',
    serviceDate: TODAY,
    termName: '量化训练营32期',
    phase: '理念期',
    staffName: '赵启',
    plannedSendAt: '10:30',
    reviewedAt: '11:20',
    disposition: 'overdue_sent',
    shouldCount: 12,
    successCount: 8,
    failCount: 4,
    modified: true,
    reviewMinutes: 48,
    promptNote: '删掉收益举例，只留课程时间'
  }),
  idle({
    id: 'ex-c3',
    serviceDate: TODAY,
    termName: '量化训练营32期',
    phase: '理念期',
    staffName: '赵启',
    disposition: 'overdue_unsent',
    plannedSendAt: '16:30'
  }),
  idle({
    id: 'ex-c4',
    serviceDate: TODAY,
    termName: '量化训练营32期',
    phase: '理念期',
    staffName: '赵启',
    disposition: 'skipped',
    skipReason: 'empty_audience',
    plannedSendAt: '19:00'
  }),
  sent({
    id: 'ex-c5',
    serviceDate: YESTERDAY,
    termName: '量化训练营32期',
    phase: '理念期',
    staffName: '赵启',
    plannedSendAt: '09:30',
    reviewedAt: '10:40',
    disposition: 'overdue_sent',
    shouldCount: 12,
    successCount: 6,
    failCount: 6,
    modified: true,
    reviewMinutes: 60,
    promptNote: '改成晚课提醒，不要早课话术'
  }),
  idle({
    id: 'ex-c6',
    serviceDate: YESTERDAY,
    termName: '量化训练营32期',
    phase: '理念期',
    staffName: '赵启',
    disposition: 'overdue_unsent',
    plannedSendAt: '14:30'
  }),
  sent({
    id: 'ex-d1',
    serviceDate: TODAY,
    termName: '售卖1208-3期',
    phase: '售卖期',
    staffName: '陈禾',
    shouldCount: 10,
    successCount: 10,
    failCount: 0,
    reviewMinutes: 6
  }),
  idle({
    id: 'ex-d2',
    serviceDate: TODAY,
    termName: '售卖1208-3期',
    phase: '售卖期',
    staffName: '陈禾',
    disposition: 'cancelled',
    skipReason: 'manager_skip',
    plannedSendAt: '13:00',
    reviewedAt: '12:20'
  }),
  idle({
    id: 'ex-d3',
    serviceDate: TODAY,
    termName: '售卖1208-3期',
    phase: '售卖期',
    staffName: '陈禾',
    disposition: 'overdue_unsent',
    plannedSendAt: '17:00'
  }),
  sent({
    id: 'ex-d4',
    serviceDate: YESTERDAY,
    termName: '售卖1208-3期',
    phase: '售卖期',
    staffName: '陈禾',
    modified: true,
    shouldCount: 10,
    successCount: 8,
    failCount: 2,
    reviewMinutes: 15,
    promptNote: '把产品名换成本期训练营'
  }),
  // 近7天中间日：日/周趋势样本
  sent({
    id: 'ex-m0',
    serviceDate: '2026-12-02',
    termName: '社群261116-1期',
    phase: '理念期',
    staffName: '周宁',
    shouldCount: 22,
    successCount: 18,
    failCount: 4,
    reviewMinutes: 7
  }),
  sent({
    id: 'ex-m0b',
    serviceDate: '2026-12-02',
    termName: '社群261208-2期',
    phase: '售卖期',
    staffName: '林夏',
    shouldCount: 15,
    successCount: 14,
    failCount: 1,
    reviewMinutes: 5
  }),
  sent({
    id: 'ex-m1',
    serviceDate: '2026-12-03',
    termName: '社群261116-1期',
    phase: '理念期',
    staffName: '周宁',
    shouldCount: 30,
    successCount: 24,
    failCount: 6,
    reviewMinutes: 10
  }),
  idle({
    id: 'ex-m2',
    serviceDate: '2026-12-03',
    termName: '社群261116-1期',
    phase: '理念期',
    staffName: '周宁',
    disposition: 'pending',
    plannedSendAt: '14:00'
  }),
  sent({
    id: 'ex-m3',
    serviceDate: '2026-12-04',
    termName: '社群261208-2期',
    phase: '售卖期',
    staffName: '林夏',
    shouldCount: 20,
    successCount: 20,
    failCount: 0,
    reviewMinutes: 5
  }),
  sent({
    id: 'ex-m4',
    serviceDate: '2026-12-04',
    termName: '量化训练营32期',
    phase: '理念期',
    staffName: '赵启',
    disposition: 'overdue_sent',
    shouldCount: 12,
    successCount: 6,
    failCount: 6,
    reviewMinutes: 40
  }),
  sent({
    id: 'ex-m5',
    serviceDate: '2026-12-05',
    termName: '社群261116-1期',
    phase: '理念期',
    staffName: '周宁',
    shouldCount: 28,
    successCount: 22,
    failCount: 6,
    reviewMinutes: 9
  }),
  sent({
    id: 'ex-m6',
    serviceDate: '2026-12-05',
    termName: '售卖1208-3期',
    phase: '售卖期',
    staffName: '陈禾',
    shouldCount: 10,
    successCount: 9,
    failCount: 1,
    reviewMinutes: 7
  }),
  idle({
    id: 'ex-m7',
    serviceDate: '2026-12-06',
    termName: '量化训练营32期',
    phase: '理念期',
    staffName: '赵启',
    disposition: 'overdue_unsent',
    plannedSendAt: '11:00'
  }),
  sent({
    id: 'ex-m8',
    serviceDate: '2026-12-06',
    termName: '社群261208-2期',
    phase: '售卖期',
    staffName: '林夏',
    shouldCount: 18,
    successCount: 16,
    failCount: 2,
    reviewMinutes: 6
  }),
  // 上一等长区间（相对近7天）：对照升降
  sent({
    id: 'ex-p1',
    serviceDate: '2026-11-30',
    termName: '社群261116-1期',
    phase: '理念期',
    staffName: '周宁',
    shouldCount: 40,
    successCount: 20,
    failCount: 10,
    reviewMinutes: 20
  }),
  idle({
    id: 'ex-p2',
    serviceDate: '2026-11-30',
    termName: '社群261116-1期',
    phase: '理念期',
    staffName: '周宁',
    disposition: 'overdue_unsent',
    plannedSendAt: '15:00'
  }),
  idle({
    id: 'ex-p3',
    serviceDate: '2026-11-29',
    termName: '社群261116-1期',
    phase: '理念期',
    staffName: '周宁',
    disposition: 'pending',
    plannedSendAt: '10:00'
  }),
  sent({
    id: 'ex-p4',
    serviceDate: '2026-11-30',
    termName: '社群261208-2期',
    phase: '售卖期',
    staffName: '林夏',
    shouldCount: 20,
    successCount: 20,
    failCount: 0,
    reviewMinutes: 5
  }),
  sent({
    id: 'ex-p5',
    serviceDate: '2026-11-29',
    termName: '社群261208-2期',
    phase: '售卖期',
    staffName: '林夏',
    shouldCount: 20,
    successCount: 18,
    failCount: 2,
    reviewMinutes: 6
  }),
  sent({
    id: 'ex-p6',
    serviceDate: '2026-11-28',
    termName: '社群261208-2期',
    phase: '售卖期',
    staffName: '陈禾',
    shouldCount: 10,
    successCount: 10,
    failCount: 0,
    reviewMinutes: 4
  }),
  idle({
    id: 'ex-p7',
    serviceDate: '2026-11-30',
    termName: '量化训练营32期',
    phase: '理念期',
    staffName: '赵启',
    disposition: 'overdue_unsent',
    plannedSendAt: '11:00'
  }),
  sent({
    id: 'ex-p8',
    serviceDate: '2026-11-29',
    termName: '量化训练营32期',
    phase: '理念期',
    staffName: '赵启',
    disposition: 'overdue_sent',
    shouldCount: 12,
    successCount: 4,
    failCount: 8,
    reviewMinutes: 50
  }),
  idle({
    id: 'ex-p9',
    serviceDate: '2026-11-28',
    termName: '量化训练营32期',
    phase: '理念期',
    staffName: '赵启',
    disposition: 'pending',
    plannedSendAt: '16:00'
  })
]

/** 近周/近月趋势样本：覆盖柱图近 7 周期 */
function pushHistoryTrendSamples(list: SopExecTaskFact[]) {
  const weekAnchors = ['2026-11-18', '2026-11-11', '2026-11-04', '2026-10-28', '2026-10-21']
  weekAnchors.forEach((day, wi) => {
    list.push(
      sent({
        id: `ex-w${wi}-a`,
        serviceDate: day,
        termName: '社群261116-1期',
        phase: '理念期',
        staffName: '周宁',
        shouldCount: 20 + wi,
        successCount: 14 + wi,
        failCount: 4,
        reviewMinutes: 8 + wi
      }),
      sent({
        id: `ex-w${wi}-b`,
        serviceDate: day,
        termName: '社群261208-2期',
        phase: '售卖期',
        staffName: '林夏',
        shouldCount: 16,
        successCount: 12 + (wi % 3),
        failCount: 2,
        reviewMinutes: 5
      }),
      idle({
        id: `ex-w${wi}-c`,
        serviceDate: day,
        termName: '量化训练营32期',
        phase: '理念期',
        staffName: '赵启',
        disposition: wi % 2 ? 'overdue_unsent' : 'pending',
        plannedSendAt: '11:00'
      }),
      sent({
        id: `ex-w${wi}-d`,
        serviceDate: day,
        termName: '量化训练营32期',
        phase: '理念期',
        staffName: '赵启',
        disposition: 'overdue_sent',
        shouldCount: 10,
        successCount: 4 + (wi % 4),
        failCount: 3,
        reviewMinutes: 30
      })
    )
  })
  const monthAnchors = ['2026-10-15', '2026-09-12', '2026-08-18', '2026-07-20', '2026-06-22']
  monthAnchors.forEach((day, mi) => {
    list.push(
      sent({
        id: `ex-mo${mi}-a`,
        serviceDate: day,
        termName: '社群261116-1期',
        phase: '理念期',
        staffName: '周宁',
        shouldCount: 35,
        successCount: 28 - mi,
        failCount: 4,
        reviewMinutes: 10
      }),
      sent({
        id: `ex-mo${mi}-b`,
        serviceDate: day,
        termName: '售卖1208-3期',
        phase: '售卖期',
        staffName: '陈禾',
        shouldCount: 14,
        successCount: 12,
        failCount: 1,
        reviewMinutes: 6
      }),
      sent({
        id: `ex-mo${mi}-c`,
        serviceDate: day,
        termName: '量化训练营32期',
        phase: '理念期',
        staffName: '赵启',
        disposition: mi % 2 ? 'overdue_sent' : 'on_time',
        shouldCount: 12,
        successCount: 8,
        failCount: 2,
        reviewMinutes: 20
      })
    )
  })
}

pushHistoryTrendSamples(TASKS)

/** 演示：部分任务本身无需内容审核 */
const REVIEW_NOT_REQUIRED_IDS = new Set([
  'ex-a4',
  'ex-a6',
  'ex-a7',
  'ex-b3',
  'ex-c2',
  'ex-c5',
  'ex-d2'
])

/** 执行总览演示数据。落点已按计划发送时间划好，演示时钟固定在当日 20:00。 */
export function buildExecOverviewMock(): SopExecOverviewData {
  return {
    today: TODAY,
    yesterday: YESTERDAY,
    terms: TERMS.map((item) => ({ ...item })),
    tasks: TASKS.map((item) => {
      const reviewNotRequired = item.reviewNotRequired || REVIEW_NOT_REQUIRED_IDS.has(item.id)
      return {
        ...item,
        reviewNotRequired: reviewNotRequired || undefined,
        contents: item.contents.map((piece) => ({ ...piece }))
      }
    })
  }
}
