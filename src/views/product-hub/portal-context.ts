/**
 * 产品工作台 · 门户上下文（06YDCRM：源达 CRM）
 */

import type { AppRouteRecord } from '@/types/router'
import { asyncRoutes } from '@/router/routes/asyncRoutes'
import { injectWecomNotAddedAlertMenu } from '@/router/modules/engine-config-wecom-not-added'
import { PORTAL_ENTRIES, isPortalKey, type PortalKey } from './catalog'

/** 各子系统默认落地页 */
export const PORTAL_DEFAULT_PATHS: Record<PortalKey, string> = {
  crm: '/new-workbench/sales',
  docs: '/product-hub/doc/docs-readme'
}

/** 源达 CRM 业务路由前缀 */
export const PORTAL_ROUTE_PREFIXES: Record<PortalKey, string[]> = {
  crm: [
    '/new-workbench',
    '/intelligent-sop',
    '/customer-mgmt',
    '/sales-data-center',
    '/business-stats',
    '/engine-mgmt',
    '/engine-config',
    '/period-class',
    '/teaching-ops',
    '/tele-resource',
    '/sales-workbench',
    '/sop-task-supervise',
    '/report'
  ],
  docs: []
}

const HUB_MENU: AppRouteRecord = {
  path: '/product-hub',
  name: 'ProductHub',
  component: () => import('@/views/index/index.vue'),
  meta: {
    title: 'menus.productHub.title',
    icon: '&#xe6b6;',
    isFirstLevel: true,
    fixedTab: true
  },
  children: [
    {
      path: '',
      name: 'ProductHubIndex',
      component: () => import('@/views/product-hub/index.vue'),
      meta: {
        title: 'menus.productHub.title',
        keepAlive: true,
        isHide: true,
        fixedTab: true
      }
    }
  ]
}

export function resolvePortalKey(path: string): PortalKey | null {
  const normalized = path.replace(/\/+$/, '') || '/'
  if (normalized === '/product-hub') return null

  const hubMatch = normalized.match(/^\/product-hub\/([^/]+)/)
  if (hubMatch) {
    const seg = hubMatch[1]
    if (seg === 'doc') return 'docs'
    if (isPortalKey(seg)) return seg
  }

  for (const entry of PORTAL_ENTRIES) {
    const prefixes = PORTAL_ROUTE_PREFIXES[entry.key]
    if (prefixes.some((p) => normalized === p || normalized.startsWith(`${p}/`))) {
      return entry.key
    }
  }

  return null
}

function backToHubMenu(): AppRouteRecord {
  return {
    ...HUB_MENU,
    meta: {
      ...HUB_MENU.meta,
      title: 'menus.productHub.back'
    }
  }
}

function resolveMenuPath(parentPath: string, childPath: string): string {
  if (!childPath) return parentPath
  if (childPath.startsWith('/')) return childPath
  const base = parentPath.replace(/\/$/, '')
  return base ? `${base}/${childPath}` : `/${childPath}`
}

function cloneRouteMenu(route: AppRouteRecord, parentPath = ''): AppRouteRecord {
  const path = resolveMenuPath(parentPath, route.path || '')
  return {
    ...route,
    path,
    meta: { ...route.meta },
    children: route.children?.map((c) => cloneRouteMenu(c, path))
  }
}

export function buildMenuForPortal(portal: PortalKey | null): AppRouteRecord[] {
  if (!portal) {
    return []
  }

  const menus: AppRouteRecord[] = [backToHubMenu()]

  if (portal === 'docs') {
    return []
  }

  const prefixes = PORTAL_ROUTE_PREFIXES[portal]
  for (const route of asyncRoutes) {
    if (prefixes.includes(route.path)) {
      const patched = route.path === '/engine-config' ? injectWecomNotAddedAlertMenu(route) : route
      menus.push(cloneRouteMenu(patched))
    }
  }

  return menus
}
