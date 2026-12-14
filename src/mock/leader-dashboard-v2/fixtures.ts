import type { ChannelRow, ClassRow, OrgDept, PriceRow } from '@/types/leader-dashboard-v2'

function teamsOf(
  deptId: string,
  rows: { deptId: string; name: string; primary: string; secondary: string }[]
) {
  const list = deptId === 'all' ? rows : rows.filter((item) => item.deptId === deptId)
  return list.map((item) => ({
    name: item.name,
    primary: item.primary,
    secondary: item.secondary
  }))
}

function channelBehind(day6: string, target: string, hasTarget: boolean, deleteRate: string) {
  const day = Number(day6.replace('%', ''))
  const goal = Number(target.replace('%', ''))
  const deleted = Number(deleteRate.replace('%', ''))
  return (hasTarget && day < goal) || deleted > 15
}

export function channels(deptId: string, heavy: boolean): ChannelRow[] {
  const liveTeams = teamsOf(deptId, [
    { deptId: 'd1', name: '一部一组', primary: '1.62%', secondary: '11%' },
    { deptId: 'd2', name: '二部一组', primary: '1.08%', secondary: '21%' },
    { deptId: 'd3', name: '三部一组', primary: '0.96%', secondary: '19%' }
  ])
  const tencentTeams = teamsOf(deptId, [
    { deptId: 'd1', name: '一部二组', primary: '1.44%', secondary: '16%' },
    { deptId: 'd2', name: '二部二组', primary: '0.88%', secondary: '24%' }
  ])
  return [
    {
      id: 'douyin-live',
      name: '抖音直播',
      day6: heavy ? '1.28%' : '1.56%',
      target: '2.00%',
      hasTarget: true,
      deleteRate: heavy ? '16.4%' : '12.1%',
      behind: channelBehind(heavy ? '1.28%' : '1.56%', '2.00%', true, heavy ? '16.4%' : '12.1%'),
      teams: liveTeams
    },
    {
      id: 'douyin-feed',
      name: '抖音信息流',
      day6: '1.66%',
      target: '1.72%',
      hasTarget: true,
      deleteRate: '8.6%',
      behind: channelBehind('1.66%', '1.72%', true, '8.6%'),
      teams: liveTeams
    },
    {
      id: 'tencent',
      name: '腾讯信息流',
      day6: heavy ? '1.05%' : '1.48%',
      target: '1.80%',
      hasTarget: true,
      deleteRate: heavy ? '22.0%' : '14.2%',
      behind: channelBehind(heavy ? '1.05%' : '1.48%', '1.80%', true, heavy ? '22.0%' : '14.2%'),
      teams: tencentTeams
    },
    {
      id: 'baidu',
      name: '百度信息流',
      day6: '1.41%',
      target: '',
      hasTarget: false,
      deleteRate: '7.2%',
      behind: false,
      teams: tencentTeams
    }
  ]
}

export function classes(deptId: string): ClassRow[] {
  const teams = teamsOf(deptId, [
    { deptId: 'd1', name: '一部一组', primary: '74%', secondary: '61%' },
    { deptId: 'd2', name: '二部一组', primary: '51%', secondary: '39%' },
    { deptId: 'd3', name: '三部一组', primary: '63%', secondary: '48%' }
  ])
  return [
    {
      id: 'c1',
      name: '新购社群特训班',
      attend: '68%',
      installRate: '57%',
      homework: '49%',
      teams
    },
    {
      id: 'c2',
      name: '新购社群提升班',
      attend: '54%',
      installRate: '42%',
      homework: '36%',
      teams
    }
  ]
}

export function orgs(deptId: string): OrgDept[] {
  const all: OrgDept[] = [
    {
      id: 'd1',
      name: '销售一部',
      rate: '38%',
      behind: true,
      groups: [
        {
          id: 'g1',
          name: '一部一组',
          rate: '44%',
          behind: true,
          people: [
            { name: '周宁', devRate: '3.1%', noOrder: false },
            { name: '林夏', devRate: '1.4%', noOrder: false }
          ]
        },
        {
          id: 'g2',
          name: '一部二组',
          rate: '31%',
          behind: true,
          people: [
            { name: '赵启', devRate: '0.6%', noOrder: true },
            { name: '陈禾', devRate: '2.2%', noOrder: false }
          ]
        }
      ]
    },
    {
      id: 'd2',
      name: '销售二部',
      rate: '22%',
      behind: true,
      groups: [
        {
          id: 'g3',
          name: '二部一组',
          rate: '19%',
          behind: true,
          people: [
            { name: '曹野', devRate: '0.4%', noOrder: true },
            { name: '周宁', devRate: '1.8%', noOrder: false }
          ]
        }
      ]
    },
    {
      id: 'd3',
      name: '销售三部',
      rate: '41%',
      behind: true,
      groups: [
        {
          id: 'g4',
          name: '三部一组',
          rate: '41%',
          behind: true,
          people: [{ name: '林夏', devRate: '2.6%', noOrder: false }]
        }
      ]
    }
  ]
  if (deptId === 'all') return all
  return all.filter((item) => item.id === deptId)
}

export function prices(deptId: string): PriceRow[] {
  const band = (id: string, name: string, rate: string, primary: string) => ({
    id,
    name,
    rate,
    teams: teamsOf(deptId, [
      { deptId: 'd1', name: '一部一组', primary, secondary: rate },
      { deptId: 'd2', name: '二部一组', primary: '偏低', secondary: rate },
      { deptId: 'd3', name: '三部一组', primary, secondary: rate }
    ])
  })
  return [
    band('p1', '1万以下', '1.2%', '0.8%'),
    band('p2', '1–2万', '4.6%', '5.1%'),
    band('p3', '2–3万', '8.4%', '9.0%'),
    band('p4', '3–4万', '16.2%', '18.0%'),
    band('p5', '4万以上', '36.5%', '41.0%')
  ]
}
