import { AppRouteRecord } from '@/types/router'

/**
 * 销售数据中心路由
 * 新购销售看板承接原新购仪表盘；旧看板路径重定向到本页
 */
export const salesDataCenterRoutes: AppRouteRecord = {
  path: '/sales-data-center',
  name: 'SalesDataCenter',
  component: () => import('@/views/index/index.vue'),
  meta: {
    title: 'menus.salesDataCenter.title',
    icon: '&#xe7bb;',
    isFirstLevel: true
  },
  children: [
    {
      path: 'dashboard-prototypes',
      name: 'SalesDataCenterDashboardPrototypes',
      component: () => import('@/views/sales-data-center/dashboard-prototypes/index.vue'),
      meta: { title: 'menus.salesDataCenter.dashboardPrototypes', keepAlive: true }
    },
    {
      path: 'new-purchase-dashboard',
      name: 'SalesDataCenterNewPurchaseDashboard',
      component: () => import('@/views/sales-data-center/new-purchase-dashboard/index.vue'),
      meta: { title: 'menus.salesDataCenter.newPurchaseDashboard', keepAlive: true }
    },
    {
      path: 'retransfer-dashboard',
      name: 'SalesDataCenterRetransferDashboard',
      component: () => import('@/views/sales-data-center/retransfer-dashboard/index.vue'),
      meta: { title: 'menus.salesDataCenter.retransferDashboard', keepAlive: true }
    },
    {
      path: 'stock-sales-dashboard',
      name: 'SalesDataCenterStockDashboard',
      component: () => import('@/views/sales-data-center/stock-sales-dashboard/index.vue'),
      meta: { title: 'menus.salesDataCenter.stockSalesDashboard', keepAlive: true }
    },
    {
      path: 'upgrade-dashboard',
      name: 'SalesDataCenterUpgradeDashboard',
      component: () => import('@/views/sales-data-center/upgrade-dashboard/index.vue'),
      meta: { title: 'menus.salesDataCenter.upgradeDashboard', keepAlive: true }
    },
    {
      path: 'leader-dashboard',
      name: 'SalesDataCenterLeaderDashboard',
      component: () => import('@/views/sales-data-center/leader-dashboard/index.vue'),
      meta: { title: 'menus.salesDataCenter.leaderDashboard', keepAlive: true }
    },
    {
      path: 'leader-dashboard-v2',
      name: 'SalesDataCenterLeaderDashboardV2',
      redirect: '/sales-data-center/leader-dashboard',
      meta: {
        title: 'menus.salesDataCenter.leaderDashboardV2',
        isHide: true,
        activePath: '/sales-data-center/leader-dashboard'
      }
    },
    {
      path: 'kexiang',
      name: 'SalesDataCenterKexiang',
      component: () => import('@/views/business-stats/kexiang/index.vue'),
      meta: { title: 'menus.salesDataCenter.kexiangReport', keepAlive: true }
    },
    /** 旧个人仪表盘 → 重定向到新购仪表盘 */
    {
      path: 'personal-dashboard',
      name: 'SalesDataCenterPersonalDashboard',
      redirect: '/sales-data-center/new-purchase-dashboard',
      meta: {
        title: 'menus.salesDataCenter.personalDashboard',
        isHide: true,
        activePath: '/sales-data-center/new-purchase-dashboard'
      }
    },
    /** 旧新购销售看板 → 重定向到新购仪表盘 */
    {
      path: 'new-purchase-board',
      name: 'SalesDataCenterNewPurchaseBoard',
      redirect: '/sales-data-center/new-purchase-dashboard',
      meta: {
        title: 'menus.salesDataCenter.newPurchaseBoard',
        isHide: true,
        activePath: '/sales-data-center/new-purchase-dashboard'
      }
    },
    {
      path: 'new-purchase-dashboard/module-detail',
      name: 'SalesDataCenterNpModuleDetail',
      component: () =>
        import('@/views/sales-data-center/new-purchase-dashboard/module-detail/index.vue'),
      meta: {
        title: '新购看板模块明细',
        keepAlive: false,
        isHide: true,
        activePath: '/sales-data-center/new-purchase-dashboard'
      }
    },
    {
      path: 'behavior-star/:customerId',
      name: 'SalesDataCenterBehaviorStar',
      component: () => import('@/views/sales-data-center/behavior-star/index.vue'),
      meta: {
        title: '行为星空',
        keepAlive: false,
        isHide: true,
        activePath: '/sales-data-center/new-purchase-dashboard'
      }
    }
  ]
}
