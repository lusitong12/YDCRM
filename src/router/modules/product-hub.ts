import { AppRouteRecord } from '@/types/router'

/**
 * 产品工作台：门户首页 + 文档预览（06YDCRM 仅保留源达 CRM）
 */
export const productHubRoutes: AppRouteRecord = {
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
    },
    {
      path: 'crm',
      redirect: '/new-workbench/sales',
      meta: { title: 'menus.productHub.crm', isHide: true }
    },
    {
      path: 'docs',
      redirect: '/product-hub/doc/docs-readme',
      meta: { title: 'menus.productHub.docs', isHide: true }
    },
    {
      path: 'doc/:id',
      name: 'ProductHubDoc',
      component: () => import('@/views/product-hub/doc.vue'),
      meta: {
        title: 'menus.productHub.doc',
        keepAlive: true,
        isHide: true
      }
    }
  ]
}
