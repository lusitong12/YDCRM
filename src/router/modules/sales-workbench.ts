import { AppRouteRecord } from '@/types/router'

/** 销售工作台 */
export const salesWorkbenchRoutes: AppRouteRecord = {
  path: '/sales-workbench',
  name: 'SalesWorkbench',
  component: () => import('@/views/index/index.vue'),
  meta: {
    title: 'menus.salesWorkbench.title',
    icon: '&#xe7a4;',
    isFirstLevel: true
  },
  children: [
    {
      path: 'customer-pool',
      name: 'SalesWorkbenchCustomerPool',
      component: () => import('@/views/sales-workbench/customer-pool/index.vue'),
      meta: { title: 'menus.salesWorkbench.customerPool', keepAlive: true }
    },
    {
      path: 'todo-tasks',
      name: 'SalesWorkbenchTodoTasks',
      component: () => import('@/views/sales-workbench/todo-tasks/index.vue'),
      meta: { title: 'menus.salesWorkbench.todoTasks', keepAlive: true }
    },
    {
      path: 'account-open-pool',
      name: 'SalesWorkbenchAccountOpenPool',
      component: () => import('@/views/sales-workbench/account-open-pool/index.vue'),
      meta: { title: 'menus.salesWorkbench.accountOpenPool', keepAlive: true }
    },
    {
      path: 'account-open/detail/:id',
      name: 'SalesWorkbenchAccountOpenDetail',
      component: () => import('@/views/sales-workbench/account-open-pool/detail.vue'),
      meta: {
        title: 'menus.salesWorkbench.accountOpenDetail',
        keepAlive: false,
        isHide: true,
        activePath: '/sales-workbench/account-open-pool'
      }
    }
  ]
}
