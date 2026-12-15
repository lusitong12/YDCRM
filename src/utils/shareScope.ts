/**
 * 通用受限分享模式
 *
 * 用途：给外部访客一个带参数的专属链接，访客打开后免登录，
 * 且只能看到链接里指定的一级菜单（模块），其他模块隐藏、地址被拦截。
 *
 * 用法（在完整地址后面加查询参数）：
 *   ?share=message              只分享「消息触达」
 *   ?share=customer,report      分享「客户管理」+「报表」
 *   ?share=message,customer     多个用英文逗号分隔
 *   不带参数                    完整原型（不受任何限制）
 *
 * 参数值会写入 sessionStorage，页面内跳转不丢失；换浏览器/关标签后需重新用带参数链接进入。
 */

export interface ShareModule {
  /** URL 参数值（短名，便于记忆与拼链接） */
  key: string
  /** 中文菜单名（供对照表/说明使用） */
  label: string
  /** 一级路由前缀 */
  prefix: string
  /** 该模块的默认落地页 */
  landing: string
}

/**
 * 可分享的一级模块注册表。
 * 想增加可分享的模块，只需在这里加一行；key 保持唯一即可。
 */
export const SHARE_MODULES: ShareModule[] = [
  { key: 'workbench', label: '新工作台', prefix: '/new-workbench', landing: '/new-workbench/sales' },
  { key: 'message', label: '消息触达', prefix: '/intelligent-sop', landing: '/intelligent-sop/materials' },
  { key: 'customer', label: '客户管理', prefix: '/customer-mgmt', landing: '/customer-mgmt/all-customers' },
  { key: 'sales-center', label: '销售数据中心', prefix: '/sales-data-center', landing: '/sales-data-center/dashboard-prototypes' },
  { key: 'stats', label: '业务统计', prefix: '/business-stats', landing: '/business-stats/customer-follow' },
  { key: 'engine', label: '引擎管理', prefix: '/engine-mgmt', landing: '/engine-mgmt/field-engine' },
  { key: 'engine-config', label: '引擎配置', prefix: '/engine-config', landing: '/engine-config/course-type' },
  { key: 'period', label: '建期建班', prefix: '/period-class', landing: '/period-class/auto-strategy' },
  { key: 'teaching', label: '教学运营', prefix: '/teaching-ops', landing: '/teaching-ops/question-bank/list' },
  { key: 'tele', label: '电销资源管理', prefix: '/tele-resource', landing: '/tele-resource/upgrade-reassign' },
  { key: 'sales-workbench', label: '销售工作台', prefix: '/sales-workbench', landing: '/sales-workbench/customer-pool' },
  { key: 'task', label: '待办任务监管', prefix: '/sop-task-supervise', landing: '/sop-task-supervise/team' },
  { key: 'report', label: '数据报表', prefix: '/report', landing: '/report/data-report' }
]

const SHARE_KEY = 'ydcrm_share_scope'

/** 根据 key 找到模块配置 */
function findModule(key: string): ShareModule | undefined {
  return SHARE_MODULES.find((m) => m.key === key)
}

/**
 * 从 URL 读取 share 参数并标记本次会话。
 * 在应用入口（main.ts）调用一次即可，须早于路由初始化。
 * 只在参数里出现合法模块 key 时才进入分享模式，否则视为完整原型。
 */
export function markShareModeFromUrl(): void {
  try {
    const params = new URLSearchParams(window.location.search)
    const raw = params.get('share')
    if (!raw) return
    // 支持逗号分隔多个 key，去空格、去空项、去重
    const keys = raw
      .split(',')
      .map((k) => k.trim())
      .filter((k) => k && findModule(k))
    // 去重
    const unique = Array.from(new Set(keys))
    if (unique.length > 0) {
      sessionStorage.setItem(SHARE_KEY, unique.join(','))
    }
  } catch {
    // 无 sessionStorage 环境时静默降级为完整模式
  }
}

/** 当前选中的分享模块 key 列表；未处于分享模式时返回空数组 */
export function getShareKeys(): string[] {
  try {
    const raw = sessionStorage.getItem(SHARE_KEY)
    if (!raw) return []
    return raw.split(',').filter((k) => k && findModule(k))
  } catch {
    return []
  }
}

/** 当前选中的分享模块配置 */
export function getShareModules(): ShareModule[] {
  return getShareKeys()
    .map((k) => findModule(k)!)
    .filter(Boolean)
}

/** 当前是否处于受限分享模式 */
export function isShareMode(): boolean {
  return getShareKeys().length > 0
}

/** 分享模式落地页：取第一个选中模块的默认页；非分享模式返回空 */
export function getShareLandingPath(): string {
  const modules = getShareModules()
  return modules.length ? modules[0].landing : ''
}

/** 路径是否允许访问：属于任一选中模块前缀即可 */
export function isSharePathAllowed(path: string): boolean {
  const modules = getShareModules()
  if (!modules.length) return true
  const normalized = path.replace(/\/+$/, '') || '/'
  return modules.some((m) => normalized === m.prefix || normalized.startsWith(`${m.prefix}/`))
}

/** 一级菜单是否允许显示：菜单路径等于某选中模块前缀 */
export function isShareMenuAllowed(menuPath: string): boolean {
  const modules = getShareModules()
  if (!modules.length) return true
  const normalized = menuPath.replace(/\/+$/, '')
  return modules.some((m) => m.prefix === normalized)
}
