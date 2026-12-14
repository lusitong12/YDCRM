/**
 * 期次统计 Mock
 */

import type {
  MonitorDetail,
  OrgDimension,
  TermStatsPage,
  TermStatsQuery,
  TermStatsRow
} from '@/types/term-stats'
const seed: TermStatsRow[] = [
  {
    id: 1,
    code: '000011',
    courseType: '新购课程',
    name: '量化30期',
    headcount: 80,
    levelSp: 10,
    levelS: 10,
    levelA: 10,
    levelB: 20,
    levelC: 10,
    levelD: 10,
    levelF: 10,
    dealCount: 10,
    developRate: 0.1,
    classDayText: '暂无课次',
    salesStage: '训练营1阶段',
    openCloseDate: '25/10/01-25/10/08',
    todayClassTime: '2025-10-29 16:00:00',
    salesName: '王丽丽',
    deptPath: '销售二部—一组—一小组',
    status: 'running'
  },
  {
    id: 2,
    code: '000012',
    courseType: '新购课程',
    name: '量化31期',
    headcount: 30,
    levelSp: 2,
    levelS: 3,
    levelA: 4,
    levelB: 5,
    levelC: 6,
    levelD: 0,
    levelF: 10,
    dealCount: 10,
    developRate: 0.1,
    classDayText: '开班第1天',
    salesStage: '训练营2阶段',
    openCloseDate: '25/10/01-25/10/08',
    todayClassTime: '2025-10-29 16:00:00',
    salesName: '王小丽',
    deptPath: '销售二部—一组—一小组',
    status: 'running'
  },
  {
    id: 3,
    code: '000013',
    courseType: '新购课程',
    name: '量化32期',
    headcount: 30,
    levelSp: 2,
    levelS: 3,
    levelA: 4,
    levelB: 5,
    levelC: 6,
    levelD: 0,
    levelF: 10,
    dealCount: 10,
    developRate: 0.1,
    classDayText: '开班第1天',
    salesStage: '训练营3阶段',
    openCloseDate: '25/10/01-25/10/08',
    todayClassTime: '2025-10-29 16:00:00',
    salesName: '张萌',
    deptPath: '销售二部—二组—一小组',
    status: 'pending'
  },
  {
    id: 4,
    code: '000014',
    courseType: '升级课程',
    name: '六星服务A期',
    headcount: 45,
    levelSp: 5,
    levelS: 8,
    levelA: 10,
    levelB: 10,
    levelC: 7,
    levelD: 3,
    levelF: 2,
    dealCount: 8,
    developRate: 0.18,
    classDayText: '开班第3天',
    salesStage: '训练营4阶段',
    openCloseDate: '25/09/20-25/10/05',
    todayClassTime: '2025-10-29 19:00:00',
    salesName: '王丽丽',
    deptPath: '销售二部—一组—二小组',
    status: 'running'
  },
  {
    id: 5,
    code: '000015',
    courseType: '新购课程',
    name: '量化28期',
    headcount: 60,
    levelSp: 6,
    levelS: 8,
    levelA: 12,
    levelB: 14,
    levelC: 10,
    levelD: 6,
    levelF: 4,
    dealCount: 12,
    developRate: 0.2,
    classDayText: '已结课',
    salesStage: '训练营6阶段',
    openCloseDate: '25/09/01-25/09/15',
    todayClassTime: '-',
    salesName: '张萌',
    deptPath: '销售一部—一组—一小组',
    status: 'ended'
  }
]

const DEPT_OPTIONS = [
  { id: 1, name: '销售一部' },
  { id: 2, name: '销售二部' }
]

const STAFF_OPTIONS = [
  { id: 1, name: '王丽丽' },
  { id: 2, name: '王小丽' },
  { id: 3, name: '张萌' }
]

function paginate(rows: TermStatsRow[], page = 1, pageSize = 20): TermStatsPage {
  const p = Number(page) || 1
  const size = Number(pageSize) || 20
  const start = (p - 1) * size
  return { list: rows.slice(start, start + size), total: rows.length }
}

/** 解析「25/10/01-25/10/08」开班起始日为 YYYY-MM-DD */
function parseOpenStart(openCloseDate: string): string | null {
  const m = openCloseDate.match(/^(\d{2})\/(\d{2})\/(\d{2})/)
  if (!m) return null
  return `20${m[1]}-${m[2]}-${m[3]}`
}

function inDateRange(dateStr: string | null, range?: [string, string] | null): boolean {
  if (!range?.[0] || !range[1] || !dateStr) return true
  return dateStr >= range[0] && dateStr <= range[1]
}

function filterRows(params: TermStatsQuery): TermStatsRow[] {
  let rows = [...seed]
  if (params.name) rows = rows.filter((r) => r.name.includes(params.name!))
  if (params.status && params.status !== 'all') {
    rows = rows.filter((r) => r.status === params.status)
  }
  if (params.scope === 'mine') {
    rows = rows.filter((r) => r.salesName === '王丽丽' || r.salesName === '王小丽')
  }
  if (params.deptId) {
    const dept = DEPT_OPTIONS.find((d) => d.id === Number(params.deptId))
    if (dept) rows = rows.filter((r) => r.deptPath.startsWith(dept.name))
  }
  if (params.staffId) {
    const staff = STAFF_OPTIONS.find((s) => s.id === Number(params.staffId))
    if (staff) rows = rows.filter((r) => r.salesName === staff.name)
  }
  if (params.openDateRange?.[0] && params.openDateRange[1]) {
    rows = rows.filter((r) => inDateRange(parseOpenStart(r.openCloseDate), params.openDateRange))
  }
  if (params.classDateRange?.[0] && params.classDateRange[1]) {
    rows = rows.filter((r) => {
      if (!r.todayClassTime || r.todayClassTime === '-') return false
      const day = r.todayClassTime.slice(0, 10)
      return inDateRange(day, params.classDateRange)
    })
  }
  const dim = params.dimension || 'dept'
  if (params.scope === 'org' || params.dimension) {
    if (dim === 'group') {
      rows = rows.map((r) => ({
        ...r,
        deptPath: r.deptPath.split('—').slice(0, 2).join('—')
      }))
    } else if (dim === 'dept') {
      rows = rows.map((r) => ({
        ...r,
        deptPath: r.deptPath.split('—')[0] || r.deptPath
      }))
    }
  }
  return rows
}

export function getTermStatsListMock(params: TermStatsQuery = {}): TermStatsPage {
  return paginate(filterRows(params), params.page, params.pageSize)
}

export function getDeptOptionsMock() {
  return [...DEPT_OPTIONS]
}

export function getStaffOptionsMock() {
  return [...STAFF_OPTIONS]
}

/** 按课次复制基础学员行，保证侧栏每节课都有明细 */
function buildLessonStudents(
  termName: string,
  lessons: Array<{ id: number; label: string }>
): MonitorDetail['students'] {
  const base: Omit<MonitorDetail['students'][number], 'id' | 'lessonId'>[] = [
    {
      nickName: '快乐就好',
      userId: 'u_63b563eb5c7f9_YhEC4Ad6ut',
      phone: '1671616666 ☎️',
      customerGrade: 'B',
      salesName: '王海洋',
      salesDept: '销售二中心-销售一部-销售二组',
      bookStatus: '约课成功',
      bookTime: '2025/10/10 10:00',
      bookType: '链接约课',
      attendStatus: '已到课',
      productName1: '智能天衍辅助决策系统',
      productClick1: 2,
      productLastClick1: '2026/4/9 17:23',
      productName2: '智能天衍辅助决策系统2',
      productClick2: 2,
      productLastClick2: '2026/4/9 17:23',
      productName3: '智能天衍辅助决策系统3',
      productClick3: 2,
      productLastClick3: '2026/4/9 17:23',
      orderClickCount: 1,
      unpaidOrderCount: 1,
      livePaidOrderCount: 0,
      liveDealAmount: '0',
      totalPaidOrderCount: 0,
      totalDealAmount: '0',
      lotteryWon: '中奖',
      lotteryPrize: '《最新热点方向潜力名单》【中奖】',
      lotteryTime: '2026/5/13 16:36',
      couponUseTime: '2026/5/13 16:36',
      signalReached: '是',
      commentCount: 2,
      commentLog: '10：03 课程非常好\n10：04 课程非常',
      liveRoomStatus: '在直播间',
      totalWatchDuration: '1:05:01',
      liveWatchDuration: '1:05:01',
      replayWatchSeconds: 0,
      replayWatchDuration: '0:00:00',
      liveEnterLog: '10:21:00-10:21:00\n10:22:00-10:22:00',
      replayEnterLog: '10:21:00-10:21:00\n10:22:00-10:22:00',
      indicatorLog: '量化指标\n（25-10-10,10:10 量化指标）\n（25-10-10,10:10 量化指标）',
      homeworkStatus: '未提交',
      approveQuant: '否',
      dayCallCount: '10次\n（10：10，企微呼叫，未接通）\n（10：10，企微呼叫，10min）',
      dayConnectCount: '8次\n（10：10，企微呼叫，10min）\n（10：10，企微呼叫，10min）',
      dayTalkDuration: '30min',
      isCurrentClass: '是',
      className: termName
    },
    {
      nickName: '小明同学',
      userId: 'u_63b563eb5c7f9_Xm002',
      phone: '13900001122 ☎️',
      customerGrade: 'A',
      salesName: '王海洋',
      salesDept: '销售二中心-销售一部-销售二组',
      bookStatus: '约课失败',
      bookTime: '2025/10/09 15:20',
      bookType: 'Ai外呼约课',
      attendStatus: '未到课',
      productName1: '智能天衍辅助决策系统',
      productClick1: 0,
      productLastClick1: '-',
      productName2: '-',
      productClick2: 0,
      productLastClick2: '-',
      productName3: '-',
      productClick3: 0,
      productLastClick3: '-',
      orderClickCount: 0,
      unpaidOrderCount: 0,
      livePaidOrderCount: 0,
      liveDealAmount: '0',
      totalPaidOrderCount: 0,
      totalDealAmount: '0',
      lotteryWon: '未中奖',
      lotteryPrize: '-',
      lotteryTime: '-',
      couponUseTime: '-',
      signalReached: '否',
      commentCount: 0,
      commentLog: '-',
      liveRoomStatus: '未进直播间',
      totalWatchDuration: '0:00:00',
      liveWatchDuration: '0:00:00',
      replayWatchSeconds: 0,
      replayWatchDuration: '0:00:00',
      liveEnterLog: '-',
      replayEnterLog: '-',
      indicatorLog: '-',
      homeworkStatus: '未提交',
      approveQuant: '否',
      dayCallCount: '2次\n（09：30，电话，未接通）',
      dayConnectCount: '0次',
      dayTalkDuration: '0min',
      isCurrentClass: '是',
      className: termName
    },
    {
      nickName: '投资小白',
      userId: 'u_63b563eb5c7f9_Tzxb03',
      phone: '13700003344 ☎️',
      customerGrade: 'S',
      salesName: '王丽丽',
      salesDept: '销售二中心-销售一部-销售一组',
      bookStatus: '约课成功',
      bookTime: '2025/10/08 11:00',
      bookType: '手动约课',
      attendStatus: '未开始',
      productName1: '智能天衍辅助决策系统',
      productClick1: 1,
      productLastClick1: '2026/4/8 12:00',
      productName2: '智能天衍辅助决策系统2',
      productClick2: 1,
      productLastClick2: '2026/4/8 12:01',
      productName3: '-',
      productClick3: 0,
      productLastClick3: '-',
      orderClickCount: 0,
      unpaidOrderCount: 1,
      livePaidOrderCount: 0,
      liveDealAmount: '0',
      totalPaidOrderCount: 0,
      totalDealAmount: '0',
      lotteryWon: '未中奖',
      lotteryPrize: '-',
      lotteryTime: '-',
      couponUseTime: '-',
      signalReached: '是',
      commentCount: 1,
      commentLog: '19：05 准备听课',
      liveRoomStatus: '未进直播间',
      totalWatchDuration: '0:00:00',
      liveWatchDuration: '0:00:00',
      replayWatchSeconds: 120,
      replayWatchDuration: '0:02:00',
      liveEnterLog: '-',
      replayEnterLog: '18:00:00-18:02:00',
      indicatorLog: '量化指标\n（25-10-09,18:10 量化指标）',
      homeworkStatus: '已提交',
      approveQuant: '是',
      dayCallCount: '3次\n（14：00，企微呼叫，5min）',
      dayConnectCount: '2次\n（14：00，企微呼叫，5min）',
      dayTalkDuration: '12min',
      isCurrentClass: '否',
      className: '量化29期'
    }
  ]
  let id = 1
  const rows: MonitorDetail['students'] = []
  for (const lesson of lessons) {
    for (const s of base) {
      rows.push({
        ...s,
        id: id++,
        lessonId: lesson.id,
        className: s.isCurrentClass === '是' ? termName : s.className
      })
    }
  }
  return rows
}

export function getMonitorDetailMock(termId: number): MonitorDetail {
  const term = seed.find((r) => r.id === Number(termId))
  if (!term) throw new Error('期次不存在')
  const lessons = [
    { id: 1, label: '第一天第1节' },
    { id: 2, label: '第二天第1节' },
    { id: 3, label: '第三天第1节' },
    { id: 4, label: '第四天第1节' },
    { id: 5, label: '第五天第1节' }
  ]
  return {
    termId: term.id,
    termName: term.name,
    updateTime: '2026-10-10 12:12:00',
    lessons,
    gradeTabs: [
      { key: 'all', label: '全部', count: 0 },
      { key: 'S', label: 'S级', count: 11 },
      { key: 'A', label: 'A级', count: 11 },
      { key: 'B', label: 'B级', count: 11 },
      { key: 'C', label: 'C级', count: 11 },
      { key: 'D', label: 'D级', count: 11 }
    ],
    summaryText: '统计：服务100人，已到课45人，约课成功62人，作业提交38人，中奖12人',
    students: buildLessonStudents(term.name, lessons),
    learnRows: [
      {
        id: 1,
        termName: term.name,
        termNo: 'L20240409001_P001',
        subject: '量化',
        progress: '1/4',
        completeRate: '25%',
        learnDays: '1/4',
        finishedLessons: '1/4',
        completion: '25%',
        overdueText: '逾期1天',
        overdueCount: 1,
        overdueStudents: '小明同学',
        overdueRate: '10%',
        rejectTimes: 0,
        rejectPeople: 0,
        taskSubmitRate: '80%',
        pendingReview: 2,
        reviewed: 8,
        reviewRate: '80%',
        liveRate: '70%',
        recordRate: '60%',
        checkinRate: '90%'
      },
      {
        id: 2,
        termName: term.name,
        termNo: 'L20240409001_P002',
        subject: '策略',
        progress: '2/4',
        completeRate: '50%',
        learnDays: '2/4',
        finishedLessons: '2/4',
        completion: '50%',
        overdueText: '-',
        overdueCount: 0,
        overdueStudents: '-',
        overdueRate: '0%',
        rejectTimes: 1,
        rejectPeople: 1,
        taskSubmitRate: '90%',
        pendingReview: 1,
        reviewed: 9,
        reviewRate: '90%',
        liveRate: '75%',
        recordRate: '65%',
        checkinRate: '92%'
      }
    ]
  }
}

export function dimensionOwnerLabel(dim: OrgDimension) {
  if (dim === 'staff') return '员工'
  if (dim === 'group') return '组'
  if (dim === 'team') return '小组'
  return '部门'
}
