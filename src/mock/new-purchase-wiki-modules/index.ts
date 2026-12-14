import dayjs from 'dayjs'
import type {
  NpConvertSegmentBlock,
  NpCoreLockDayRow,
  NpDevRateStaffRow,
  NpDevRateTierRow,
  NpDialRow,
  NpDialTrendPoint,
  NpMonthlyRepeatDevRow,
  NpWatchLessonRow,
  NpWikiModulesData
} from '@/types/new-purchase-wiki-modules'
import type { FunnelStep } from '@/types/sales-dashboard'

function funnel(
  inbound: number,
  labels: [string, string, string, string]
): FunnelStep[] {
  const browse = Math.round(inbound * 0.42)
  const order = Math.round(inbound * 0.18)
  const pay = Math.round(inbound * 0.12)
  const open = Math.round(inbound * 0.1)
  const pct = (part: number) => `${((part / inbound) * 100).toFixed(1)}%`
  return [
    { key: 'browse', label: labels[0], value: browse, rate: pct(browse) },
    { key: 'order', label: labels[1], value: order, rate: pct(order) },
    { key: 'pay', label: labels[2], value: pay, rate: pct(pay) },
    { key: 'open', label: labels[3], value: open, rate: pct(open) }
  ]
}

function buildDialStatsMock(): NpDialRow[] {
  const staffList = [
    { dept: '销售一部', staff: '周宁' },
    { dept: '销售一部', staff: '陈可' },
    { dept: '销售二部', staff: '孙悦' },
    { dept: '销售二部', staff: '吴迪' }
  ]
  const days = Array.from({ length: 7 }, (_, i) =>
    dayjs()
      .subtract(6 - i, 'day')
      .format('YYYY-MM-DD')
  )
  const rows: NpDialRow[] = []
  days.forEach((dialDate, di) => {
    staffList.forEach((person, si) => {
      const base = 70 + si * 8 + di * 3
      const dialCount = base + 40
      const connectCount = Math.round(dialCount * (0.58 + si * 0.01))
      rows.push({
        dialDate,
        dept: person.dept,
        staff: person.staff,
        clueCount: base,
        dialCount,
        connectCount,
        talkMinutes: connectCount * 3 + 20,
        connectRate: Number(((connectCount / dialCount) * 100).toFixed(1)),
        newClueAssigned: base - 8,
        newClueDialed: Math.round((base - 8) * 0.82),
        newClueCoverage: Number((76 + si * 2.5).toFixed(1))
      })
    })
  })
  return rows
}

function convertBlock(
  segment: NpConvertSegmentBlock['segment'],
  label: string,
  guidance: string,
  inbound: number
): NpConvertSegmentBlock {
  const rows = [
    {
      dept: '销售二部',
      staff: '张三',
      inbound,
      browse: Math.round(inbound * 0.44),
      browseRate: 44,
      order: Math.round(inbound * 0.19),
      orderRate: 19,
      pay: Math.round(inbound * 0.13),
      payRate: 13,
      open: Math.round(inbound * 0.11),
      openRate: 11
    },
    {
      dept: '销售二部',
      staff: '李四',
      inbound: Math.round(inbound * 0.72),
      browse: Math.round(inbound * 0.31),
      browseRate: 43,
      order: Math.round(inbound * 0.14),
      orderRate: 19.4,
      pay: Math.round(inbound * 0.09),
      payRate: 12.5,
      open: Math.round(inbound * 0.08),
      openRate: 11.1
    }
  ]
  return {
    segment,
    label,
    guidance,
    funnel: funnel(inbound, ['支付链接浏览', '生成订单', '全款支付', '开通']),
    rows
  }
}

/** 与顶部统计月对齐的看课 Mock（含今日/近 7 天） */
function buildRecentWatchLessonsMock(): NpWatchLessonRow[] {
  const slots: NpWatchLessonRow['slot'][] = [
    '16点直播',
    '16点录播',
    '19点伪直',
    '19点录播'
  ]
  const rows: NpWatchLessonRow[] = []
  for (let i = 0; i < 14; i++) {
    const courseDate = dayjs().subtract(i, 'day').format('YYYY-MM-DD')
    const lessonNo = (i % 6) + 1
    slots.forEach((slot, si) => {
      const attendRate = Number((68 - i * 1.8 - si * 4).toFixed(1))
      const finish80 = Number((attendRate * 0.78).toFixed(1))
      const inbound = 1214
      const attend = Math.round((inbound * attendRate) / 100)
      rows.push({
        courseDate,
        term: '社群102期',
        lesson: `第${lessonNo}节`,
        slot,
        inbound,
        attend,
        attendRate: Math.max(attendRate, 28),
        finish80Rate: Math.max(finish80, 20),
        activeRate: Number((18 - si * 2).toFixed(1)),
        liveOrderRate: Number((7.5 - si * 0.8).toFixed(1)),
        peakCount: slot === '16点直播' ? 280 + lessonNo * 3 - i : undefined,
        peakMinute: slot === '16点直播' ? 40 + lessonNo : undefined
      })
    })
  }
  return rows
}

export function getNpWikiModulesMock(): NpWikiModulesData {
  const dialTrend: NpDialTrendPoint[] = Array.from({ length: 7 }, (_, i) => {
    const d = dayjs().subtract(6 - i, 'day')
    return {
      date: d.format('MM-DD'),
      connectRate: Number((39 + i * 0.6).toFixed(1)),
      dialCount: 420 + i * 18
    }
  })

  const watchLessons: NpWatchLessonRow[] = [
    ...buildRecentWatchLessonsMock(),
    {
      courseDate: '2026-11-18',
      term: '社群101期',
      lesson: '第1节',
      slot: '16点直播',
      inbound: 1214,
      attend: 828,
      attendRate: 68.2,
      finish80Rate: 54.1,
      activeRate: 22.4,
      liveOrderRate: 6.8,
      peakCount: 326,
      peakMinute: 42
    },
    {
      courseDate: '2026-11-19',
      term: '社群101期',
      lesson: '第2节',
      slot: '16点直播',
      inbound: 1214,
      attend: 758,
      attendRate: 62.5,
      finish80Rate: 48.6,
      activeRate: 19.8,
      liveOrderRate: 5.2,
      peakCount: 298,
      peakMinute: 38
    },
    {
      courseDate: '2026-11-20',
      term: '社群101期',
      lesson: '第3节',
      slot: '16点直播',
      inbound: 1214,
      attend: 702,
      attendRate: 57.8,
      finish80Rate: 44.2,
      activeRate: 18.1,
      liveOrderRate: 8.6,
      peakCount: 312,
      peakMinute: 44
    },
    {
      courseDate: '2026-11-20',
      term: '社群101期',
      lesson: '第3节',
      slot: '19点伪直',
      inbound: 1214,
      attend: 612,
      attendRate: 50.4,
      finish80Rate: 38.5,
      activeRate: 15.6,
      liveOrderRate: 7.1
    },
    {
      courseDate: '2026-11-18',
      term: '社群101期',
      lesson: '第1节',
      slot: '16点录播',
      inbound: 1214,
      attend: 496,
      attendRate: 40.9,
      finish80Rate: 32.1,
      activeRate: 11.2,
      liveOrderRate: 2.4
    },
    {
      courseDate: '2026-11-21',
      term: '社群101期',
      lesson: '第4节',
      slot: '16点直播',
      inbound: 1214,
      attend: 688,
      attendRate: 56.7,
      finish80Rate: 42.8,
      activeRate: 17.5,
      liveOrderRate: 7.4,
      peakCount: 288,
      peakMinute: 40
    },
    {
      courseDate: '2026-11-22',
      term: '社群101期',
      lesson: '第4节',
      slot: '19点伪直',
      inbound: 1214,
      attend: 580,
      attendRate: 47.8,
      finish80Rate: 36.2,
      activeRate: 14.8,
      liveOrderRate: 6.5
    },
    {
      courseDate: '2026-11-23',
      term: '社群101期',
      lesson: '第5节',
      slot: '16点直播',
      inbound: 1214,
      attend: 662,
      attendRate: 54.5,
      finish80Rate: 41.2,
      activeRate: 16.9,
      liveOrderRate: 8.1,
      peakCount: 276,
      peakMinute: 39
    },
    {
      courseDate: '2026-11-24',
      term: '社群101期',
      lesson: '第5节',
      slot: '16点录播',
      inbound: 1214,
      attend: 472,
      attendRate: 38.9,
      finish80Rate: 30.6,
      activeRate: 10.8,
      liveOrderRate: 2.1
    },
    {
      courseDate: '2026-11-25',
      term: '社群101期',
      lesson: '第6节',
      slot: '16点直播',
      inbound: 1214,
      attend: 718,
      attendRate: 59.1,
      finish80Rate: 45.6,
      activeRate: 18.4,
      liveOrderRate: 7.8,
      peakCount: 304,
      peakMinute: 41
    },
    {
      courseDate: '2026-11-26',
      term: '社群101期',
      lesson: '第6节',
      slot: '19点录播',
      inbound: 1214,
      attend: 438,
      attendRate: 36.1,
      finish80Rate: 28.4,
      activeRate: 9.6,
      liveOrderRate: 1.8
    }
  ]

  const coreLockDaily: NpCoreLockDayRow[] = dialTrend.map((d, i) => ({
    date: `2026-${d.date}`,
    qrcodeView: 180 + i * 12,
    codeSave: 95 + i * 6,
    miniapp: 72 + i * 4,
    addWecom: 128 + i * 9
  }))

  const tierCounts = [18, 42, 56, 38, 12]
  const tierLabels = ['>3.5', '3.0–3.5', '2.5–3.0', '2.0–2.5', '<2.0']
  const tierTotal = tierCounts.reduce((a, b) => a + b, 0)
  const devRateTiers: NpDevRateTierRow[] = tierLabels.map((tier, i) => ({
    tier,
    headcount: tierCounts[i],
    sharePct: Number(((tierCounts[i] / tierTotal) * 100).toFixed(1))
  }))

  const devRateStaff: NpDevRateStaffRow[] = [
    { dept: '销售二部', staff: '张三', devRate: 3.82, tier: '>3.5', resourceCount: 186, payCount: 71 },
    { dept: '销售二部', staff: '李四', devRate: 3.41, tier: '3.0–3.5', resourceCount: 164, payCount: 56 },
    { dept: '销售二部', staff: '王五', devRate: 2.88, tier: '2.5–3.0', resourceCount: 142, payCount: 41 },
    { dept: '销售一部', staff: '赵六', devRate: 2.62, tier: '2.5–3.0', resourceCount: 128, payCount: 34 },
    { dept: '销售一部', staff: '吴十', devRate: 2.18, tier: '2.0–2.5', resourceCount: 116, payCount: 25 },
    { dept: '销售一部', staff: '陈明', devRate: 1.72, tier: '<2.0', resourceCount: 98, payCount: 17 }
  ]

  return {
    dialStats: buildDialStatsMock(),
    dialTrend,
    watchLessons,
    convertBlocks: [
      convertBlock('lesson', '课上转化', '分母多为进线量；到课与支付链路先看课上段。', 1214),
      convertBlock('live16', '16点直播', '直播到课后再看链接浏览→下单→支付。', 1214),
      convertBlock('live19', '19点直播', '伪直播段与 16 点分 Tab，避免混漏斗。', 1214),
      convertBlock('offline', '非直播', '课下至次日 16 点前课下转化。', 1214)
    ],
    coreLockDaily,
    monthlyRepeatDev: [
      {
        month: '2026-11',
        term: '社群101期',
        totalResource: 1427,
        compositePayRate: 16.8,
        newResPayRate: 15.3,
        repeatResPayRate: 19.7,
        otherPayRate: 4.2
      },
      {
        month: '2026-11',
        term: '社群102期',
        totalResource: 1186,
        compositePayRate: 14.2,
        newResPayRate: 13.1,
        repeatResPayRate: 17.5,
        otherPayRate: 3.8
      }
    ] as NpMonthlyRepeatDevRow[],
    devRateTiers,
    devRateStaff
  }
}
