import { AppRouteRecord } from '@/types/router'

/**
 * 报表中心路由
 */
export const reportRoutes: AppRouteRecord = {
  path: '/report',
  name: 'Report',
  component: () => import('@/views/index/index.vue'),
  meta: {
    title: 'menus.report.title',
    icon: '&#xe8b6;',
    isFirstLevel: true
  },
  children: [
    {
      path: 'data-report',
      name: 'ReportDataReport',
      component: () => import('@/views/report/data-report/index.vue'),
      meta: {
        title: 'menus.report.dataReport',
        keepAlive: true
      }
    }
  ]
}
