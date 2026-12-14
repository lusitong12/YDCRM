/**
 * 根据 menu.ts + nested-menus 全量生成 page-spec-catalog.generated.ts
 */
import { writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dir = dirname(fileURLToPath(import.meta.url))
const OUT = join(__dir, '../src/views/mantis-crm/schema/page-spec-catalog.generated.ts')

const groups = [
  ['promotion', '推广中心', [
    ['promo-board', '推广看板', 'board'],
    ['promo-mgmt', '推广管理', 'promo'],
    ['site-drain', '站点引流', 'promo']
  ]],
  ['data', '数据中心', [
    ['sales-dashboard', '销售看板', 'board'],
    ['target-mgmt', '目标管理', 'target'],
    ['data-analysis', '数据分析', 'board']
  ]],
  ['online-service', '在线客服', [
    ['online-chat', '在线客服', 'chat'],
    ['private-msg', '私信对接', 'chat'],
    ['bot-mgmt', '机器人管理', 'bot'],
    ['service-group', '客服分组管理', 'chat'],
    ['standalone-workbench', '独立工作台', 'chat'],
    ['quick-reply-lib', '快捷回复库', 'script']
  ]],
  ['outbound', '外呼中心', [['tele-mgmt', '话务管理', 'call'], ['smart-call', '智能外呼', 'call']]],
  ['customer-pool', '客户池管理', [['pool-data', '数据管理', 'pool']]],
  ['follow-up', '客户跟进', [
    ['tele-customer', '电销客户管理', 'customer'],
    ['onsite', '现场咨询', 'onsite'],
    ['online-sales-customer', '网销客户管理', 'customer']
  ]],
  ['assign', '分配引擎', [['assign-mgmt', '分配管理', 'assign'], ['wecom-livecode', '企微活码管理', 'livecode']]],
  ['wechat', '微信管理', [['wecom-service', '企微客服', 'wecom'], ['wecom-welcome', '企微欢迎语', 'wecom']]],
  ['marketing', '营销中心', [['marketing-tools', '营销工具', 'marketing']]],
  ['sales-tools', '销售工具', [
    ['sop-task', 'SOP任务', 'sop'], ['interaction-radar', '互动雷达', 'radar'],
    ['marketing-material', '营销素材', 'material'], ['script-lib', '话术库', 'script']
  ]],
  ['wecom-risk', '微信风控', [
    ['sensitive-behavior', '敏感行为', 'risk'],
    ['session-audit', '会话审计', 'audit'],
    ['risk-settings', '风控设置', 'risk']
  ]],
  ['course', '营销课程中心', [
    ['live-course', '直播课程', 'live'], ['live-stats', '直播统计', 'liveStats'], ['video', '视频', 'media'],
    ['audio', '音频', 'media'], ['article', '图文', 'media'], ['bootcamp', '训练营', 'bootcamp'],
    ['question-bank', '题库', 'question'], ['practice', '练习', 'practice'], ['live-msg', '直播消息管理', 'liveMsg'],
    ['shop-mgmt', '店铺管理', 'shop'], ['live-activity', '直播活动配置', 'liveAct'], ['column', '专栏', 'column'],
    ['material-center', '素材中心', 'mediaCenter'], ['red-packet', '核销红包记录', 'redPacket'],
    ['live-gift', '直播间礼物记录', 'liveGift'], ['series', '系列课', 'series'], ['complaint', '投诉列表', 'complaint'],
    ['shop-auth', '店铺认证', 'shopAuth'], ['exam', '考试', 'exam'], ['info-collect', '信息采集', 'formCollect']
  ]],
  ['product', '商品中心', [['product-mgmt', '商品管理', 'product'], ['knowledge-shop', '知识店铺商品', 'product']]],
  ['order', '订单中心', [
    ['product-order', '商品订单', 'order'], ['marketing-order', '营销订单', 'order'], ['contract-query', '合同查询', 'contract'],
    ['shipping', '发货管理', 'shipping'], ['contract-mgmt', '合同管理', 'contract'], ['scrm-contract', 'scrm合同查询', 'contract']
  ]],
  ['finance', '财务管理', [['finance-mgmt', '财务管理', 'finance']]],
  ['notify', '通知中心', [['wecom-notify', '企业微信通知', 'notify'], ['sms-notify', '短信通知', 'notify']]],
  ['ecom-workbench', '电商获客工作台', [
    ['ecom-shop', '店铺管理', 'ecomShop'], ['ecom-notify-cfg', '通知配置', 'ecomCfg'], ['ecom-overview', '数据概览', 'board']
  ]],
  ['system', '系统配置', [
    ['sys-mgmt', '系统管理', 'system'], ['service-cfg', '服务配置', 'system'], ['online-sales-cfg', '网销配置', 'system'],
    ['online-sales-log', '网销操作日志', 'log'], ['app-center', '应用中心', 'app'], ['pay-policy', '支付策略配置', 'pay']
  ]],
  ['customer-ops', '客户运营', [
    ['new-customer-ops', '新客户运营', 'opsNew'], ['mass-send', '群发任务', 'massSend'],
    ['private-sop', '私聊SOP', 'sopOps'], ['group-sop', '群聊SOP', 'sopOps'], ['tag-sop', '标签SOP', 'sopOps'],
    ['keyword-reply', '关键词回复', 'keyword'], ['camp-sop-tpl', '营销SOP模板库', 'campTpl'], ['journey', '客户旅程', 'journey'],
    ['ai-agent', 'AI智能体', 'ai'], ['group-ai', '群聊智能体', 'ai'], ['staff-workbench', '员工工作台', 'workbench'],
    ['personal-workbench', '个人工作台', 'workbench'], ['pre-bot', '预处理机器人管理', 'bot'], ['ai-kb', 'AI资料库', 'aiKb'],
    ['ai-sales', 'AI销售助手', 'aiSales'], ['batch-group', '批量拉群', 'batchGroup'], ['smart-voice', '智能语音', 'voice'],
    ['task-view', '任务视图', 'taskView']
  ]],
  ['mall', '商城中心', [['mall-cfg', '商城配置', 'mall'], ['mall-product', '商城商品配置', 'mallProduct']]],
  ['push', '推送中心', [['push-center', '推送中心', 'push']]]
]

/** 与 nested-menus.ts 同步 */
const nestedLeafSubs = [
  ['data', '数据中心', 'sales-dashboard', '销售看板', 'board', [
    ['manager', '销售主管看板'], ['consultant', '销售看板'], ['custom', '销售自定义看板']
  ]],
  ['data', '数据中心', 'target-mgmt', '目标管理', 'target', [
    ['company', '公司目标'], ['business-unit', '事业部目标'], ['call-dept', '呼叫部目标'],
    ['call-group', '呼叫组目标'], ['consultant', '咨询师目标']
  ]],
  ['data', '数据中心', 'data-analysis', '数据分析', 'board', [
    ['promo', '推广数据分析'], ['sales', '销售数据分析'], ['service', '客服数据分析'], ['call', '呼叫数据分析']
  ]],
  ['follow-up', '客户跟进', 'online-sales-customer', '网销客户管理', 'onlineSalesSub', [
    ['traffic-pool', '流量池'], ['customer', '客户'], ['my-customer', '我的客户'], ['customer-group', '客户群'],
    ['my-customer-group', '我的客户群'], ['recycle', '客户回收站'], ['customer-settings', '客户设置'],
    ['my-order', '我的订单'], ['order-mgmt', '订单管理'], ['follow-log', '跟进记录'], ['my-follow-log', '我的跟进记录']
  ]],
  ['follow-up', '客户跟进', 'tele-customer', '电销客户管理', 'teleCustomer', [
    ['active-customer', '活跃客户管理', 'teleCustomer'],
    ['my-customer', '我的客户', 'teleCustomer'],
    ['public-sea-pick', '公海领取', 'teleCustomer'],
    ['customer-mgmt', '客户管理', 'teleCustomer'],
    ['appointment-intent', '预约意向单管理', 'teleAppointment'],
    ['order-mgmt', '订单管理', 'teleOrder'],
    ['shift-mgmt', '排班管理', 'teleShift']
  ]],
  ['follow-up', '客户跟进', 'onsite', '现场咨询', 'onsiteConsult', [
    ['my-deposit', '我的定金', 'onsiteDeposit'],
    ['deposit-mgmt', '定金管理', 'onsiteDepositMgmt'],
    ['order-mgmt', '订单管理', 'onsiteOrder'],
    ['loss-history', '流失历史', 'onsiteLoss']
  ]],
  ['outbound', '外呼中心', 'tele-mgmt', '话务管理', 'nestedSub', [
    ['agent', '坐席管理'], ['call-log', '通话记录'], ['task', '外呼任务']
  ]],
  ['outbound', '外呼中心', 'smart-call', '智能外呼', 'nestedSub', [
    ['task', '智能外呼任务'], ['script', '外呼话术']
  ]],
  ['customer-pool', '客户池管理', 'pool-data', '数据管理', 'nestedSub', [
    ['leads', '线索数据'], ['import', '导入记录']
  ]],
  ['assign', '分配引擎', 'assign-mgmt', '分配管理', 'nestedSub', [
    ['rule', '分配规则'], ['log', '分配记录']
  ]],
  ['assign', '分配引擎', 'wecom-livecode', '企微活码管理', 'nestedSub', [
    ['code', '企微活码'], ['channel', '渠道活码']
  ]],
  ['online-service', '在线客服', 'online-chat', '在线客服', 'nestedSub', [
    ['session', '会话监控'], ['config', '客服配置']
  ]],
  ['wechat', '微信管理', 'wecom-service', '企微客服', 'nestedSub', [
    ['account', '客服账号'], ['session', '会话记录']
  ]],
  ['promotion', '推广中心', 'promo-board', '推广看板', 'board', [
    ['comprehensive', '综合看板'], ['custom', '推广自定义看板']
  ]],
  ['promotion', '推广中心', 'promo-mgmt', '推广管理', 'promo', [
    ['sem', 'SEM推广'], ['display', '展示类推广'], ['online-source', '线上来源管理'],
    ['offline-source', '线下来源管理'], ['probe', '探头管理'], ['blacklist', '黑名单管理'],
    ['board', '推广看板'], ['monitor-link', '监测链接'], ['conversion-track', '转化追踪'],
    ['advertiser', '广告商配置']
  ]],
  ['promotion', '推广中心', 'site-drain', '站点引流', 'promo', [
    ['site-board', '站点看板'], ['module-site', '模块建站'], ['site-mgmt', '站点管理'],
    ['site-stats', '站点统计'], ['wecom-detail', '站点加微明细']
  ]],
  ['marketing', '营销中心', 'marketing-tools', '营销工具', 'nestedSub', [
    ['activity', '营销活动'], ['coupon', '优惠券'], ['group-buy', '拼团活动']
  ]],
  ['finance', '财务管理', 'finance-mgmt', '财务管理', 'nestedSub', [
    ['flow', '收款流水'], ['reconcile', '对账明细']
  ]],
  ['system', '系统配置', 'sys-mgmt', '系统管理', 'nestedSub', [
    ['user', '用户管理'], ['role', '角色权限'], ['org', '组织架构'], ['menu', '菜单管理']
  ]],
  ['customer-ops', '客户运营', 'mass-send', '群发任务', 'massSend', [
    ['advanced', '高级群发'], ['fast', '极速群发'], ['wecom', '企业微信群发'], ['moments', '发布朋友圈']
  ]],
  ['customer-ops', '客户运营', 'smart-voice', '智能语音', 'voice', [
    ['voice-model', '语音模型'], ['voice-detail', '语音明细'], ['voice-robot', '语音机器人']
  ]]
]

const nestedParentKeys = new Set(nestedLeafSubs.map((row) => `${row[0]}.${row[2]}`))
/** 独立页面，不走通用 catalog 叶子 */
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

const entries = []
for (const [gk, gl, leaves] of groups) {
  for (const [lk, ll, tpl] of leaves) {
    const key = `${gk}.${lk}`
    if (nestedParentKeys.has(key) || skipFlatLeaves.has(key)) continue
    entries.push({ specKey: key, pageTitle: ll, groupTitle: gl, tpl })
  }
}
for (const [gk, gl, lk, ll, defaultTpl, subs] of nestedLeafSubs) {
  for (const row of subs) {
    const sk = row[0]
    const sl = row[1]
    const tpl = row[2] ?? defaultTpl
    entries.push({
      specKey: `${gk}.${lk}.${sk}`,
      pageTitle: sl,
      groupTitle: `${gl} · ${ll}`,
      tpl
    })
  }
}

const header = `/** AUTO-GENERATED by scripts/generate-mantis-catalog.mjs — 全量路由字段模板 */\nimport type { MantisPageSpec } from '../types/page-spec'\nimport { buildTplSpec } from './page-spec-templates'\n\nexport const CATALOG_SPEC_ENTRIES: Array<{\n  specKey: string\n  pageTitle: string\n  groupTitle: string\n  tpl: string\n}> = ${JSON.stringify(entries, null, 2)}\n\nexport function catalogSpec(specKey: string, pageTitle: string, groupTitle: string, tpl: string): MantisPageSpec {\n  return buildTplSpec(specKey, pageTitle, groupTitle, tpl)\n}\n`

writeFileSync(OUT, header, 'utf8')
console.log(`Wrote ${entries.length} entries to ${OUT}`)
