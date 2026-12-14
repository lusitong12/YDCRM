import type {
  NpConvertCustomerRow,
  NpCoreLockDetailRow,
  NpLiveCommentRow,
  NpPeakMinutePayload,
  NpPeakMinutePoint,
  NpRankDailyRow
} from '@/types/new-purchase-drill'
import type { NpWatchLessonRow } from '@/types/new-purchase-wiki-modules'

function peakSeries(): NpPeakMinutePoint[] {
  const points: NpPeakMinutePoint[] = []
  for (let m = 0; m <= 90; m += 5) {
    const wave = Math.sin(m / 12) * 80 + 120
    const peakBump = m > 35 && m < 55 ? 180 : 0
    points.push({
      minute: m,
      online: Math.round(wave + peakBump + m * 0.8),
      enter: Math.round(8 + (m % 11)),
      exit: Math.round(6 + (m % 9)),
      cartClick: m > 40 && m < 60 ? 4 + (m % 8) : m % 3
    })
  }
  return points
}

export function fetchNpPeakMinuteMock(row: NpWatchLessonRow): NpPeakMinutePayload {
  return {
    term: row.term,
    lesson: row.lesson,
    courseLabel: `${row.term} · ${row.lesson} · ${row.slot}`,
    peakMinute: 42,
    peakCount: 326,
    series: peakSeries()
  }
}

export function listNpLiveCommentsMock(term: string, lesson: string): NpLiveCommentRow[] {
  return [
    {
      term,
      courseDate: '2026-11-22',
      liveTime: '16:00',
      lesson,
      lecturer: '赵文生',
      staff: '张三',
      nickname: '学员A',
      content: '老师讲得很清楚'
    },
    {
      term,
      courseDate: '2026-11-22',
      liveTime: '16:00',
      lesson,
      lecturer: '赵文生',
      staff: '李四',
      nickname: '学员B',
      content: '已下单；想问开通时间'
    }
  ]
}

export function listNpConvertCustomersMock(stepLabel: string, segment: string): NpConvertCustomerRow[] {
  return [
    {
      customerId: 'C100928',
      nickname: '王**',
      dept: '销售二部',
      staff: '张三',
      step: stepLabel,
      channel: '社群',
      orderNo: segment === 'offline' ? '' : 'SO20261122001',
      amount: 6980,
      payTime: '2026-11-22 16:42'
    },
    {
      customerId: 'C100931',
      nickname: '李**',
      dept: '销售二部',
      staff: '张三',
      step: stepLabel,
      channel: '头条-表单',
      orderNo: '',
      amount: 0,
      payTime: ''
    }
  ]
}

export function listNpRankDailyMock(staffName: string, _metricLabel: string): NpRankDailyRow[] {
  const base = staffName.length * 1200
  return [
    { date: '2026-11-20', staff: staffName, orderCount: 2, revenue: base + 6800, refundAmount: 0, netRevenue: base + 6800, rValue: 1.72 },
    { date: '2026-11-21', staff: staffName, orderCount: 1, revenue: base + 3200, refundAmount: 698, netRevenue: base + 2502, rValue: 1.58 },
    { date: '2026-11-22', staff: staffName, orderCount: 3, revenue: base + 12400, refundAmount: 0, netRevenue: base + 12400, rValue: 1.86 },
    { date: '2026-11-23', staff: staffName, orderCount: 0, revenue: 0, refundAmount: 0, netRevenue: 0, rValue: 0 },
    { date: '2026-11-24', staff: staffName, orderCount: 2, revenue: base + 8900, refundAmount: 1200, netRevenue: base + 7700, rValue: 1.64 },
    { date: '2026-11-25', staff: staffName, orderCount: 1, revenue: base + 4500, refundAmount: 0, netRevenue: base + 4500, rValue: 1.71 },
    { date: '2026-11-26', staff: staffName, orderCount: 1, revenue: base + 5200, refundAmount: 0, netRevenue: base + 5200, rValue: 1.69 }
  ]
}

export function listNpCoreLockDetailMock(date: string): NpCoreLockDetailRow[] {
  return [
    {
      crmId: 'U88201',
      nickname: '老赵',
      statDate: date,
      firstAddWecom: '是',
      addTime: '2026-11-22 14:42',
      qrcodeView: true,
      codeSave: true,
      miniapp: false
    },
    {
      crmId: 'U88219',
      nickname: '刘女士',
      statDate: date,
      firstAddWecom: '否',
      addTime: '2026-11-22 11:18',
      qrcodeView: true,
      codeSave: false,
      miniapp: true
    }
  ]
}