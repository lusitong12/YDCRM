import type {
  DetailCustomerRow,
  LeaderDashboardData,
  LeaderDashboardQuery,
  OrgDimension
} from '@/types/sales-dashboard'
import { buildAccountOpenDashboard } from './account-open'

const DETAIL_LEADER: DetailCustomerRow[] = [
  {
    customerId: 'C10021',
    nickname: '海风',
    layer: 'S',
    stage: '约课未到课',
    source: '投放进线',
    ownerName: '周八',
    nextFollowTime: '2026-08-13 20:00',
    amount: '¥28,000'
  },
  {
    customerId: 'C20011',
    nickname: '北辰',
    layer: 'S+',
    stage: '开户待入金',
    source: '转介绍',
    ownerName: '吴九',
    nextFollowTime: '2026-08-13 21:00',
    amount: '¥48,000'
  },
  {
    customerId: 'C20028',
    nickname: '清歌',
    layer: 'A',
    stage: '冒泡未跟进',
    source: '企微裂变',
    ownerName: '郑十',
    nextFollowTime: '2026-08-13 19:00',
    amount: '¥19,800'
  },
  {
    customerId: 'C10035',
    nickname: '小满',
    layer: 'A',
    stage: '客响超时',
    source: '投放进线',
    ownerName: '周八',
    nextFollowTime: '2026-08-13 18:30',
    amount: '¥22,000'
  }
]

function buildBreadcrumb(dimension: OrgDimension, orgId?: string | null) {
  const full = [
    { id: 'd1', name: '销售一部', dimension: 'dept' as OrgDimension },
    { id: 'g1', name: '一组', dimension: 'group' as OrgDimension },
    { id: 'tm1', name: '一小组', dimension: 'team' as OrgDimension },
    { id: 's1', name: '李四', dimension: 'staff' as OrgDimension }
  ]
  const order: OrgDimension[] = ['dept', 'group', 'team', 'staff']
  const idx = order.indexOf(dimension)
  let list = full.slice(0, Math.max(idx + 1, 1))
  if (orgId) {
    const hit = full.findIndex((b) => b.id === orgId)
    if (hit >= 0) list = full.slice(0, hit + 1)
  }
  return list
}

function leaderByQuery(query: LeaderDashboardQuery): LeaderDashboardData {
  const dimension: OrgDimension = query.dimension || 'team'
  const is7 = query.period !== '14d'
  const periodLabel =
    query.period === 'today' ? '今日' : query.period === '14d' ? '近14天' : '近7天'
  const scale =
    dimension === 'dept' ? 1 : dimension === 'group' ? 0.55 : dimension === 'team' ? 0.28 : 0.12
  const inbound = Math.round((is7 ? 320 : 610) * scale)
  const attendVal = Math.round(149 * scale)
  const dealVal = Math.max(1, Math.round(18 * scale))
  const openVal = Math.max(1, Math.min(dealVal, Math.round(11 * scale)))
  const gmv = Math.round((is7 ? 496000 : 862000) * scale)
  const pipeline = Math.round(1280000 * scale)
  const weighted = Math.round(pipeline * 0.42)
  return {
    updateTime: '2026-08-13 18:30:00',
    hasSubordinates: query.orgId !== 'no-sub',
    dimension,
    breadcrumb: buildBreadcrumb(dimension, query.orgId),
    heroKpis: [
      {
        key: 'gmv',
        label: '销售收入',
        value: `¥${gmv.toLocaleString('zh-CN')}`,
        sub: periodLabel,
        tip: '结果指标 · 订单成交额',
        link: '/sales-data-center/new-purchase-board'
      },
      {
        key: 'goalRate',
        label: '目标达成率',
        value: is7 ? '78%' : '81%',
        sub: '对照周期目标',
        tip: '高管/经理关注'
      },
      {
        key: 'teamRate',
        label: '团队达成率',
        value: is7 ? '74%' : '76%',
        sub: '当前组织维',
        tip: '经理视角'
      },
      {
        key: 'highIntent',
        label: '高意向未成交',
        value: String(Math.max(1, Math.round(42 * scale))),
        sub: '占高意向 36%',
        tip: '促单优先名单',
        warn: true
      },
      ...buildAccountOpenDashboard(query.period || '7d').items
    ],
    moreKpis: [
      { key: 'addWechat', label: '加微率', value: is7 ? '74.2%' : '72.0%' },
      { key: 'attend', label: '到课率', value: is7 ? '70.8%' : '68.4%' },
      {
        key: 'timeout',
        label: '客响超时率',
        value: is7 ? '8.6%' : '9.4%',
        warn: true
      },
      { key: 'cycle', label: '平均销售周期', value: is7 ? '16天' : '17天', tip: '过程指标' },
      { key: 'aov', label: '客单价', value: is7 ? '¥27,555' : '¥27,806' },
      {
        key: 'yoy',
        label: '同比增长率',
        value: is7 ? '+12.4%' : '+9.8%',
        sub: '较去年同期',
        tip: '高管视角'
      }
    ],
    orgGuidance: is7
      ? '高意向未成交仍多：先盯促单名单。成交后开户未完成的客户优先交给开户跟进；客响超时偏高的人看下方落后榜。'
      : '周期拉长后到课与成交转化仍弱：对落后小组做催课和促单复盘，成交后未开户的名单用开户跟进报表核对。',
    forecast: {
      pipelineAmount: `¥${pipeline.toLocaleString('zh-CN')}`,
      weightedForecast: `¥${weighted.toLocaleString('zh-CN')}`,
      accuracy: '83%',
      tip: '加权预测 = 各阶段金额 × 阶段赢率'
    },
    pipeline: [
      {
        key: 'lead',
        label: '线索',
        amount: Math.round(pipeline * 0.18),
        count: Math.round(40 * scale),
        weightRate: '10%'
      },
      {
        key: 'add',
        label: '已加微',
        amount: Math.round(pipeline * 0.22),
        count: Math.round(32 * scale),
        weightRate: '20%'
      },
      {
        key: 'intent',
        label: '高意向',
        amount: Math.round(pipeline * 0.2),
        count: Math.round(18 * scale),
        weightRate: '40%'
      },
      {
        key: 'trial',
        label: '约课/到课',
        amount: Math.round(pipeline * 0.18),
        count: Math.round(14 * scale),
        weightRate: '55%'
      },
      {
        key: 'account',
        label: '开户中',
        amount: Math.round(pipeline * 0.12),
        count: Math.round(8 * scale),
        weightRate: '70%'
      },
      {
        key: 'negotiate',
        label: '谈判',
        amount: Math.round(pipeline * 0.1),
        count: Math.round(5 * scale),
        weightRate: '85%'
      }
    ],
    funnel: [
      {
        key: 'inbound',
        label: '进线',
        value: inbound,
        rate: '100%',
        link: '/sales-data-center/new-purchase-board'
      },
      {
        key: 'add',
        label: '加微',
        value: Math.round(238 * scale),
        rate: '74.2%',
        link: '/sales-data-center/new-purchase-board'
      },
      {
        key: 'bubble',
        label: '冒泡',
        value: Math.round(94 * scale),
        rate: '39.5%',
        link: '/sales-data-center/new-purchase-board'
      },
      {
        key: 'book',
        label: '约课',
        value: Math.round(126 * scale),
        rate: '39.4%',
        link: '/business-stats/urge-customer'
      },
      {
        key: 'attend',
        label: '到课',
        value: attendVal,
        rate: '70.8%',
        link: '/business-stats/urge-session'
      },
      {
        key: 'deal',
        label: '成交',
        value: dealVal,
        rate: `${Math.round((dealVal / attendVal) * 1000) / 10}%`,
        link: '/sales-data-center/new-purchase-board'
      },
      {
        key: 'open',
        label: '开户',
        value: openVal,
        rate: `${Math.round((openVal / dealVal) * 1000) / 10}%`,
        link: '/new-workbench/sales?tab=account-open-pool'
      }
    ],
    rankTop: [
      {
        id: 's1',
        name: '李四',
        orgPath: '销售一部/一组/一小组',
        attendRate: '82%',
        bubbleRate: '48%',
        timeoutRate: '3%',
        dealCount: 4
      },
      {
        id: 's2',
        name: '王五',
        orgPath: '销售一部/一组/二小组',
        attendRate: '79%',
        bubbleRate: '45%',
        timeoutRate: '5%',
        dealCount: 3
      },
      {
        id: 's3',
        name: '赵六',
        orgPath: '销售一部/二组/一小组',
        attendRate: '76%',
        bubbleRate: '42%',
        timeoutRate: '6%',
        dealCount: 3
      }
    ],
    rankBottom: [
      {
        id: 's9',
        name: '周八',
        orgPath: '销售一部/一组/一小组',
        attendRate: '51%',
        bubbleRate: '22%',
        timeoutRate: '18%',
        dealCount: 0
      },
      {
        id: 's8',
        name: '吴九',
        orgPath: '销售一部/二组/二小组',
        attendRate: '55%',
        bubbleRate: '25%',
        timeoutRate: '15%',
        dealCount: 1
      },
      {
        id: 's7',
        name: '郑十',
        orgPath: '销售一部/一组/二小组',
        attendRate: '58%',
        bubbleRate: '28%',
        timeoutRate: '12%',
        dealCount: 1
      }
    ],
    structure: [
      { key: 'sp', label: 'S+', value: 12, percent: '6%' },
      { key: 's', label: 'S', value: 28, percent: '14%' },
      { key: 'a', label: 'A', value: 46, percent: '23%' },
      { key: 'b', label: 'B', value: 58, percent: '29%' },
      { key: 'c', label: 'C', value: 36, percent: '18%' },
      { key: 'd', label: 'D/F', value: 20, percent: '10%' }
    ],
    poolStructure: [
      { key: 'current', label: '当期', value: 86, percent: '43%' },
      { key: 'month', label: '当月', value: 72, percent: '36%' },
      { key: 'stock', label: '库存', value: 42, percent: '21%' }
    ],
    detailCustomers: DETAIL_LEADER,
    focusCustomers: [
      {
        customerId: 'C10021',
        nickname: '海风',
        ownerName: '周八',
        layer: 'S',
        reason: '未到课高意向',
        lastAction: '约课成功未到课',
        lastActionTime: '2026-08-13 10:20',
        trail: ['加微', '冒泡', '约课', '未到课']
      },
      {
        customerId: 'C20011',
        nickname: '北辰',
        ownerName: '吴九',
        layer: 'S+',
        reason: '临近开户未入金',
        lastAction: '开户跟进中',
        lastActionTime: '2026-08-13 11:10',
        trail: ['到课', '开户', '待入金']
      },
      {
        customerId: 'C20028',
        nickname: '清歌',
        ownerName: '郑十',
        layer: 'A',
        reason: '连续冒泡未跟进',
        lastAction: '连续冒泡 4 次',
        lastActionTime: '2026-08-13 08:40',
        trail: ['加微', '冒泡×4', '无跟进']
      },
      {
        customerId: 'C10035',
        nickname: '小满',
        ownerName: '周八',
        layer: 'A',
        reason: '客响超时',
        lastAction: '超时 46 分钟',
        lastActionTime: '2026-08-13 09:05',
        trail: ['消息进线', '超时', '催办']
      }
    ]
  }
}

export function fetchLeaderDashboardMock(query: LeaderDashboardQuery): LeaderDashboardData {
  return leaderByQuery(query)
}
