/**
 * 按 catalog 为每个 specKey 生成 page-spec-overrides.generated.ts（字段名对齐菜单标题）
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const catalogPath = join(root, 'src/views/mantis-crm/schema/page-spec-catalog.generated.ts')
const outPath = join(root, 'src/views/mantis-crm/schema/page-spec-overrides.generated.ts')

const src = readFileSync(catalogPath, 'utf8')
const entries = []
const re = /"specKey":\s*"([^"]+)"[\s\S]*?"pageTitle":\s*"([^"]+)"[\s\S]*?"groupTitle":\s*"([^"]+)"/g
let m
while ((m = re.exec(src))) {
  entries.push({ specKey: m[1], pageTitle: m[2], groupTitle: m[3] })
}

/** 实机常见列表字段（按页面标题定制；无则按标题生成业务列） */
const COLUMN_MAP = {
  SEM推广: null,
  展示类推广: ['活动ID', '展示活动', '媒体', '展现', '点击', '点击率', '消耗', '状态', '更新时间'],
  线上来源管理: ['来源编码', '来源名称', '来源类型', '事业部', '状态', '创建人', '更新时间'],
  线下来源管理: ['来源编码', '来源名称', '区域', '负责人', '状态', '更新时间'],
  探头管理: ['探头ID', '探头名称', '绑定站点', '类型', '状态', '更新时间'],
  黑名单管理: ['手机号', '加入原因', '来源', '操作人', '加入时间'],
  推广看板: ['看板名称', '负责人', '维度', '更新时间'],
  监测链接: ['链接名称', '监测链接', '渠道', '点击', '状态', '创建时间'],
  转化追踪: ['追踪名称', '转化事件', '媒体', '状态', '更新时间'],
  广告商配置: ['广告商名称', '平台', '账户ID', '授权状态', '负责人', '更新时间'],
  模块建站: ['站点ID', '站点名称', '模板', '域名', '状态', '更新时间'],
  站点管理: ['站点ID', '站点名称', '事业部', '负责人', '状态', '更新时间'],
  站点加微明细: ['站点', '客户昵称', '手机号', '加微时间', '渠道', '客服'],
  销售数据分析: ['维度', '名片量', '机会量', '流水', 'ROI'],
  客服数据分析: ['维度', '会话量', '有效会话', '名片量', '转化率'],
  呼叫数据分析: ['维度', '外呼量', '接通量', '名片量', '接通率']
}

const SKIP = new Set([
  'promotion.promo-mgmt.sem',
  'promotion.promo-mgmt.probe',
  'promotion.promo-board.comprehensive',
  'promotion.promo-board.custom',
  'promotion.site-drain.site-board',
  'promotion.site-drain.site-stats',
  'data.data-analysis.promo',
  'data.sales-dashboard.manager',
  'data.sales-dashboard.consultant',
  'data.sales-dashboard.custom'
])

/** 已有独立 Vue 页面的模块，保留 catalog 模板，不生成通用覆盖 */
const SKIP_PREFIXES = [
  'online-service.',
  'customer-ops.',
  'mall.',
  'follow-up.tele-customer.',
  'follow-up.online-sales-customer.',
  'follow-up.onsite.'
]

function shouldSkip(specKey) {
  if (SKIP.has(specKey)) return true
  return SKIP_PREFIXES.some((p) => specKey.startsWith(p))
}

function defaultColumns(title) {
  if (COLUMN_MAP[title]) return COLUMN_MAP[title]
  if (title.includes('看板') || title.includes('统计')) {
    return ['指标名称', '当前值', '环比', '同比', '目标值']
  }
  return ['ID', title.replace(/管理|配置|查询|明细/g, ''), '状态', '负责人', '更新时间']
}

function esc(s) {
  return s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")
}

const lines = [
  '/** AUTO-GENERATED — npm run mantis:spec-overrides */',
  "import { cols, filters, listSpec, toolbar } from './page-spec-factory'",
  "import type { MantisPageSpec } from '../types/page-spec'",
  '',
  'const q = [\'查询\', \'重置\'] as const',
  '',
  'export const GENERATED_PAGE_SPEC_OVERRIDES: Record<string, MantisPageSpec> = {'
]

for (const e of entries) {
  if (shouldSkip(e.specKey)) continue
  const cols = defaultColumns(e.pageTitle)
  if (!cols) continue
  const createLabel = e.pageTitle.includes('黑名单')
    ? '添加黑名单'
    : e.pageTitle.includes('来源')
      ? '新增来源'
      : `新建${e.pageTitle.replace(/管理|配置/g, '')}`
  lines.push(`  '${esc(e.specKey)}': listSpec('${esc(e.specKey)}', '${esc(e.pageTitle)}', '${esc(e.groupTitle)}', {`)
  lines.push(`    filters: filters([`)
  lines.push(`      { label: '名称' },`)
  lines.push(`      { label: '状态', control: 'select', options: ['启用', '停用'] }`)
  lines.push(`    ]),`)
  lines.push(`    toolbar: toolbar([...q, '${esc(createLabel)}', '导出']),`)
  lines.push(`    columns: cols(${JSON.stringify(cols)}),`)
  lines.push(`    rowActions: ['编辑', '详情']`)
  lines.push(`  }),`)
}

lines.push('}')
lines.push('')

writeFileSync(outPath, lines.join('\n'))
const skipped = entries.filter((e) => shouldSkip(e.specKey)).length
console.log(`Wrote ${entries.length - skipped} overrides (${skipped} skipped) to ${outPath}`)
