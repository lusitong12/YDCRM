import { AppRouteRecord } from '@/types/router'

/**
 * 建期建班
 */
export const periodClassRoutes: AppRouteRecord = {
  path: '/period-class',
  name: 'PeriodClass',
  component: () => import('@/views/index/index.vue'),
  meta: {
    title: 'menus.periodClass.title',
    icon: '&#xe723;',
    isFirstLevel: true
  },
  children: [
    {
      path: 'auto-strategy',
      name: 'PeriodClassAutoStrategy',
      component: () => import('@/views/period-class/auto-strategy/index.vue'),
      meta: { title: 'menus.periodClass.autoStrategy', keepAlive: true }
    },
    {
      path: 'auto-strategy/form',
      name: 'PeriodClassAutoStrategyForm',
      component: () => import('@/views/period-class/auto-strategy/form.vue'),
      meta: {
        title: 'menus.periodClass.autoStrategyForm',
        keepAlive: false,
        isHide: true,
        activePath: '/period-class/auto-strategy'
      }
    },
    {
      path: 'course-stage',
      name: 'PeriodClassCourseStage',
      component: () => import('@/views/period-class/course-stage/index.vue'),
      meta: { title: 'menus.periodClass.courseStage', keepAlive: true }
    },
    {
      path: 'term-type',
      name: 'PeriodClassTermType',
      component: () => import('@/views/period-class/term-type/index.vue'),
      meta: { title: 'menus.periodClass.termType', keepAlive: true }
    },
    {
      path: 'term-type/form',
      name: 'PeriodClassTermTypeForm',
      component: () => import('@/views/period-class/term-type/form.vue'),
      meta: {
        title: 'menus.periodClass.termTypeForm',
        keepAlive: false,
        isHide: true,
        activePath: '/period-class/term-type'
      }
    },
    {
      path: 'term',
      name: 'PeriodClassTerm',
      component: () => import('@/views/period-class/term/index.vue'),
      meta: { title: 'menus.periodClass.term', keepAlive: true }
    },
    {
      path: 'term/form',
      name: 'PeriodClassTermForm',
      component: () => import('@/views/period-class/term/form.vue'),
      meta: {
        title: 'menus.periodClass.termForm',
        keepAlive: false,
        isHide: true,
        activePath: '/period-class/term'
      }
    },
    {
      path: 'term/detail/:id',
      name: 'PeriodClassTermDetail',
      component: () => import('@/views/period-class/term/detail.vue'),
      meta: {
        title: 'menus.periodClass.termDetail',
        keepAlive: false,
        isHide: true,
        activePath: '/period-class/term'
      }
    },
    {
      path: 'term/:id/assign',
      name: 'PeriodClassAssign',
      component: () => import('@/views/period-class/term/assign.vue'),
      meta: {
        title: 'menus.periodClass.assign',
        keepAlive: false,
        isHide: true,
        activePath: '/period-class/term'
      }
    },
    {
      path: 'class/:classId',
      name: 'PeriodClassClassDetail',
      component: () => import('@/views/period-class/class/detail.vue'),
      meta: {
        title: 'menus.periodClass.classDetail',
        keepAlive: false,
        isHide: true,
        activePath: '/period-class/term'
      }
    },
    {
      path: 'students',
      name: 'PeriodClassStudents',
      component: () => import('@/views/period-class/students/index.vue'),
      meta: { title: 'menus.periodClass.students', keepAlive: true }
    },
    {
      path: 'transfer-logs',
      name: 'PeriodClassTransferLogs',
      component: () => import('@/views/period-class/transfer-logs/index.vue'),
      meta: { title: 'menus.periodClass.transferLogs', keepAlive: true }
    }
  ]
}
