/**
 * 为 History 模式路由生成静态入口文件（GitHub Pages 深层链接 404 修复）
 *
 * 背景：
 *   GitHub Pages 是纯静态托管，对「不是真实文件」的路径固定返回 404。
 *   本项目用 createWebHistory（History 模式），分享链接被刷新/复制转发时，
 *   浏览器会重新请求深层路径（如 /YDCRM/intelligent-sop/materials），
 *   因找不到真实文件而返回 404，表现为「链接打不开 / 一直转圈」。
 *
 * 做法：
 *   构建后，为每个已知静态路由路径生成一份 index.html（内容同根入口）。
 *   这样 /YDCRM/intelligent-sop/materials/ 就能命中真实文件并返回 200，
 *   且 URL 形态、History 模式、前端路由完全不变。
 *
 * 用法（在 vite build 之后执行）：
 *   npx tsx scripts/generate-static-entries.ts [base]
 *   base 默认 /，Pages 部署时传 /YDCRM/
 */
import { mkdirSync, copyFileSync, existsSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '..')
const DIST = join(ROOT, 'dist')

/** 去掉末尾斜杠，根路径保留 '/' */
function normalize(p: string): string {
  if (!p) return '/'
  const t = p.replace(/\/+$/, '')
  return t === '' ? '/' : t
}

/** 子路径拼接：支持子路由用绝对路径覆盖 */
function joinPath(parent: string, child: string): string {
  if (child.startsWith('/')) return normalize(child)
  if (!child) return normalize(parent)
  return normalize(`${normalize(parent)}/${child}`)
}

/** 是否可作为静态入口：排除动态参数与通配符 */
function isStaticPath(p: string): boolean {
  return !!p && !p.includes(':') && !p.includes('*')
}

/** 递归收集全部静态路径 */
function collectPaths(routes: any[], parent = '', out = new Set<string>()): Set<string> {
  for (const route of routes ?? []) {
    if (!route || typeof route !== 'object') continue
    const raw = typeof route.path === 'string' ? route.path : ''
    const full = raw ? joinPath(parent, raw) : normalize(parent)
    if (isStaticPath(full) && full !== '/') out.add(full)
    if (Array.isArray(route.children) && route.children.length) {
      collectPaths(route.children, full, out)
    }
  }
  return out
}

async function main() {
  const base = normalize(process.argv[2] || '/')
  const entry = join(DIST, 'index.html')

  if (!existsSync(entry)) {
    console.error(`[static-entries] 未找到构建产物 ${entry}，请先执行 vite build`)
    process.exit(1)
  }

  // 动态导入路由表（tsx 负责转译）
  const { asyncRoutes } = await import(join(ROOT, 'src/router/routes/asyncRoutes.ts'))
  const { staticRoutes } = await import(join(ROOT, 'src/router/routes/staticRoutes.ts'))

  const paths = collectPaths([...(staticRoutes ?? []), ...(asyncRoutes ?? [])])
  paths.delete('/:pathMatch(.*)*')

  let created = 0
  for (const p of paths) {
    const rel = p.replace(/^\/+/, '')
    const dir = join(DIST, rel)
    try {
      mkdirSync(dir, { recursive: true })
      copyFileSync(entry, join(dir, 'index.html'))
      created++
    } catch (e) {
      console.warn(`[static-entries] 生成失败 ${p}:`, (e as Error).message)
    }
  }

  // SPA 兜底：内容与入口一致，保证未知路径也能渲染（状态码仍为 404）
  copyFileSync(entry, join(DIST, '404.html'))

  // .nojekyll：跳过 Jekyll 处理，避免以 _ 开头的目录被忽略，并加速部署
  writeFileSync(join(DIST, '.nojekyll'), '')

  console.log(`[static-entries] base=${base} 已生成 ${created} 个静态入口 + 404.html + .nojekyll`)
}

main().catch((e) => {
  console.error('[static-entries] 执行失败:', e)
  process.exit(1)
})
