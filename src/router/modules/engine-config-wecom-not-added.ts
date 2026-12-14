import type { AppRouteRecord } from '@/types/router'

/** 未加微预警（引擎配置 · 客响预警下方） */
export const engineConfigWecomNotAddedAlertRoute: AppRouteRecord = {
  path: 'wecom-not-added-alert',
  name: 'EngineConfigWecomNotAddedAlert',
  component: () => import('@/views/engine-config/wecom-not-added-alert/index.vue'),
  meta: {
    title: '未加微预警',
    keepAlive: true,
    showTextBadge: '新'
  }
}

/** 确保引擎配置子菜单包含「未加微预警」（侧栏与路由模块双保险） */
export function injectWecomNotAddedAlertMenu(route: AppRouteRecord): AppRouteRecord {
  if (route.path !== '/engine-config' || !route.children?.length) {
    return route
  }

  const hasRoute = route.children.some(
    (c) =>
      c.name === 'EngineConfigWecomNotAddedAlert' ||
      String(c.path).replace(/^\//, '') === 'wecom-not-added-alert'
  )
  if (hasRoute) {
    return route
  }

  const children = [...route.children]
  const kexiangIdx = children.findIndex((c) => String(c.path).includes('kexiang-alert'))
  const insertAt = kexiangIdx >= 0 ? kexiangIdx + 1 : children.length
  children.splice(insertAt, 0, { ...engineConfigWecomNotAddedAlertRoute })

  return { ...route, children }
}
