import { AppRouteRecord } from '@/types/router'

/**
 * 新工作台
 * 二级：销售工作台、期次统计、待办任务监管（人工待办，非 AI 内容触达）
 */
export const newWorkbenchRoutes: AppRouteRecord = {
  path: '/new-workbench',
  name: 'NewWorkbench',
  component: () => import('@/views/index/index.vue'),
  meta: {
    title: 'menus.newWorkbench.title',
    icon: '&#xe7a4;',
    isFirstLevel: true
  },
  children: [
    {
      path: 'sales',
      name: 'NewWorkbenchSales',
      component: () => import('@/views/new-workbench/sales/index.vue'),
      meta: { title: 'menus.newWorkbench.sales', keepAlive: false }
    },
    {
      path: 'class-stats',
      name: 'NewWorkbenchClassStats',
      component: () => import('@/views/new-workbench/class-stats/index.vue'),
      meta: { title: 'menus.newWorkbench.classStats', keepAlive: false }
    },
    {
      path: 'class-stats/monitor/:id',
      name: 'NewWorkbenchTermMonitor',
      component: () => import('@/views/new-workbench/class-stats/monitor.vue'),
      meta: {
        title: '课程详情',
        keepAlive: false,
        isHide: true,
        activePath: '/new-workbench/class-stats'
      }
    },
    {
      path: 'sop-supervise',
      name: 'NewWorkbenchSopSupervise',
      component: () => import('@/views/new-workbench/sop-supervise/index.vue'),
      meta: { title: 'menus.newWorkbench.sopSupervise', keepAlive: true }
    },
    {
      path: 'sop-standard',
      name: 'NewWorkbenchSopStandard',
      redirect: (to) => ({
        path: '/intelligent-sop/execution',
        query: to.query
      }),
      meta: { title: 'menus.newWorkbench.sopStandard', isHide: true }
    },
    {
      path: 'sop-standard/batch/:id',
      name: 'NewWorkbenchSopStandardDetail',
      redirect: (to) => `/intelligent-sop/execution/batch/${String(to.params.id)}`,
      meta: {
        title: 'menus.newWorkbench.sopStandardDetail',
        isHide: true
      }
    },
    {
      path: 'account-open/detail/:id',
      name: 'NewWorkbenchAccountOpenDetail',
      component: () => import('@/views/sales-workbench/account-open-pool/detail.vue'),
      meta: {
        title: 'menus.salesWorkbench.accountOpenDetail',
        keepAlive: false,
        isHide: true,
        activePath: '/new-workbench/sales'
      }
    }
  ]
}
