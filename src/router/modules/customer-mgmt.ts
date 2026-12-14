import { AppRouteRecord } from '@/types/router'

/** 客户管理 */
export const customerMgmtRoutes: AppRouteRecord = {
  path: '/customer-mgmt',
  name: 'CustomerMgmt',
  component: () => import('@/views/index/index.vue'),
  meta: {
    title: 'menus.customerMgmt.title',
    icon: '&#xe736;',
    isFirstLevel: true
  },
  children: [
    {
      path: 'all-customers',
      name: 'CustomerMgmtAllCustomers',
      component: () => import('@/views/customer-mgmt/all-customers/index.vue'),
      meta: { title: 'menus.customerMgmt.allCustomers', keepAlive: true }
    },
    {
      path: 'detail/:id',
      name: 'CustomerMgmtDetail',
      component: () => import('@/views/customer-mgmt/detail/index.vue'),
      meta: {
        title: 'menus.customerMgmt.detail',
        keepAlive: false,
        isHide: true,
        activePath: '/customer-mgmt/all-customers'
      }
    }
  ]
}
