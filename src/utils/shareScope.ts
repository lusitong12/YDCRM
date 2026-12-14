/**
 * 受限分享模式（消息触达演示）
 *
 * 用途：给外部访客一个专属链接（链接带 ?share=message 参数），
 * 访客打开后只能看到「消息触达」一级菜单及其下的页面，
 * 其他子系统菜单隐藏、其他地址一律拦截回消息触达。
 *
 * 普通链接（不带参数）完全不受影响，仍是完整原型。
 */

const SHARE_KEY = 'ydcrm_share_scope'
const SHARE_VALUE = 'message'

/** 分享模式专属落地页：消息触达 - 素材库 */
export const SHARE_LANDING_PATH = '/intelligent-sop/materials'

/** 分享模式允许访问的路径前缀（仅消息触达） */
const ALLOWED_PREFIXES = ['/intelligent-sop']

/**
 * 标记当前会话是否处于受限分享模式。
 * 在应用入口（main.ts）调用一次即可，参数会被写入 sessionStorage，
 * 之后页面内跳转不会丢失标记；新会话不带参数则自动回到完整模式。
 */
export function markShareModeFromUrl(): void {
  try {
    const params = new URLSearchParams(window.location.search)
    if (params.get('share') === SHARE_VALUE) {
      sessionStorage.setItem(SHARE_KEY, SHARE_VALUE)
    }
  } catch {
    // 无 sessionStorage 环境时静默降级为完整模式
  }
}

/** 当前是否处于受限分享模式 */
export function isShareMode(): boolean {
  try {
    return sessionStorage.getItem(SHARE_KEY) === SHARE_VALUE
  } catch {
    return false
  }
}

/** 路径是否允许在分享模式下访问 */
export function isSharePathAllowed(path: string): boolean {
  if (!isShareMode()) return true
  const normalized = path.replace(/\/+$/, '') || '/'
  return ALLOWED_PREFIXES.some((p) => normalized === p || normalized.startsWith(`${p}/`))
}
