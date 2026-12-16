import { AppRouteRecord } from '@/types/router'

/** SOP 任务监管 */
export const sopTaskSuperviseRoutes: AppRouteRecord = {
  path: '/sop-task-supervise',
  name: 'SopTaskSupervise',
  component: () => import('@/views/index/index.vue'),
  meta: {
    title: 'menus.sopTaskSupervise.title',
    icon: '&#xe82a;',
    isFirstLevel: true
  },
  children: [
    {
      path: 'team',
      name: 'SopTaskSuperviseTeam',
      component: () => import('@/views/sop-task-supervise/team/index.vue'),
      meta: { title: 'menus.sopTaskSupervise.team', keepAlive: true }
    },
    {
      path: 'staff',
      name: 'SopTaskSuperviseStaff',
      component: () => import('@/views/sop-task-supervise/staff/index.vue'),
      meta: { title: 'menus.sopTaskSupervise.staff', keepAlive: true }
    },
    {
      path: 'task',
      name: 'SopTaskSuperviseTask',
      component: () => import('@/views/sop-task-supervise/task/index.vue'),
      meta: { title: 'menus.sopTaskSupervise.task', keepAlive: true }
    },
    {
      path: 'wecom/notify',
      name: 'SopTaskSuperviseWecomNotify',
      component: () => import('@/views/sop-task-supervise/wecom-notify/index.vue'),
      meta: { title: 'menus.sopTaskSupervise.wecomNotify', keepAlive: true }
    }
  ]
}
