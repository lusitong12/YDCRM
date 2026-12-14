/**
 * 螳螂镜像 · 客户运营等高保真路径清单
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

const listCreate = [
  ['new-customer-ops', '新客户运营', 'NewCustomerOps*'],
  ['private-sop', '私聊SOP', 'SopList/Form'],
  ['group-sop', '群聊SOP', 'SopList/Form'],
  ['tag-sop', '标签SOP', 'SopList/Form'],
  ['journey', '客户旅程', 'JourneyList/Form'],
  ['ai-agent', 'AI智能体', 'AiAgentList/PlanForm'],
  ['group-ai', '群聊智能体', 'GroupAiList/ConfigForm'],
  ['ai-sales', 'AI销售助手', 'AiSalesList/ConfigForm'],
  ['keyword-reply', '关键词回复', 'OpsCatalog'],
  ['camp-sop-tpl', '营销SOP模板库', 'OpsCatalog'],
  ['pre-bot', '预处理机器人', 'OpsCatalog'],
  ['batch-group', '批量拉群', 'OpsCatalog'],
  ['smart-voice', '智能语音', 'OpsCatalog']
]

const listOnly = [
  ['staff-workbench', '员工工作台 · StaffWorkbenchPage'],
  ['personal-workbench', '个人工作台 · PersonalWorkbenchPage'],
  ['ai-kb', 'AI资料库 · AiKbListPage'],
  ['task-view', '任务视图']
]

const listCreateExtra = [
  ['pre-bot', '预处理机器人', 'PreBotList/PromptForm']
]

const voiceSubs = [
  ['voice-model', '语音模型'],
  ['voice-detail', '语音明细'],
  ['voice-robot', '语音机器人']
]

const mallPages = [
  ['mall-cfg', '商城配置 · MallCfgPage'],
  ['mall-product', '商城商品配置 · MallProductPage']
]

const massSend = [
  ['advanced', '高级群发', 'MassSendPage'],
  ['fast', '极速群发', 'MassSendPage'],
  ['wecom', '企业微信群发', 'MassSendPage'],
  ['moments', '发布朋友圈', 'MomentsList/Form · /moments/list']
]

const lines = [
  '# 螳螂 CRM 原型对齐报告（客户运营已全覆盖）',
  '',
  '## 列表 + 新建（/list、/create）',
  ''
]
for (const [leaf, title, impl] of listCreate) {
  lines.push(`- **${title}** \`/mantis-crm/customer-ops/${leaf}/list\` · \`${impl}\``)
}
for (const [leaf, title, impl] of listCreateExtra) {
  lines.push(`- **${title}** \`/mantis-crm/customer-ops/${leaf}/list\` · \`${impl}\``)
}
lines.push('', '## 仅列表（工作台/会话/任务视图）', '')
for (const [leaf, title] of listOnly) {
  lines.push(`- **${title}** \`/mantis-crm/customer-ops/${leaf}/list\``)
}
lines.push('', '## 智能语音（二级 Tab）', '')
for (const [sub, title] of voiceSubs) {
  lines.push(`- **${title}** \`/mantis-crm/customer-ops/smart-voice/${sub}\` · \`SmartVoiceSubPage\``)
}
lines.push('', '## 商城中心', '')
for (const [leaf, title] of mallPages) {
  lines.push(`- **${title}** \`/mantis-crm/mall/${leaf}/list\``)
}
lines.push('', '## 群发任务（二级 Tab）', '')
for (const [sub, title, impl] of massSend) {
  const path =
    sub === 'moments'
      ? `/mantis-crm/customer-ops/mass-send/${sub}/list`
      : `/mantis-crm/customer-ops/mass-send/${sub}`
  lines.push(`- **${title}** \`${path}\` · \`${impl}\``)
}
lines.push('', '配置源：`src/views/mantis-crm/schema/customer-ops-config.ts`', '')
lines.push('命令：`npm run mantis:alignment`', '')

const out = join(root, 'docs/02-上线交付物/mantis-prototype-alignment.md')
mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, lines.join('\n'), 'utf8')
console.log(`Wrote ${out}`)
