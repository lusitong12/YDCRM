/**
 * 全站页面实现层级报告（与 menu + nested 一致）
 */
import { writeFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

const nestedLeafSubs = [
  ['customer-ops', 'mass-send', ['advanced', 'fast', 'wecom', 'moments']],
  ['customer-ops', 'smart-voice', ['voice-model', 'voice-detail', 'voice-robot']],
  ['data', 'sales-dashboard', ['manager', 'consultant', 'custom']],
  ['data', 'target-mgmt', ['company', 'business-unit', 'call-dept', 'call-group', 'consultant']],
  ['data', 'data-analysis', ['promo', 'sales', 'service', 'call']],
  ['follow-up', 'online-sales-customer', [
    'traffic-pool', 'customer', 'my-customer', 'customer-group', 'my-customer-group', 'recycle',
    'customer-settings', 'my-order', 'order-mgmt', 'follow-log', 'my-follow-log'
  ]],
  ['follow-up', 'tele-customer', [
    'active-customer', 'my-customer', 'public-sea-pick', 'customer-mgmt', 'appointment-intent', 'order-mgmt', 'shift-mgmt'
  ]],
  ['follow-up', 'onsite', ['my-deposit', 'deposit-mgmt', 'order-mgmt', 'loss-history']],
  ['outbound', 'tele-mgmt', ['agent', 'call-log', 'task']],
  ['outbound', 'smart-call', ['task', 'script']],
  ['customer-pool', 'pool-data', ['leads', 'import']],
  ['assign', 'assign-mgmt', ['rule', 'log']],
  ['assign', 'wecom-livecode', ['code', 'channel']],
  ['online-service', 'online-chat', ['session', 'config']],
  ['wechat', 'wecom-service', ['account', 'session']],
  ['promotion', 'promo-board', ['comprehensive', 'custom']],
  ['promotion', 'promo-mgmt', [
    'sem', 'display', 'online-source', 'offline-source', 'probe', 'blacklist', 'board',
    'monitor-link', 'conversion-track', 'advertiser'
  ]],
  ['promotion', 'site-drain', ['site-board', 'module-site', 'site-mgmt', 'site-stats', 'wecom-detail']],
  ['marketing', 'marketing-tools', ['activity', 'coupon', 'group-buy']],
  ['finance', 'finance-mgmt', ['flow', 'reconcile']],
  ['system', 'sys-mgmt', ['user', 'role', 'org', 'menu']]
]

const nestedLeaves = new Set(nestedLeafSubs.map((r) => `${r[0]}.${r[1]}`))

const highFidelity = (specKey) =>
  [
    'customer-ops.new-customer-ops',
    'customer-ops.private-sop',
    'customer-ops.group-sop',
    'customer-ops.tag-sop',
    'customer-ops.mass-send',
    'customer-ops.journey',
    'customer-ops.ai-agent',
    'customer-ops.group-ai',
    'customer-ops.ai-kb',
    'customer-ops.ai-sales',
    'customer-ops.pre-bot',
    'customer-ops.personal-workbench',
    'customer-ops.staff-workbench',
    'customer-ops.smart-voice',
    'mall.mall-cfg',
    'mall.mall-product',
    'promotion.promo-mgmt.sem'
  ].some((p) => specKey === p || specKey.startsWith(`${p}.`))

const opsCatalog = new Set([
  'customer-ops.keyword-reply',
  'customer-ops.camp-sop-tpl',
  'customer-ops.batch-group',
  'customer-ops.task-view'
])

function tier(specKey) {
  if (highFidelity(specKey)) return '高保真'
  if (opsCatalog.has(specKey)) return '客户运营配置页'
  return '规格列表/看板'
}

const entries = []
for (const [gk, lk, subs] of nestedLeafSubs) {
  for (const sk of subs) {
    const specKey = `${gk}.${lk}.${sk}`
    const path =
      gk === 'customer-ops' && lk === 'mass-send' && sk === 'moments'
        ? `/mantis-crm/${gk}/${lk}/${sk}/list`
        : `/mantis-crm/${gk}/${lk}/${sk}`
    entries.push({ specKey, path, label: sk })
  }
}

const skipParent = new Set([
  'customer-ops.new-customer-ops',
  'customer-ops.private-sop',
  'customer-ops.group-sop',
  'customer-ops.tag-sop',
  'customer-ops.mass-send',
  'customer-ops.journey',
  'customer-ops.ai-agent',
  'customer-ops.group-ai',
  'customer-ops.ai-kb',
  'customer-ops.ai-sales',
  'customer-ops.pre-bot',
  'customer-ops.personal-workbench',
  'customer-ops.staff-workbench',
  'customer-ops.smart-voice',
  'customer-ops.batch-group',
  'customer-ops.task-view',
  'customer-ops.keyword-reply',
  'customer-ops.camp-sop-tpl'
])

const customerOpsLeaves = [
  'new-customer-ops', 'mass-send', 'private-sop', 'group-sop', 'tag-sop', 'keyword-reply',
  'camp-sop-tpl', 'journey', 'ai-agent', 'group-ai', 'staff-workbench', 'personal-workbench',
  'pre-bot', 'ai-kb', 'ai-sales', 'batch-group', 'smart-voice', 'task-view'
]
for (const lk of customerOpsLeaves) {
  const specKey = `customer-ops.${lk}`
  if (nestedLeaves.has(specKey) || skipParent.has(specKey)) continue
  entries.push({ specKey, path: `/mantis-crm/customer-ops/${lk}/list`, label: lk })
}

entries.push({ specKey: 'mall.mall-cfg', path: '/mantis-crm/mall/mall-cfg/list', label: '商城配置' })
entries.push({ specKey: 'mall.mall-product', path: '/mantis-crm/mall/mall-product/list', label: '商城商品配置' })

const counts = { 高保真: 0, 客户运营配置页: 0, '规格列表/看板': 0 }
const lines = [
  '# 螳螂镜像 · 客户运营/商城高保真覆盖（节选）',
  '',
  '其余一级模块（推广/数据中心/课程等）均通过 `MantisPageHost` + 规格 catalog 渲染列表/看板。',
  '',
  '命令：`npm run mantis:coverage`',
  ''
]

for (const e of entries.sort((a, b) => a.specKey.localeCompare(b.specKey))) {
  const t = tier(e.specKey)
  counts[t] += 1
  lines.push(`- **${t}** · \`${e.specKey}\` → \`${e.path}\``)
}

lines.splice(4, 0, `| 高保真 | ${counts['高保真']} |`, '| 客户运营配置页 | ' + counts['客户运营配置页'] + ' |', '| 规格列表/看板 | ' + counts['规格列表/看板'] + ' |', '', '| 层级 | 数量 |', '| --- | --- |')

const out = join(root, 'docs/02-上线交付物/mantis-page-coverage.md')
mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, lines.join('\n'), 'utf8')
console.log(`Wrote ${out} (entries: ${entries.length})`)
