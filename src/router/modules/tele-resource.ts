import { AppRouteRecord } from '@/types/router'

/** 电销资源管理（归属 CRM 子系统侧栏） */
export const teleResourceRoutes: AppRouteRecord = {
  path: '/tele-resource',
  name: 'TeleResource',
  component: () => import('@/views/index/index.vue'),
  meta: {
    title: 'menus.teleResource.title',
    icon: '&#xe6b3;',
    isFirstLevel: true
  },
  children: [
    {
      path: 'upgrade-reassign',
      name: 'TeleUpgradeReassign',
      component: () => import('@/views/tele-resource/upgrade-reassign/index.vue'),
      meta: { title: 'menus.teleResource.upgradeReassign', keepAlive: true }
    },
    {
      path: 'cs-polling',
      name: 'TeleCsPolling',
      component: () => import('@/views/tele-resource/cs-polling/index.vue'),
      meta: { title: 'menus.teleResource.csPolling', keepAlive: true }
    }
  ]
}
