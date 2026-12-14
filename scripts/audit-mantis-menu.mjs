/**
 * 校验 menu 与 catalog 规格键一致（与 generate-mantis-catalog.mjs 同源结构）
 */
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dir = dirname(fileURLToPath(import.meta.url))
const root = join(__dir, '..')

const groups = [
  ['promotion', ['promo-board', 'promo-mgmt', 'site-drain']],
  ['data', ['sales-dashboard', 'target-mgmt', 'data-analysis']],
  ['online-service', ['online-chat', 'private-msg', 'bot-mgmt', 'service-group', 'standalone-workbench', 'quick-reply-lib']],
  ['outbound', ['tele-mgmt', 'smart-call']],
  ['customer-pool', ['pool-data']],
  ['follow-up', ['tele-customer', 'onsite', 'online-sales-customer']],
  ['assign', ['assign-mgmt', 'wecom-livecode']],
  ['wechat', ['wecom-service', 'wecom-welcome']],
  ['marketing', ['marketing-tools']],
  ['sales-tools', ['sop-task', 'interaction-radar', 'marketing-material', 'script-lib']],
  ['wecom-risk', ['sensitive-behavior', 'session-audit', 'risk-settings']],
  ['course', [
    'live-course', 'live-stats', 'video', 'audio', 'article', 'bootcamp', 'question-bank', 'practice',
    'live-msg', 'shop-mgmt', 'live-activity', 'column', 'material-center', 'red-packet', 'live-gift',
    'series', 'complaint', 'shop-auth', 'exam', 'info-collect'
  ]],
  ['product', ['product-mgmt', 'knowledge-shop']],
  ['order', ['product-order', 'marketing-order', 'contract-query', 'shipping', 'contract-mgmt', 'scrm-contract']],
  ['finance', ['finance-mgmt']],
  ['notify', ['wecom-notify', 'sms-notify']],
  ['ecom-workbench', ['ecom-shop', 'ecom-notify-cfg', 'ecom-overview']],
  ['system', ['sys-mgmt', 'service-cfg', 'online-sales-cfg', 'online-sales-log', 'app-center', 'pay-policy']],
  ['customer-ops', [
    'new-customer-ops', 'mass-send', 'private-sop', 'group-sop', 'tag-sop', 'keyword-reply',
    'camp-sop-tpl', 'journey', 'ai-agent', 'group-ai', 'staff-workbench', 'personal-workbench', 'pre-bot',
    'ai-kb', 'ai-sales', 'batch-group', 'smart-voice', 'task-view'
  ]],
  ['mall', ['mall-cfg', 'mall-product']],
  ['push', ['push-center']]
]

const nestedLeafSubs = [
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
  ['system', 'sys-mgmt', ['user', 'role', 'org', 'menu']],
  ['customer-ops', 'mass-send', ['advanced', 'fast', 'wecom', 'moments']],
  ['customer-ops', 'smart-voice', ['voice-model', 'voice-detail', 'voice-robot']]
]

const nestedLeaves = new Set(nestedLeafSubs.map((row) => `${row[0]}.${row[1]}`))
const skipFlatLeaves = new Set([
  'customer-ops.new-customer-ops',
  'customer-ops.private-sop',
  'customer-ops.group-sop',
  'customer-ops.tag-sop',
  'customer-ops.keyword-reply',
  'customer-ops.camp-sop-tpl',
  'customer-ops.journey',
  'customer-ops.ai-agent',
  'customer-ops.group-ai',
  'customer-ops.staff-workbench',
  'customer-ops.personal-workbench',
  'customer-ops.pre-bot',
  'customer-ops.ai-kb',
  'customer-ops.ai-sales',
  'customer-ops.batch-group',
  'customer-ops.smart-voice',
  'customer-ops.task-view'
])

const menuKeys = new Set()
for (const [gk, leaves] of groups) {
  for (const lk of leaves) {
    const nk = `${gk}.${lk}`
    if (nestedLeaves.has(nk)) continue
    if (skipFlatLeaves.has(nk)) continue
    menuKeys.add(nk)
  }
}
for (const [gk, lk, subs] of nestedLeafSubs) {
  for (const sk of subs) {
    menuKeys.add(`${gk}.${lk}.${sk}`)
  }
}

const catalogPath = join(root, 'src/views/mantis-crm/schema/page-spec-catalog.generated.ts')
const catalogSrc = readFileSync(catalogPath, 'utf8')
const catalogKeys = new Set([...catalogSrc.matchAll(/"specKey": "([^"]+)"/g)].map((m) => m[1]))

const missingInCatalog = [...menuKeys].filter((k) => !catalogKeys.has(k))
const orphanCatalog = [...catalogKeys].filter((k) => !menuKeys.has(k))

let exitCode = 0
if (missingInCatalog.length) {
  exitCode = 1
  console.error('菜单路径缺少 catalog 规格:\n', missingInCatalog.join('\n'))
}
if (orphanCatalog.length) {
  console.warn('catalog 无菜单对应项:', orphanCatalog.length)
}

console.log(`菜单规格键: ${menuKeys.size}，catalog: ${catalogKeys.size}，缺失: ${missingInCatalog.length}`)
process.exit(exitCode)
