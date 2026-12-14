import { readFileSync, writeFileSync } from 'fs'
import { fetchDimensionStatsMock } from '../src/mock/new-purchase-dimension-stats/index.ts'

const base = 'docs/01-产品需求文件/设计方案/2026-10-21-新购销售看板-业绩指标'

function money(n) {
  return `¥${n.toLocaleString('zh-CN')}`
}

function pct(n) {
  if (n == null) return '—'
  return `${n.toFixed(1)}%`
}

function roi(s) {
  return s.roi == null ? '—' : pct(s.roi)
}

function metricCells(row) {
  const { total: t, fresh: f, stock: st, repeat: r, tracking: tr } = row
  return [
    t.inbound,
    t.developCount,
    pct(t.developRate),
    money(t.avgOrder),
    money(t.rValue),
    roi(t),
    f.inbound,
    f.developCount,
    pct(f.developRate),
    money(f.avgOrder),
    money(f.rValue),
    roi(f),
    f.deleteResource ?? '—',
    pct(f.deleteRate),
    st.inbound,
    st.developCount,
    pct(st.developRate),
    money(st.avgOrder),
    money(st.rValue),
    roi(st),
    pct(st.deleteRate),
    r.inbound,
    r.developCount,
    pct(r.developRate),
    money(r.avgOrder),
    money(r.rValue),
    roi(r),
    pct(tr.monthDeleteRate),
    pct(tr.stockDeleteRate),
    pct(tr.retentionRate)
  ].map(String)
}

const metricHeaders = [
  '进线量',
  '开发单量',
  '开发率',
  '客单价',
  'R值',
  'ROI',
  '进线量',
  '开发单量',
  '开发率',
  '客单价',
  'R值',
  'ROI',
  '删除资源',
  '删除率',
  '进线量',
  '开发单量',
  '开发率',
  '客单价',
  'R值',
  'ROI',
  '删除率',
  '进线量',
  '开发单量',
  '开发率',
  '客单价',
  'R值',
  'ROI',
  '当期删微率',
  '库存总删除率',
  '留存率'
]

function fetchAll(dimension) {
  return fetchDimensionStatsMock({
    queryScope: 'by_term',
    termId: 't1',
    statCaliber: 'term_complete',
    dimension,
    page: 1,
    pageSize: 200,
    deptId: null,
    groupId: null,
    teamId: null,
    staffId: null,
    startDate: null,
    endDate: null,
    sortProp: null,
    sortOrder: null
  }).list
}

function writeDim(fileSuffix, dimension, leadHeaders, leadRow) {
  const lines = [[...leadHeaders, ...metricHeaders].join('\t')]
  for (const row of fetchAll(dimension)) {
    lines.push([...leadRow(row), ...metricCells(row)].join('\t'))
  }
  writeFileSync(`${base}-${fileSuffix}.tsv`, `${lines.join('\n')}\n`, 'utf8')
}

writeDim('部门', 'dept', ['部门', '期次名称'], (row) => [row.name, row.termName ?? '—'])
writeDim('组', 'group', ['组', '部门', '期次名称'], (row) => [
  row.name,
  row.deptName,
  row.termName ?? '—'
])
writeDim('小组', 'team', ['小组', '部门', '组', '期次名称'], (row) => [
  row.name,
  row.deptName,
  row.groupName,
  row.termName ?? '—'
])
writeDim('员工', 'staff', ['员工', '部门', '组', '小组', '期次名称'], (row) => [
  row.name,
  row.deptName,
  row.groupName,
  row.teamName,
  row.termName ?? '—'
])

writeFileSync(`${base}-原型样例数据.tsv`, readFileSync(`${base}-部门.tsv`, 'utf8'))

console.log('OK', {
  dept: fetchAll('dept').length,
  group: fetchAll('group').length,
  team: fetchAll('team').length,
  staff: fetchAll('staff').length
})
