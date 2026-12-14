import type {
  ActionItem,
  LeaderBoardV2Data,
  LeaderBoardV2Dept,
  LeaderBoardV2Options,
  LeaderBoardV2Query
} from '@/types/leader-dashboard-v2'
import { channels, classes, orgs, prices } from './fixtures'

const DEPTS: LeaderBoardV2Dept[] = [
  { id: 'd1', name: '销售一部' },
  { id: 'd2', name: '销售二部' },
  { id: 'd3', name: '销售三部' }
]

const confirmedAt = new Map<string, string>()

/**
 * 领导数据看板 V2.0 管辖范围与部门选项
 * GET /sales-data-center/leader-dashboard-v2/options
 */
export function fetchLeaderDashboardV2OptionsMock(): LeaderBoardV2Options {
  return {
    hasScope: true,
    scopeNames: DEPTS.map((item) => item.name),
    depts: DEPTS,
    defaultWeek: '2026-10-19'
  }
}

function bucketOf(week: string) {
  const day = String(week || '2026-10-19').slice(0, 10)
  if (day < '2026-10-12') return 'notarget'
  if (day < '2026-10-19') return 'last'
  return 'current'
}

function scopeOf(deptId: string) {
  if (!deptId) return 'all'
  return DEPTS.some((item) => item.id === deptId) ? deptId : 'out'
}

function storeKey(query: LeaderBoardV2Query) {
  return `${bucketOf(query.week)}|${scopeOf(query.deptId)}`
}

function actionsOf(input: {
  issued: boolean
  targetBehind: boolean
  rateBehind: boolean
  channelBehind: boolean
  tail: boolean
  risk: boolean
  deptName: string
}): ActionItem[] {
  const who = input.deptName
  const list: ActionItem[] = []
  if (input.issued && input.targetBehind) {
    list.push({
      id: 'a1',
      type: '拆下周目标',
      reason: '实际完成低于截止今日应完成',
      targetName: who
    })
  }
  if (input.rateBehind) {
    list.push({
      id: 'a2',
      type: '指定跟进重点',
      reason: '库存或重复进线开发率完成度低于目标',
      targetName: who
    })
  }
  if (input.channelBehind) {
    list.push({
      id: 'a3',
      type: '收紧首接',
      reason: '渠道 Day6 转化低于目标，或 24 小时删除高于对照',
      targetName: who
    })
  }
  if (input.tail) {
    list.push({
      id: 'a4',
      type: '尾部培训',
      reason: '开发率 2% 以下人员占比偏高，或存在未出单',
      targetName: who
    })
  }
  if (input.risk) {
    list.push({
      id: 'a5',
      type: '客诉加急',
      reason: '退款超过目标，或开通后爆发超阶段',
      targetName: who
    })
  }
  return list
}

function shortOf(actual: string, shouldDone: string) {
  return Number(actual.replace('万', '')) < Number(shouldDone.replace('万', ''))
}

function targetCards(issued: boolean, heavy: boolean) {
  return [
    {
      key: 'month',
      title: '月目标',
      issued,
      monthTarget: '860万',
      shouldDone: '340万',
      actual: heavy ? '228万' : '310万',
      gap: heavy ? '112万' : '30万',
      rate: heavy ? '26.5%' : '36.0%',
      behind: issued && shortOf(heavy ? '228万' : '310万', '340万')
    },
    {
      key: 'new',
      title: '新购',
      issued,
      monthTarget: '420万',
      shouldDone: '168万',
      actual: heavy ? '96万' : '150万',
      gap: heavy ? '72万' : '18万',
      rate: heavy ? '22.9%' : '35.7%',
      behind: issued && shortOf(heavy ? '96万' : '150万', '168万')
    },
    {
      key: 'up36',
      title: '3升6',
      issued,
      monthTarget: '260万',
      shouldDone: '104万',
      actual: '132万',
      gap: '0万',
      rate: '50.8%',
      behind: false
    },
    {
      key: 'up68',
      title: '6升8',
      issued,
      monthTarget: '180万',
      shouldDone: '68万',
      actual: heavy ? '40万' : '62万',
      gap: heavy ? '28万' : '6万',
      rate: heavy ? '22.2%' : '34.4%',
      behind: issued && shortOf(heavy ? '40万' : '62万', '68万')
    }
  ]
}

function devRateRows(heavy: boolean) {
  const rows = [
    {
      name: '新资源',
      rate: heavy ? '1.48%' : '2.20%',
      completion: heavy ? '66%' : '102%',
      delta: heavy ? '+6.2%' : '—'
    },
    {
      name: '库存',
      rate: heavy ? '0.22%' : '0.61%',
      completion: heavy ? '38%' : '101%',
      delta: heavy ? '-4.1%' : '—'
    },
    {
      name: '重复进线',
      rate: heavy ? '0.41%' : '1.10%',
      completion: heavy ? '21%' : '100%',
      delta: '—'
    },
    {
      name: '综合',
      rate: heavy ? '1.86%' : '2.40%',
      completion: heavy ? '61%' : '108%',
      delta: heavy ? '+5.4%' : '—'
    }
  ]
  return rows.map((row) => ({
    ...row,
    behind: Number(row.completion.replace('%', '')) < 100
  }))
}

function sideBlocks(deptId: string, heavy: boolean, issued: boolean, refundOver: boolean) {
  return {
    tiers: [
      { band: '1%以下', count: heavy ? 8 : 5, ratio: heavy ? '18%' : '12%' },
      { band: '1%（含）–2%', count: 14, ratio: '32%' },
      { band: '2%（含）–3%', count: 15, ratio: '34%' },
      { band: '3%及以上', count: 7, ratio: '16%' }
    ],
    noOrderCount: heavy ? 6 : 2,
    noOrderResource: heavy ? 420 : 160,
    upgrades: [
      { name: '3升6', amount: '132万', orders: 42, rate: '18.6%', behind: false },
      {
        name: '6升8',
        amount: heavy ? '40万' : '62万',
        orders: heavy ? 8 : 11,
        rate: heavy ? '12.4%' : '16.1%',
        behind: issued && shortOf(heavy ? '40万' : '62万', '68万')
      }
    ],
    accounts: [
      { name: '已开户', upgradeRate: '21.4%', burstRate: '1.3%' },
      { name: '未开户', upgradeRate: '8.6%', burstRate: '4.9%' }
    ],
    risks: [
      {
        star: '3星',
        resource: 1680,
        totalRate: '3.8%',
        day5: '2.2%',
        day10: '3.1%',
        day30: '3.8%',
        over: 3.8 > 3.2
      },
      {
        star: '6星',
        resource: 420,
        totalRate: '1.6%',
        day5: '1.1%',
        day10: '1.4%',
        day30: '1.6%',
        over: false
      },
      {
        star: '8星',
        resource: 90,
        totalRate: '0.0%',
        day5: '0.0%',
        day10: '0.0%',
        day30: '0.0%',
        over: false
      }
    ],
    complaints: [
      { star: '3星', count: 6, channel: '12386' },
      { star: '6星', count: 9, channel: '12386' },
      { star: '8星', count: 2, channel: '黑猫' }
    ],
    refund: {
      configured: deptId !== 'd3',
      amount: refundOver ? '168万' : '126万',
      target: '150万',
      over: refundOver,
      structure: '3星 34%、6星 46%、8星 20%'
    }
  }
}

function emptyBoard(scopeText: string): LeaderBoardV2Data {
  return {
    hasScope: true,
    updateTime: '2026-10-21 16:00',
    scopeText,
    confirmed: false,
    confirmedAt: '',
    targets: null,
    devRates: null,
    channels: null,
    classes: null,
    orgs: null,
    tiers: null,
    noOrderCount: null,
    noOrderResource: null,
    upgrades: null,
    prices: null,
    accounts: null,
    risks: null,
    complaints: null,
    refund: null,
    actions: []
  }
}

/**
 * 领导数据看板 V2.0 例会汇总。确认标记不改变指标。
 * GET /sales-data-center/leader-dashboard-v2/board
 */
export function fetchLeaderDashboardV2Mock(query: LeaderBoardV2Query): LeaderBoardV2Data {
  const deptId = scopeOf(query.deptId)
  const scopeText =
    deptId === 'all'
      ? DEPTS.map((item) => item.name).join('、')
      : DEPTS.find((item) => item.id === deptId)?.name || ''
  if (deptId === 'out') return emptyBoard('管辖范围外')

  const bucket = bucketOf(query.week)
  const issued = bucket !== 'notarget'
  const heavy = bucket === 'current'
  const thin = deptId === 'd3'
  const deptName = deptId === 'all' ? '管辖范围' : scopeText
  const refundAmount = deptId === 'd2' && heavy ? 168 : 126
  const refundOver = deptId !== 'd3' && refundAmount > 150
  const key = storeKey(query)
  const targets = targetCards(issued, heavy)
  const devRates = devRateRows(heavy)
  const channelRows = thin ? null : channels(deptId, heavy)
  const side = sideBlocks(deptId, heavy, issued, refundOver)

  return {
    hasScope: true,
    updateTime: '2026-10-21 16:00',
    scopeText,
    confirmed: confirmedAt.has(key),
    confirmedAt: confirmedAt.get(key) || '',
    targets,
    devRates,
    channels: channelRows,
    classes: thin ? null : classes(deptId),
    orgs: orgs(deptId),
    prices: thin ? null : prices(deptId),
    ...side,
    actions: actionsOf({
      issued,
      targetBehind: targets.some((item) => item.behind),
      rateBehind: devRates.some((item) => item.behind),
      channelBehind: Boolean(channelRows?.some((item) => item.behind)),
      tail: side.noOrderCount > 0,
      risk: side.refund.over || side.risks.some((item) => item.over),
      deptName
    })
  }
}

/**
 * 确认本周动作。只记录确认时间，不改指标。
 * POST /sales-data-center/leader-dashboard-v2/confirm
 */
export function confirmLeaderDashboardV2Mock(query: LeaderBoardV2Query) {
  const key = storeKey(query)
  if (!confirmedAt.has(key)) confirmedAt.set(key, '2026-10-21 16:20')
  return { confirmed: true, confirmedAt: confirmedAt.get(key) || '' }
}
