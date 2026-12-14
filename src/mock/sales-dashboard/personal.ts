import type {
  DashboardPeriod,
  DetailCustomerRow,
  PersonalDashboardData,
  PersonalDashboardQuery
} from '@/types/sales-dashboard'
import { buildAccountOpenDashboard } from './account-open'

const DETAIL_PERSONAL: DetailCustomerRow[] = [
  {
    customerId: 'C10021',
    nickname: '海风',
    layer: 'S',
    stage: '约课未到课',
    source: '投放进线',
    ownerName: '张三',
    nextFollowTime: '2026-08-13 20:00',
    amount: '¥28,000'
  },
  {
    customerId: 'C10048',
    nickname: '阿杰',
    layer: 'S+',
    stage: '冒泡跟进',
    source: '转介绍',
    ownerName: '张三',
    nextFollowTime: '2026-08-13 19:30',
    amount: '¥36,000'
  },
  {
    customerId: 'C10052',
    nickname: '林溪',
    layer: 'A',
    stage: 'SOP逾期',
    source: '企微裂变',
    ownerName: '张三',
    nextFollowTime: '2026-08-14 10:00',
    amount: '¥18,000'
  },
  {
    customerId: 'C10035',
    nickname: '小满',
    layer: 'A',
    stage: '客响跟进',
    source: '投放进线',
    ownerName: '张三',
    nextFollowTime: '2026-08-13 18:00',
    amount: '¥22,000'
  }
]

function personalByPeriod(period: DashboardPeriod): PersonalDashboardData {
  const isShort = period === 'today' || period === '7d'
  const book = period === 'today' ? 18 : isShort ? 48 : 86
  const attend = period === 'today' ? 7 : isShort ? 32 : 58
  const quoted = period === 'today' ? 6 : isShort ? 18 : 31
  const paid = period === 'today' ? 1 : isShort ? 3 : 5
  const opened = period === 'today' ? 1 : isShort ? 2 : 4
  return {
    updateTime: '2026-08-13 18:30:00',
    todayConvertKpis: [
      {
        key: 'todayBook',
        label: '今日约课',
        value: '12',
        sub: '成功 9 · 失败 3',
        tip: '口径同我的客户池约课规则'
      },
      {
        key: 'todayAttend',
        label: '今日到课',
        value: '7',
        sub: '累计看课>0',
        tip: '对齐课程详情到课口径'
      },
      {
        key: 'todayQuoteTimes',
        label: '今日报价次数',
        value: '9',
        sub: '跟进 6 · AI捕捉 3',
        tip: '跟进记录「已报价」+ AI 行为捕捉'
      },
      {
        key: 'todayQuoteCustomers',
        label: '今日已报价客户',
        value: '6',
        sub: '去重客户数',
        tip: '当日至少 1 次已报价'
      },
      {
        key: 'todayPay',
        label: '今日支付',
        value: '¥16,800',
        sub: '2 笔',
        tip: '订单成交同源'
      }
    ],
    convertFunnel: [
      { key: 'book', label: '约课', value: book, rate: '100%' },
      {
        key: 'attend',
        label: '到课',
        value: attend,
        rate: `${Math.round((attend / book) * 1000) / 10}%`
      },
      {
        key: 'quote',
        label: '报价客户',
        value: quoted,
        rate: `${Math.round((quoted / attend) * 1000) / 10}%`
      },
      {
        key: 'pay',
        label: '支付',
        value: paid,
        rate: `${Math.round((paid / quoted) * 1000) / 10}%`
      },
      {
        key: 'open',
        label: '开户',
        value: opened,
        rate: `${Math.round((opened / paid) * 1000) / 10}%`
      }
    ],
    convertGuidance: isShort
      ? '报价到支付转化最低：优先跟进待支付订单；支付后未开户的客户推进开户跟进。'
      : '报价到支付仍偏弱：先促单，再把已成交未开户名单交给开户跟进。',
    convertCompare: [
      {
        key: 'book',
        label: '约课',
        current: book,
        previous: isShort ? 41 : 72,
        selfValue: book,
        teamAvg: isShort ? 52 : 90
      },
      {
        key: 'attend',
        label: '到课',
        current: attend,
        previous: isShort ? 30 : 55,
        selfValue: attend,
        teamAvg: isShort ? 38 : 66
      },
      {
        key: 'quote',
        label: '报价次数',
        current: isShort ? 42 : 76,
        previous: isShort ? 35 : 64,
        selfValue: isShort ? 42 : 76,
        teamAvg: isShort ? 48 : 82
      },
      {
        key: 'pay',
        label: '支付笔数',
        current: paid,
        previous: isShort ? 2 : 4,
        selfValue: paid,
        teamAvg: isShort ? 4 : 7
      }
    ],
    conceptCourse: {
      totalLessons: isShort ? 86 : 152,
      avgPerCustomer: isShort ? '2.1' : '2.4',
      thresholdN: 3,
      geNCount: isShort ? 19 : 28,
      tip: '统计名下客户在本周期内实际到课的理念课课次',
      lowList: [
        { customerId: 'C10021', nickname: '海风', layer: 'S', lessonCount: 1 },
        { customerId: 'C10048', nickname: '阿杰', layer: 'S+', lessonCount: 2 },
        { customerId: 'C10035', nickname: '小满', layer: 'A', lessonCount: 1 }
      ]
    },
    heroKpis: [
      {
        key: 'pending',
        label: '待推进客户',
        value: '18',
        sub: '需今日跟进 6',
        tip: '有下次跟进或逾期待办；点击进客户池',
        warn: true,
        link: '/new-workbench/sales?tab=customer-pool'
      },
      {
        key: 'gradeA',
        label: 'A级及以上',
        value: '36',
        sub: 'S+/S/A',
        tip: '高意向客户数'
      },
      ...buildAccountOpenDashboard(period).items,
      {
        key: 'gmv',
        label: '成交额',
        value: isShort ? '¥49,600' : '¥86,200',
        sub: isShort ? '成交 3 单' : '成交 5 单',
        tip: '结果指标 · 订单成交'
      },
      {
        key: 'goal',
        label: '个人目标进度',
        value: isShort ? '62%' : '71%',
        sub: '成交额目标 ¥80,000',
        tip: '周期成交额 / 个人目标'
      }
    ],
    moreKpis: [
      {
        key: 'pool',
        label: '客户总数',
        value: '126',
        sub: '当期 42 · 库存 33',
        tip: '来源：客户池'
      },
      {
        key: 'follow',
        label: isShort ? '近7天跟进' : '近14天跟进',
        value: isShort ? '96' : '178',
        sub: '含电话/企微',
        tip: '来源：跟进记录'
      },
      { key: 'addWechat', label: '加微率', value: isShort ? '72.5%' : '70.1%', tip: '口径同新购看板' },
      { key: 'bubble', label: '冒泡率', value: isShort ? '41.2%' : '38.6%', tip: '过程指标' },
      { key: 'attend', label: '到课率', value: isShort ? '68.0%' : '65.2%', tip: '课程监测同源' },
      {
        key: 'kexiang',
        label: '客响及时率',
        value: isShort ? '91.3%' : '89.0%',
        tip: '口径同客响报表',
        warn: !isShort
      }
    ],
    trend: isShort
      ? [
          { date: '08-07', follow: 12, bubble: 5, attend: 18, deal: 0 },
          { date: '08-08', follow: 15, bubble: 7, attend: 20, deal: 1 },
          { date: '08-09', follow: 10, bubble: 4, attend: 16, deal: 0 },
          { date: '08-10', follow: 18, bubble: 9, attend: 22, deal: 1 },
          { date: '08-11', follow: 14, bubble: 6, attend: 19, deal: 0 },
          { date: '08-12', follow: 16, bubble: 8, attend: 21, deal: 1 },
          { date: '08-13', follow: 11, bubble: 5, attend: 17, deal: 0 }
        ]
      : [
          { date: '07-31', follow: 9, bubble: 3, attend: 14, deal: 0 },
          { date: '08-01', follow: 11, bubble: 4, attend: 15, deal: 0 },
          { date: '08-02', follow: 13, bubble: 5, attend: 16, deal: 1 },
          { date: '08-03', follow: 10, bubble: 4, attend: 14, deal: 0 },
          { date: '08-04', follow: 12, bubble: 6, attend: 18, deal: 0 },
          { date: '08-05', follow: 14, bubble: 5, attend: 17, deal: 1 },
          { date: '08-06', follow: 11, bubble: 4, attend: 15, deal: 0 },
          { date: '08-07', follow: 12, bubble: 5, attend: 18, deal: 0 },
          { date: '08-08', follow: 15, bubble: 7, attend: 20, deal: 1 },
          { date: '08-09', follow: 10, bubble: 4, attend: 16, deal: 0 },
          { date: '08-10', follow: 18, bubble: 9, attend: 22, deal: 1 },
          { date: '08-11', follow: 14, bubble: 6, attend: 19, deal: 0 },
          { date: '08-12', follow: 16, bubble: 8, attend: 21, deal: 1 },
          { date: '08-13', follow: 11, bubble: 5, attend: 17, deal: 0 }
        ],
    orgCompare: [
      {
        key: 'attend',
        label: '到课率',
        selfValue: 68,
        teamAvg: 72,
        deptAvg: 70,
        shareInTeam: '18%',
        belowAvg: true
      },
      {
        key: 'bubble',
        label: '留池率',
        selfValue: 41,
        teamAvg: 36,
        deptAvg: 34,
        shareInTeam: '22%',
        belowAvg: false
      },
      {
        key: 'todo',
        label: '待办完成率',
        selfValue: 86,
        teamAvg: 80,
        deptAvg: 78,
        shareInTeam: '19%',
        belowAvg: false
      },
      {
        key: 'deal',
        label: '转化率',
        selfValue: 3.8,
        teamAvg: 4.5,
        deptAvg: 4.2,
        shareInTeam: '6%',
        belowAvg: true
      },
      {
        key: 'kexiang',
        label: '客响及时率',
        selfValue: 91,
        teamAvg: 88,
        deptAvg: 90,
        shareInTeam: '15%',
        belowAvg: false
      }
    ],
    courses: [
      {
        termId: 101,
        termName: '新购特训营·8月期',
        previewRate: '62%',
        attendRate: '71%',
        homeworkRate: '55%',
        openAccountRate: '12%',
        headcount: 42
      },
      {
        termId: 102,
        termName: '售卖冲刺班·8月期',
        previewRate: '48%',
        attendRate: '64%',
        homeworkRate: '41%',
        openAccountRate: '9%',
        headcount: 28
      }
    ],
    detailCustomers: DETAIL_PERSONAL,
    riskCustomers: [
      {
        customerId: 'C10021',
        nickname: '海风',
        ownerName: '张三',
        layer: 'S',
        reason: '未到课高意向',
        lastAction: '约课成功未到课',
        lastActionTime: '2026-08-13 10:20'
      },
      {
        customerId: 'C10035',
        nickname: '小满',
        ownerName: '张三',
        layer: 'A',
        reason: '客响超时',
        lastAction: '客户消息超时未回',
        lastActionTime: '2026-08-13 09:05'
      },
      {
        customerId: 'C10048',
        nickname: '阿杰',
        ownerName: '张三',
        layer: 'S+',
        reason: '连续冒泡未跟进',
        lastAction: '连续冒泡 3 次',
        lastActionTime: '2026-08-12 21:40'
      },
      {
        customerId: 'C10052',
        nickname: '林溪',
        ownerName: '张三',
        layer: 'A',
        reason: '待办未完成',
        lastAction: 'SOP 节点逾期',
        lastActionTime: '2026-08-12 18:00'
      }
    ]
  }
}

export function fetchPersonalDashboardMock(query: PersonalDashboardQuery): PersonalDashboardData {
  return personalByPeriod(query.period || '7d')
}
