import { AppRouteRecord } from '@/types/router'

/**
 * 业务统计路由（CRM 销售报表 V1.2.1 合并最终版）
 */
export const businessStatsRoutes: AppRouteRecord = {
  path: '/business-stats',
  name: 'BusinessStats',
  component: () => import('@/views/index/index.vue'),
  meta: {
    title: 'menus.businessStats.title',
    icon: '&#xe812;',
    isFirstLevel: true
  },
  children: [
    {
      path: 'customer-follow',
      name: 'BusinessStatsCustomerFollow',
      component: () => import('@/views/business-stats/customer-follow/index.vue'),
      meta: { title: 'menus.businessStats.customerFollow', keepAlive: true }
    },
    {
      path: 'concept-work',
      name: 'BusinessStatsConceptWork',
      component: () => import('@/views/business-stats/concept-work/index.vue'),
      meta: { title: 'menus.businessStats.conceptWork', keepAlive: true }
    },
    {
      path: 'sales-work',
      name: 'BusinessStatsSalesWork',
      component: () => import('@/views/business-stats/sales-work/index.vue'),
      meta: { title: 'menus.businessStats.salesWork', keepAlive: true }
    },
    {
      path: 'account-open-follow',
      name: 'BusinessStatsAccountOpenFollow',
      component: () => import('@/views/business-stats/account-open-follow/index.vue'),
      meta: { title: 'menus.businessStats.accountOpenFollow', keepAlive: true }
    },
    {
      path: 'urge-customer',
      name: 'BusinessStatsUrgeCustomer',
      component: () => import('@/views/business-stats/urge-customer/index.vue'),
      meta: { title: 'menus.businessStats.urgeCustomer', keepAlive: true }
    },
    {
      path: 'urge-session',
      name: 'BusinessStatsUrgeSession',
      component: () => import('@/views/business-stats/urge-session/index.vue'),
      meta: { title: 'menus.businessStats.urgeSession', keepAlive: true }
    },
    {
      path: 'upgrade-wechat-stats',
      name: 'BusinessStatsUpgradeWechat',
      component: () => import('@/views/business-stats/upgrade-wechat-stats/index.vue'),
      meta: { title: 'menus.businessStats.upgradeWechatStats', keepAlive: true }
    }
  ]
}
