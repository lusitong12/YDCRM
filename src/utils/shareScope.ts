/**
 * 通用受限分享模式（支持「按模块」与「按页面」两种粒度）
 *
 * 方式一 · 按页面（推荐，可精确到任意几个页面）：
 *   ?pages=/intelligent-sop/materials,/report/data-report
 *   访客打开后免登录，侧栏只显示这些页面所属模块下的选中页面，其余页面/地址一律拦截。
 *
 * 方式二 · 按模块（兼容早期链接）：
 *   ?share=message            分享整个「消息触达」模块
 *   ?share=customer,report    分享多个模块
 *
 * 两种参数都不带 → 完整原型，不受任何限制。
 *
 * 参数在应用入口解析一次并写入 sessionStorage：站内跳转不丢失；
 * 换浏览器或关闭标签页后需重新用带参数链接进入。
 */

export interface ShareModule {
  /** 模块级参数值 */
  key: string
  /** 中文菜单名 */
  label: string
  /** 一级路由前缀 */
  prefix: string
  /** 模块默认落地页 */
  landing: string
}

/**
 * 可分享的一级模块注册表（用于模块级分享 & 归属判断）。
 * 页面级分享通过 URL 里的实际路径工作，无需在此登记每个页面。
 */
export const SHARE_MODULES: ShareModule[] = [
  { key: 'workbench', label: '新工作台', prefix: '/new-workbench', landing: '/new-workbench/sales' },
  { key: 'message', label: '消息触达', prefix: '/intelligent-sop', landing: '/intelligent-sop/overview' },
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

interface ShareState {
  /** 允许访问的路径（页面精确路径 或 模块前缀） */
  paths: string[]
  /** 落地页 */
  landing: string
  /** 侧栏模式：module=模块下全部子页；page=仅选中的页面 */
  menuMode: 'module' | 'page'
  /** 侧栏需要显示的模块前缀 */
  menuPrefixes: string[]
}

/** 根据 key 找到模块配置 */
function findModule(key: string): ShareModule | undefined {
  return SHARE_MODULES.find((m) => m.key === key)
}

/** 根据页面路径找到所属的模块前缀（最长匹配） */
function findModulePrefix(path: string): string | null {
  const normalized = path.replace(/\/+$/, '')
  let hit: string | null = null
  for (const m of SHARE_MODULES) {
    if ((normalized === m.prefix || normalized.startsWith(`${m.prefix}/`)) && (hit === null || m.prefix.length > hit.length)) {
      hit = m.prefix
    }
  }
  return hit
}

/** 读取当前分享状态 */
function getState(): ShareState | null {
  try {
    const raw = sessionStorage.getItem(SHARE_KEY)
    if (!raw) return null
    const state = JSON.parse(raw) as ShareState
    return state && Array.isArray(state.paths) && state.paths.length ? state : null
  } catch {
    return null
  }
}

/**
 * 从 URL 读取 share / pages 参数并标记本次会话。
 * 在应用入口（main.ts）调用一次，须早于路由初始化。
 */
export function markShareModeFromUrl(): void {
  try {
    const params = new URLSearchParams(window.location.search)
    const pageRaw = params.get('pages')
    const moduleRaw = params.get('share')

    const paths: string[] = []
    let landing = ''
    let menuMode: ShareState['menuMode'] = 'page'
    const menuPrefixes: string[] = []

    // 页面级：?pages=/a/b,/c/d
    if (pageRaw) {
      const pagePaths = Array.from(
        new Set(
          pageRaw
            .split(',')
            .map((p) => p.trim().replace(/\/+$/, ''))
            .filter((p) => p.startsWith('/') && findModulePrefix(p))
        )
      )
      paths.push(...pagePaths)
      for (const p of pagePaths) {
        const prefix = findModulePrefix(p)
        if (prefix && !menuPrefixes.includes(prefix)) menuPrefixes.push(prefix)
      }
      if (pagePaths.length) {
        landing = pagePaths[0]
        menuMode = 'page'
      }
    }

    // 模块级：?share=key1,key2（兼容旧链接）
    if (moduleRaw && !pageRaw) {
      const modules = Array.from(
        new Set(
          moduleRaw
            .split(',')
            .map((k) => k.trim())
            .filter((k) => k && findModule(k))
        )
      ).map((k) => findModule(k)!)
      if (modules.length) {
        paths.push(...modules.map((m) => m.prefix))
        menuPrefixes.push(...modules.map((m) => m.prefix))
        landing = modules[0].landing
        menuMode = 'module'
      }
    }

    if (paths.length) {
      const state: ShareState = {
        paths: Array.from(new Set(paths)),
        landing: landing || paths[0],
        menuMode,
        menuPrefixes: Array.from(new Set(menuPrefixes))
      }
      sessionStorage.setItem(SHARE_KEY, JSON.stringify(state))
    }
  } catch {
    // 无 sessionStorage 环境时静默降级为完整模式
  }
}

/** 当前是否处于受限分享模式 */
export function isShareMode(): boolean {
  return getState() !== null
}

/** 分享模式落地页；非分享模式返回空 */
export function getShareLandingPath(): string {
  const state = getState()
  return state ? state.landing : ''
}

/** 路径是否允许访问：命中任一允许路径本身或其子路径（子路径用于详情页） */
export function isSharePathAllowed(path: string): boolean {
  const state = getState()
  if (!state) return true
  const normalized = path.replace(/\/+$/, '') || '/'
  return state.paths.some((p) => normalized === p || normalized.startsWith(`${p}/`))
}

/** 一级菜单是否允许显示：属于选中页面/模块所属的前缀 */
export function isShareMenuAllowed(menuPath: string): boolean {
  const state = getState()
  if (!state) return true
  const normalized = menuPath.replace(/\/+$/, '')
  return state.menuPrefixes.includes(normalized)
}

/**
 * 子菜单是否允许显示。
 * 模块级：全部显示；页面级：只显示被选中的页面（及其子路径）。
 */
export function isShareSubmenuAllowed(menuPath: string): boolean {
  const state = getState()
  if (!state) return true
  if (state.menuMode === 'module') return true
  const normalized = menuPath.replace(/\/+$/, '')
  return state.paths.some((p) => normalized === p || normalized.startsWith(`${p}/`))
}
